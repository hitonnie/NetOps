import { BRANCH, installBranch } from '../net/branch';
import { shortIf } from '../net/model';
import type { ScenarioDef, ScenarioHost, SolutionStep } from './types';

const officePcs = ['pc-eng-02', 'pc-dsn-01', 'pc-fin-02', 'pc-qa-01', 'pc-rcp-01'];
const natOutside = 'GigabitEthernet0/0/0';
const branchClients = [BRANCH.admin, BRANCH.support];
const supportGateway = `${BRANCH.lan}.120`;

const cli = (id: string, ...commands: string[]): SolutionStep => ({ cli: id, cmds: ['enable', 'configure terminal', ...commands, 'end'] });
const branchPing = (h: ScenarioHost, src: string, dst: string) => h.e.roundTrip(src, dst, 'icmp', 0, false).ok;
const branchRemoteOnline = (h: ScenarioHost) => branchClients.every((id) => branchPing(h, id, '172.20.200.10'));
const branchLocalOnline = (h: ScenarioHost) => branchPing(h, BRANCH.admin, '172.20.120.10');
const labDevicesReady = (h: ScenarioHost) => {
  if (h.s.incidents.some((i) => i.status !== 'resolved' && i.affectedDevs.some((id) => id.startsWith('branch-')))) return false;
  if (installBranch(h.e.net)) h.invalidate();
  return branchLocalOnline(h) && branchRemoteOnline(h);
};

const patClientsOnline = (h: ScenarioHost) => officePcs.every((id) => {
  const path = h.e.roundTrip(id, '140.82.112.3', 'tcp', 443, false);
  return path.ok && path.fwd.natBy === 'fw-edge' && path.fwd.natIp === '203.0.113.2';
});

const financePcs = ['pc-fin-01', 'pc-fin-02'];
const financeErpOnline = (h: ScenarioHost) => financePcs.every((id) => h.e.checkService(id, 'erp.corp.local', 'tcp', 443).ok);
const financePolicyIntact = (h: ScenarioHost) => financePcs.every((id) => h.e.roundTrip(id, '10.10.100.30', 'tcp', 443, false).fwd.code === 'acl');

const officeEndpoints = (h: ScenarioHost) => Object.values(h.e.net.devices).filter((d) => d.ownerId && (d.kind === 'pc' || d.kind === 'laptop'));

export const ADVANCED_SCENARIOS: ScenarioDef[] = [
  {
    id: 'pat-outside-role', name: 'NAT/PAT: Outside interface lost its role', category: 'ACL/NAT',
    severity: 2, minDay: 2, weight: 0.7, detect: 'monitoring', workHoursOnly: true,
    inject(h) {
      const outside = h.e.iface('fw-edge', natOutside);
      if (outside?.nat !== 'outside' || !patClientsOnline(h)) return null;
      outside.nat = null;
      h.e.log('fw-edge', '%SYS-5-CONFIG_I: WAN interface template reapplied');
      return { data: {}, affected: officeEndpoints(h).map((d) => d.id) };
    },
    alert: () => ({ title: 'Several teams lost Internet access', symptom: 'Internal services work. The ISP link still responds, and the firewall reaches the Internet. User traffic from multiple VLANs fails after a WAN interface change.', area: 'Office Internet access' }),
    resolved: patClientsOnline,
    whyNot: () => 'The affected clients must reach the external HTTPS service through the firewall public address.',
    hints: () => [
      'Compare a client Internet test with one from FW-EDGE. A working firewall test only proves the WAN route works.',
      'Run show ip nat statistics and show running-config on FW-EDGE. Check which interfaces have NAT roles.',
      'Restore ip nat outside on Gi0/0/0. Retest HTTPS from more than one office VLAN.',
    ],
    manual: ['nat', 'routing'],
    rootCause: () => 'The WAN template removed ip nat outside, so client traffic reached the ISP with private source addresses.',
    fix: () => 'Restore the outside NAT role on FW-EDGE Gi0/0/0.',
    solution: () => [cli('fw-edge', 'interface Gi0/0/0', 'ip nat outside')],
  },
  {
    id: 'acl-erp-rule-order', name: 'ACL: Broad deny shadows the ERP rule', category: 'ACL/NAT',
    severity: 3, minDay: 2, weight: 0.8, detect: 'users', workHoursOnly: true,
    inject(h) {
      const acl = h.e.aclLookup(h.dev('core-sw1'), 'FIN-IN');
      const erp = acl?.entries.find((e) => e.seq === 20 && e.action === 'permit' && e.dst.ip === '10.10.100.40' && e.dstPort?.ports[0] === 443);
      if (!erp || acl!.entries.some((e) => e.seq === 35) || !financeErpOnline(h) || !financePolicyIntact(h)) return null;
      erp.seq = 35;
      h.e.log('core-sw1', '%SYS-5-CONFIG_I: Finance access-list resequenced');
      return { data: {}, affected: officeEndpoints(h).filter((d) => d.kind === 'pc' && h.ownerOf(d.id)?.dept === 'Finance').map((d) => d.id) };
    },
    alert: () => ({ title: 'Finance ERP stopped after a policy change', symptom: 'Finance resolves the ERP name and pings the server, but the HTTPS application times out. The incident requires keeping access to the Engineering Git server blocked from Finance.', area: 'Finance VLAN 40' }),
    resolved: (h) => financeErpOnline(h) && financePolicyIntact(h),
    whyNot: (h) => financeErpOnline(h) ? 'HTTPS to the Engineering Git server must remain blocked from Finance.' : 'Finance still lacks HTTPS access to the ERP.',
    hints: () => [
      'Check the inbound ACL on CORE-SW1 Vlan40. A successful ping does not confirm HTTPS access.',
      'Read show access-lists FIN-IN from top to bottom. Compare the broader internal deny with the narrow ERP permit.',
      'Move only the ERP permit above the internal deny. Leave the Git restriction in place.',
    ],
    manual: ['acl', 'ports'],
    rootCause: () => 'The ERP HTTPS permit moved below a broader deny. The first matching rule blocked ERP traffic.',
    fix: () => 'Move the narrow HTTPS permit for the ERP before the internal deny, and verify both outcomes.',
    solution: () => [cli('core-sw1', 'ip access-list extended FIN-IN', 'no 35', '20 permit tcp 10.10.40.0 0.0.0.255 host 10.10.100.40 eq 443')],
  },
  {
    id: 'ospf-area-mismatch', name: 'OSPF: Transit area mismatch', category: 'Routing',
    severity: 3, minDay: 1, weight: 1, detect: 'monitoring', workHoursOnly: true,
    inject(h) {
      if (!labDevicesReady(h)) return null;
      const transit = h.e.iface(BRANCH.remote, BRANCH.transit)!;
      if (transit.ospf?.area !== 0) return null;
      transit.ospf.area = 1;
      return { data: {}, affected: [...branchClients, BRANCH.remotePc] };
    },
    alert: () => ({ title: 'Branch users lost access to the remote subnet', symptom: 'BR-ADMIN and BR-SUPPORT still reach each other. BR-R1 and BR-R2 still reach each other over the transit link. Neither branch VLAN reaches BR-REMOTE at 172.20.200.10.', area: 'Branch commissioning lab' }),
    resolved: (h) => h.e.ospfNeighbors(h.dev(BRANCH.router)).some((neighbor) => neighbor.router.id === BRANCH.remote && neighbor.area === 0) && branchRemoteOnline(h),
    whyNot: () => 'Restore the Area 0 adjacency and verify reachability to the remote subnet from both branch VLANs.',
    hints: () => [
      'Open BR-R1 and BR-R2 through Network > Devices. Test the directly connected transit link independently of the remote subnet.',
      'Compare show ip ospf neighbor, show ip ospf interface brief, and show ip route on each router.',
      'Restore area 0 on BR-R2 Gi0/0/0 with ip ospf 1 area 0. Check for a FULL neighbor and learned O routes.',
    ],
    manual: ['ospf', 'routing'],
    rootCause: () => 'BR-R2 switched the transit interface to Area 1. The routers stopped exchanging connected prefixes.',
    fix: () => 'Restore Area 0 on BR-R2 Gi0/0/0 and verify remote reachability.',
    solution: () => [cli(BRANCH.remote, `interface ${shortIf(BRANCH.transit)}`, 'ip ospf 1 area 0')],
  },
  {
    id: 'etherchannel-lacp-passive', name: 'EtherChannel: Both LACP ends are passive', category: 'Switching',
    severity: 3, minDay: 1, weight: 1, detect: 'monitoring', workHoursOnly: true,
    inject(h) {
      if (!labDevicesReady(h)) return null;
      const members = BRANCH.member.map((name) => h.e.iface(BRANCH.access, name)!);
      if (!members.every((i) => i.channel?.mode === 'active')) return null;
      for (const i of members) i.channel!.mode = 'passive';
      return { data: {}, affected: [...branchClients] };
    },
    alert: () => ({ title: 'Both branch VLANs lost their gateway', symptom: 'Both branch workstations still have link on their local ports. Neither reaches its gateway after the switch uplink was reconfigured. The two uplink cables are in place.', area: 'Branch commissioning lab' }),
    resolved: (h) => branchLocalOnline(h) && BRANCH.member.every((name) => {
      const member = h.e.iface(BRANCH.access, name)!;
      return member.channel?.group === 1 && h.e.oper(member).up;
    }),
    whyNot: () => 'Restore connectivity with both BR-ACCESS uplinks bundled in Port-channel 1.',
    hints: () => [
      'Use Network > Devices to inspect BR-ACCESS and BR-DIST. Compare their uplink ports.',
      'Run show etherchannel summary on both switches and read the channel-group settings on the member ports.',
      'Set BR-ACCESS Gi1/0/1 and Gi1/0/2 to channel-group 1 mode active. One LACP side must initiate negotiation.',
    ],
    manual: ['etherchannel', 'trunks'],
    rootCause: () => 'The two switches waited for each other to initiate LACP because both sides were passive.',
    fix: () => 'Set the two BR-ACCESS members to LACP active and verify both are bundled.',
    solution: () => [cli(BRANCH.access, 'interface range Gi1/0/1 - 2', 'channel-group 1 mode active')],
  },
  {
    id: 'roas-wrong-tag', name: 'Router-on-a-stick: Wrong subinterface VLAN tag', category: 'Switching',
    severity: 3, minDay: 1, weight: 1, detect: 'users', workHoursOnly: true,
    inject(h) {
      if (!labDevicesReady(h)) return null;
      const subinterface = h.e.iface(BRANCH.router, supportGateway)!;
      if (subinterface.dot1q !== 120) return null;
      subinterface.dot1q = 121;
      return { data: {}, affected: [BRANCH.support] };
    },
    alert: () => ({ title: 'Only Branch Support lost its gateway', symptom: 'BR-SUPPORT has an IP address in 172.20.120.0/24 and a live switch port, but 172.20.120.1 fails to respond. BR-ADMIN still reaches its gateway.', area: 'Branch commissioning lab' }),
    resolved: (h) => branchPing(h, BRANCH.support, '172.20.120.1') && branchLocalOnline(h),
    whyNot: () => 'BR-SUPPORT must reach its default gateway and exchange traffic with the Admin VLAN.',
    hints: () => [
      'Trace VLAN 120 from BR-ACCESS through BR-DIST to BR-R1. Check the switch trunk lists.',
      'On BR-R1 compare the IP subnet and encapsulation on Gi0/0/1.120. The suffix and the actual VLAN tag are separate settings.',
      'In interface Gi0/0/1.120, enter encapsulation dot1Q 120. Then test the gateway and the Admin VLAN.',
    ],
    manual: ['router-on-a-stick', 'trunks'],
    rootCause: () => 'The Support gateway subinterface sent and received VLAN 121 tags while the switch carried VLAN 120.',
    fix: () => 'Restore 802.1Q tag 120 on BR-R1 Gi0/0/1.120.',
    solution: () => [cli(BRANCH.router, `interface ${shortIf(supportGateway)}`, 'encapsulation dot1Q 120')],
  },
];
