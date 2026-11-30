import { describe, expect, it } from 'vitest';
import { fmtClock, fmtDuration, fmtSyslog, MIN_PER_DAY } from '../src/core/time';
import { scenarioById } from '../src/incidents/scenarios';
import { isUnsaved } from '../src/net/config';
import { MAX_LINES, pushLines } from '../src/net/cli/shell';
import { Game } from '../src/sim/game';

const newGame = () => Game.create(42, { tutorial: false, reproducible: true, hintMode: 'earned' });

function advance(game: Game, frames: number) {
  for (let i = 0; i < frames; i++) game.frame(0.25);
}

describe('game clock and progress', () => {
  it('advances exactly one game minute per three seconds at 1x', () => {
    const game = newGame();
    const start = game.now;
    advance(game, 12);
    expect(game.now).toBe(start + 1);
    expect(game.engine.now).toBe(start + 1);
    advance(game, 12);
    expect(game.now).toBe(start + 2);
  });

  it('resumes the same minute and movement after loading', () => {
    const game = newGame();
    const employee = game.s.employees[0];
    Object.assign(employee, {
      present: true,
      state: 'walking',
      plan: { kind: 'leave' },
      path: [{ x: employee.pos.x + 1200, y: employee.pos.y }],
    });
    advance(game, 5);
    const resumed = new Game(JSON.parse(game.serialize()));
    expect(resumed.now).toBe(game.now);
    expect(resumed.s.employees[0]).toEqual(employee);
    advance(resumed, 7);
    advance(game, 7);
    expect(resumed.now).toBe(game.now);
    expect(resumed.s.employees[0].pos).toEqual(employee.pos);
  });

  it('skips from a partial minute to the next workday morning', () => {
    const game = newGame();
    game.s.t = 5 * MIN_PER_DAY + 1;
    game.s.director.nightSecurityDay = 7;
    advance(game, 1);
    game.skipToMorning();
    expect(game.now).toBe(7 * MIN_PER_DAY + 400);
    advance(game, 12);
    expect(game.now).toBe(7 * MIN_PER_DAY + 401);
  }, 30000);

  it('keeps time running in sandbox mode after game over and after a reload', () => {
    const game = newGame();
    game.s.satisfaction = 0;
    advance(game, 12);
    expect(game.s.gameOver).toBe(true);
    expect(game.s.speed).toBe(0);
    const stoppedAt = game.now;
    game.continueInSandbox();
    advance(game, 12);
    expect(game.now).toBe(stoppedAt + 1);
    const resumed = new Game(JSON.parse(game.serialize()));
    advance(resumed, 12);
    expect(resumed.s.gameOver).toBe(false);
    expect(resumed.now).toBe(stoppedAt + 2);
  });

  it('keeps a new tutorial separate from previous incidents', () => {
    const game = newGame();
    const scenario = scenarioById('port-shutdown')!;
    const previous = game.spawnScenario(scenario, { target: 'e-akim' })!;
    previous.status = 'resolved';
    game.replayTutorial();
    game.flag('tutorial-incident');
    game.setSpeed(2);
    game.s.t++;
    game.minuteTick();
    expect(game.tutorialIncident?.status).toBe('open');
    expect(game.tutorialIncident?.id).not.toBe(previous.id);
    expect(game.tutorialIncident?.data.dev).not.toBe(previous.data.dev);
    expect(game.s.speed).toBe(1);
    const inc = game.tutorialIncident!;
    game.getShell('noc-pc')!.run('ipconfig');
    expect(game.s.tutorial.flags['cmd-ipconfig']).toBeUndefined();
    game.getShell(String(inc.data.dev))!.run('ipconfig');
    expect(game.s.tutorial.flags['cmd-ipconfig']).toBe(true);
  });

  it('formats durations and dates across hour, month, and year boundaries', () => {
    expect(fmtClock(400.7, true)).toBe('06:40:42');
    expect(fmtDuration(119.7)).toBe('2h 00m');
    expect(fmtSyslog(50 * MIN_PER_DAY)).toBe('Dec  1 00:00:00');
    expect(fmtSyslog(81 * MIN_PER_DAY)).toBe('Jan  1 00:00:00');
  });
});

describe('CLI and device configuration', () => {
  it('filters IOS output with full scrollback and reports invalid pipes', () => {
    const shell = newGame().getShell('core-sw1')!;
    shell.run('enable');
    pushLines(shell, Array.from({ length: MAX_LINES }, (_, i) => 'Previous line ' + i));
    shell.run('show running-config | count hostname');
    expect(shell.lines.length).toBe(MAX_LINES);
    expect(shell.lines.at(-1)?.t).toBe('Number of lines which match regexp = 1');
    expect(shell.lines.at(-3)?.t).toBe('Previous line ' + (MAX_LINES - 1));
    shell.run('show running-config |');
    expect(shell.lines.at(-1)?.t).toBe('% Incomplete command.');
    shell.run('show unknown-command | include hostname');
    expect(shell.lines.slice(-3).some((line) => line.k === 'err' && line.t.includes('Invalid input'))).toBe(true);
  });

  it('counts a single command that produces more than the scrollback limit', () => {
    const shell = newGame().getShell('core-sw1')!;
    for (const cmd of ['enable', 'configure terminal', 'vlan 2-1600', 'end', 'show vlan brief | count ^2\\s']) shell.run(cmd);
    expect(shell.lines.at(-1)?.t).toBe('Number of lines which match regexp = 1');
  });

  it('cancels an IOS confirmation without running the pending command', () => {
    const game = newGame();
    const shell = game.getShell('sw-eng')!;
    shell.run('enable');
    shell.run('reload');
    expect(shell.busy).toBe(true);
    expect(shell.complete('sh')).toBe('sh');
    const outputSize = shell.lines.length;
    shell.help('sh');
    expect(shell.lines.length).toBe(outputSize);
    shell.cancelConfirmation!();
    expect(shell.busy).toBe(false);
    expect(game.dev('sw-eng').bootUntil).toBe(0);
    shell.run('show ip interface brief');
    expect(shell.lines.some((line) => line.t.startsWith('Interface'))).toBe(true);
  });

  it('restores saved VLAN interfaces and drops unsaved ones on reboot', () => {
    const game = newGame();
    const core = game.dev('core-sw1');
    const shell = game.getShell(core.id)!;
    for (const cmd of ['enable', 'configure terminal', 'no interface vlan10', 'interface vlan777', 'end']) shell.run(cmd);
    expect(core.ifaces.some((i) => i.name === 'Vlan10')).toBe(false);
    shell.run('show startup-config | include ^interface Vlan');
    const startup = shell.lines.map((line) => line.t);
    expect(startup).toContain('interface Vlan10');
    expect(startup).not.toContain('interface Vlan777');
    game.reloadDevice(core.id);
    expect(core.ifaces.find((i) => i.name === 'Vlan10')?.ip).toBe('10.10.10.1');
    expect(core.ifaces.some((i) => i.name === 'Vlan777')).toBe(false);
    expect(isUnsaved(core)).toBe(false);
  });

  it('omits a static route whose next hop is unreachable through its selected interface', () => {
    const game = newGame();
    const core = game.dev('core-sw1');
    core.ios!.routes.push({ net: '192.0.2.0', mask: '255.255.255.0', nextHop: '10.0.0.1', iface: 'Vlan10', ad: 1 });
    game.invalidate();
    expect(game.engine.routeTable(core).some((route) => route.net === '192.0.2.0')).toBe(false);
  });

  it('validates subnet masks and reports the configured Windows prefix', () => {
    const game = newGame();
    const dev = game.dev('pc-eng-01');
    const settings = { ip: '10.10.10.77', mask: '255.255.0.0', gateway: '10.10.10.1' };
    expect(game.performAction(dev.id, 'pc-static', { ...settings, mask: '255.0.255.0' }).ok).toBe(false);
    expect(dev.host?.dhcp).toBe(true);
    expect(game.performAction(dev.id, 'pc-static', settings).ok).toBe(true);
    const shell = game.getShell(dev.id)!;
    for (const cmd of ['route print', 'arp -a', 'netsh interface ip show config']) shell.run(cmd);
    const output = shell.lines.map((line) => line.t).join('\n');
    expect(output).toMatch(/10\.10\.0\.0\s+255\.255\.0\.0\s+On-link/);
    expect(output).toContain('10.10.255.255');
    expect(output).toContain('10.10.0.0/16');
  });

  it('expires a cached lookup when a renewed lease changes the DNS domain', () => {
    const game = newGame();
    const dev = game.dev('pc-eng-01');
    const pool = game.dev('core-sw1').ios!.dhcpPools.find((p) => p.defaultRouter.includes('10.10.10.1'))!;
    expect(game.engine.resolve(dev.id, 'git').fqdn).toBe('git.corp.local');
    pool.domain = 'office.local';
    expect(game.dhcpRenew(dev.id).ok).toBe(true);
    expect(game.engine.resolve(dev.id, 'git').fqdn).toBe('git.office.local');
  });
});
