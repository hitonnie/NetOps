import { useEffect, useState } from 'react';
import { isUnsaved } from '../net/config';
import { shortIf } from '../net/model';
import type { Game } from '../sim/game';
import { useGameTick, useUi } from './ctx';
import { Icon } from './icons';

interface Step {
  title: string;
  body: string | ((g: Game) => string);
  done?: (g: Game) => boolean;
  onEnter?: (g: Game) => void;
  button?: string;
}

const f = (g: Game, n: string) => !!g.s.tutorial.flags[n];
const practicePc = (g: Game) => String(g.tutorialIncident?.data.dev ?? 'pc-eng-01');
const practiceSwitch = (g: Game) => String(g.tutorialIncident?.data.sw ?? 'sw-eng');
const practicePort = (g: Game) => shortIf(String(g.tutorialIncident?.data.port ?? 'GigabitEthernet1/0/1'));

export const STEPS: Step[] = [
  {
    title: 'Welcome to the NOC',
    body: "You're the network engineer at Brightloop Software. People will start arriving around 07:00. When the network breaks, they can't work — that's where you come in. This short tutorial walks you through one real incident.",
    button: "Let's go",
  },
  {
    title: 'Look around the office',
    body: 'Drag to pan and use the mouse wheel (or pinch) to zoom. Keyboard: W A S D / arrow keys pan, + and − zoom, 0 fits the office.',
    done: (g) => f(g, 'panned') && f(g, 'zoomed'),
    button: 'Skip',
  },
  {
    title: 'Time controls',
    body: 'The clock is at the top. Space pauses; 1–5 change speed (1× to 16×). New incidents automatically slow the game back down.',
    done: (g) => f(g, 'speed-changed'),
    button: 'Next',
  },
  {
    title: 'Inspect a device',
    body: 'Click any device to open its inspection window — try NOC-PC, your own workstation in Network Operations (top right of the office). You can also find every device in the Network panel (N).',
    done: (g) => f(g, 'selected-device'),
    button: 'Skip',
  },
  {
    title: 'An incident comes in',
    body: 'Open Incidents and read the training report. Resume the clock if the game is paused.',
    onEnter: (g) => g.flag('tutorial-incident'),
    done: (g) => !!g.tutorialIncident && f(g, 'incident-viewed'),
  },
  {
    title: "Go to the user's PC",
    body: (g) => `Click 'Go to desk' on the incident card, or open ${g.dev(practicePc(g)).name} from the Network panel.`,
    done: (g) => f(g, `opened-${practicePc(g)}`),
  },
  {
    title: 'Check the IP configuration',
    body: 'Open the Terminal tab on the affected PC and run ipconfig.',
    done: (g) => f(g, 'cmd-ipconfig'),
  },
  {
    title: 'Follow the cable',
    body: (g) => `A disconnected adapter points to a link problem. Open the switch from the PC's Cabling table. Check port ${practicePort(g)} on ${g.dev(practiceSwitch(g)).name}.`,
    done: (g) => f(g, `opened-${practiceSwitch(g)}`),
  },
  {
    title: 'Ask the switch',
    body: 'Open the switch CLI. Run enable, then show ip interface brief. Press ? for command help.',
    done: (g) => f(g, 'cmd-show-int'),
  },
  {
    title: 'Fix the root cause',
    body: (g) => `${practicePort(g)} is administratively down. Bring the port up.\n  configure terminal\n  interface ${practicePort(g)}\n  no shutdown\n  end`,
    done: (g) => f(g, 'incident-fixed'),
  },
  {
    title: 'Verify, then close',
    body: 'Check the affected PC with ipconfig, then ping its default gateway. Press "Verify & close" on the incident card.',
    done: (g) => f(g, 'incident-verified'),
  },
  {
    title: 'Save your work',
    body: 'Your change lives in running-config. Run write memory in the switch CLI to keep the change after a reboot.',
    done: (g) => !isUnsaved(g.dev(practiceSwitch(g))),
    button: 'Skip',
  },
  {
    title: "You're on your own now",
    body: 'Incidents will arrive at a realistic pace. Use the Inbox (I) for user reports, Tasks (T) for checklists and requests, the Shop (B) for spares and upgrades, the Manager panel (M) and the Manual (H) when stuck. Hints are on each incident card. Good luck!',
    button: 'Start the day',
  },
];

export function Tutorial() {
  const { game } = useUi();
  const [collapsed, setCollapsed] = useState(false);
  useGameTick(game);
  const t = game.s.tutorial;
  const index = t.step;
  const step = STEPS[index];
  useEffect(() => {
    if (!t.active || t.done || !step) return;
    step.onEnter?.(game);
  }, [t.step, t.active, t.done, game, step]);
  useEffect(() => {
    if (!t.active || t.done || t.step !== index || !step?.done) return;
    if (step.done(game)) {
      t.step++;
      game.touch();
    }
  });
  if (!t.active || t.done || !step) return null;
  const finish = () => {
    t.done = true;
    t.active = false;
    game.s.director.nextAt = Math.max(game.s.t + 35, game.s.director.nextAt === 8 * 60 + 25 ? game.s.t + 35 : game.s.director.nextAt);
    game.touch();
  };
  const next = () => {
    if (t.step >= STEPS.length - 1) finish();
    else {
      t.step++;
      game.touch();
    }
  };
  return (
    <div className="coach" role="dialog" aria-live="polite" aria-label="Tutorial">
      <div className="row coach-head">
        <Icon name="help" size={20} style={{ color: 'var(--accent)' }} />
        <h3 className="grow">{step.title}</h3>
        <span className="progress">
          {t.step + 1}/{STEPS.length}
        </span>
        <button className="btn small ghost" onClick={() => setCollapsed((current) => !current)} aria-expanded={!collapsed} aria-controls="tutorial-step" aria-label={collapsed ? 'Expand tutorial' : 'Collapse tutorial'}>
          <Icon name={collapsed ? 'chevronRight' : 'chevronDown'} size={16} />
        </button>
      </div>
      <div id="tutorial-step" hidden={collapsed}>
        <p style={{ whiteSpace: 'pre-wrap' }}>{typeof step.body === 'function' ? step.body(game) : step.body}</p>
        <div className="row wrap">
          <button className="btn small ghost" onClick={finish}>
            Skip tutorial
          </button>
          <span className="grow" />
          {step.button && (
            <button className="btn small primary" onClick={next}>
              {step.button}
            </button>
          )}
          {!step.button && <span className="dim" style={{ fontSize: 14 }}>Do it to continue…</span>}
        </div>
      </div>
    </div>
  );
}
