import { snapshotConfig } from './config';
import { emptyHost, emptyIos, makeDevice, makeIface, type NetState } from './model';
import { connect, nextMac } from './topology';

export const BRANCH = {
  router: 'branch-r1',
  remote: 'branch-r2',
  distribution: 'branch-dist',
  access: 'branch-access',
  admin: 'branch-admin',
  support: 'branch-support',
  remotePc: 'branch-test-pc',
  transit: 'GigabitEthernet0/0/0',
  lan: 'GigabitEthernet0/0/1',
  member: ['GigabitEthernet1/0/1', 'GigabitEthernet1/0/2'],
} as const;

const MASK24 = '255.255.255.0';
const MASK30 = '255.255.255.252';

/** A branch commissioning network linked between two routers, independent of HQ production. */
export function installBranch(net: NetState): boolean {
  if (net.devices[BRANCH.router]) return false;
  const add = (id: string, name: string, kind: 'firewall' | 'switch' | 'pc', model: string, x: number, y: number) => {
    const device = makeDevice(id, name, kind, model, 'workshop', { x, y });
    net.devices[id] = device;
    return device;
  };
  const router = (id: string, name: string, routerId: string, transitIp: string, x: number) => {
    const device = add(id, name, 'firewall', 'Branch IOS router', x, 750);
    device.ios = { ...emptyIos(), ipRouting: true, ospf: { process: 1, routerId } };
    device.ifaces.push(makeIface(id, BRANCH.transit, nextMac(net, 'cisco'), {
      ip: transitIp, mask: MASK30, ospf: { process: 1, area: 0 }, description: 'Branch inter-router transit',
    }));
    return device;
  };
  const r1 = router(BRANCH.router, 'BR-R1', '1.1.1.1', '10.255.1.1', 100);
  const r2 = router(BRANCH.remote, 'BR-R2', '2.2.2.2', '10.255.1.2', 175);
  const parent = makeIface(r1.id, BRANCH.lan, nextMac(net, 'cisco'), { description: '802.1Q trunk to BR-DIST' });
  r1.ifaces.push(parent);
  for (const vlan of [110, 120]) {
    r1.ifaces.push(makeIface(r1.id, `${parent.name}.${vlan}`, parent.mac, {
      dot1q: vlan, ip: `172.20.${vlan}.1`, mask: MASK24, ospf: { process: 1, area: 0 },
    }));
  }
  r2.ifaces.push(makeIface(r2.id, BRANCH.lan, nextMac(net, 'cisco'), {
    ip: '172.20.200.1', mask: MASK24, ospf: { process: 1, area: 0 }, description: 'Remote test network',
  }));
  const switchDevice = (id: string, name: string, x: number) => {
    const device = add(id, name, 'switch', 'Branch access switch', x, 795);
    device.ios = emptyIos();
    Object.assign(device.ios.vlans, { 110: 'BRANCH-ADMIN', 120: 'BRANCH-SUPPORT' });
    return device;
  };
  const dist = switchDevice(BRANCH.distribution, 'BR-DIST', 100);
  const access = switchDevice(BRANCH.access, 'BR-ACCESS', 175);
  for (const device of [dist, access]) {
    for (const name of BRANCH.member) {
      device.ifaces.push(makeIface(device.id, name, nextMac(net, 'cisco'), {
        switchport: true, mode: 'trunk', allowedVlans: '110,120', channel: { group: 1, mode: device === dist ? 'passive' : 'active' },
      }));
    }
  }
  const distTrunk = 'GigabitEthernet1/0/3';
  dist.ifaces.push(makeIface(dist.id, distTrunk, nextMac(net, 'cisco'), { switchport: true, mode: 'trunk', allowedVlans: '110,120', description: 'Trunk to BR-R1' }));
  const addPc = (id: string, name: string, vlan: number, x: number, y: number) => {
    const device = add(id, name, 'pc', 'Branch test workstation', x, y);
    const ip = `172.20.${vlan}.10`;
    const gateway = `172.20.${vlan}.1`;
    device.host = { ...emptyHost(), dhcp: false, dnsFromDhcp: false, ip, mask: MASK24, gateway, staticIp: ip, staticMask: MASK24, staticGateway: gateway };
    device.pc = { os: 'windows', compromised: false, malware: null, edrIsolated: false, reimageUntil: 0, scanUntil: 0, procs: [], printerQueue: null, wifiProfile: 'CorpNet' };
    device.ifaces.push(makeIface(id, 'Ethernet', nextMac(net, 'dell'), { ip, mask: MASK24 }));
  };
  addPc(BRANCH.admin, 'BR-ADMIN', 110, 220, 795);
  addPc(BRANCH.support, 'BR-SUPPORT', 120, 265, 795);
  addPc(BRANCH.remotePc, 'BR-REMOTE', 200, 220, 750);
  connect(net, [r1.id, BRANCH.transit], [r2.id, BRANCH.transit], 'copper', 'uplink');
  connect(net, [r2.id, BRANCH.lan], [BRANCH.remotePc, 'Ethernet'], 'copper', 'access');
  connect(net, [r1.id, BRANCH.lan], [dist.id, distTrunk], 'copper', 'uplink');
  for (const name of BRANCH.member) connect(net, [dist.id, name], [access.id, name], 'copper', 'uplink');
  for (const [vlan, pc, name] of [[110, BRANCH.admin, 'GigabitEthernet1/0/3'], [120, BRANCH.support, 'GigabitEthernet1/0/4']] as const) {
    access.ifaces.push(makeIface(access.id, name, nextMac(net, 'cisco'), { switchport: true, accessVlan: vlan, portfast: true }));
    connect(net, [access.id, name], [pc, 'Ethernet'], 'copper', 'access');
  }
  for (const device of [r1, r2, dist, access]) device.ios!.startup = snapshotConfig(device);
  return true;
}
