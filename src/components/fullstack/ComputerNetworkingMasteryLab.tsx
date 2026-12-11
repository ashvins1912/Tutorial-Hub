import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  Layers,
  Lock,
  Network,
  Shield,
  Terminal,
  TrendingUp,
  Unlock,
} from 'lucide-react';
import {
  NETWORK_8_MODULES,
  NETWORK_CLI_PLAYBOOKS,
  NETWORK_COMPARISON_MATRICES,
  OSI_7_ENCAPSULATION_LAYERS,
  SUBNET_PRESETS,
  type NetworkModuleId,
} from '../../data/computerNetworkingMasteryData';
import { NETWORKING_ADVANCED_DEPTH } from '../../data/networkingAdvancedDepthData';
import { useAccountState } from '../../hooks/useAccountState';
import { FlightMermaidViewer } from '../flight/FlightMermaidViewer';
import { GoodBetterBestDepthPanel } from '../shared/GoodBetterBestDepthPanel';
import { CopyButton } from '../ui';
import { InlineDesiMentalModelBanner } from '../shared/InlineDesiMentalModelBanner';

type NetworkingViewTab =
  | 'modules'
  | 'good-better-best'
  | 'cidr-calc'
  | 'osi-vpn-inspector'
  | 'matrices'
  | 'cli-labs';

interface NetworkingProgress {
  completedModuleIds: string[];
}

const INITIAL_PROGRESS: NetworkingProgress = {
  completedModuleIds: [],
};

function sanitizeProgress(raw: NetworkingProgress | null | undefined): NetworkingProgress {
  return {
    completedModuleIds: Array.isArray(raw?.completedModuleIds) ? raw.completedModuleIds : [],
  };
}

function parseIpv4(input: string): number | null {
  const parts = input.trim().split('.');
  if (parts.length !== 4) return null;
  let acc = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    acc = ((acc << 8) | n) >>> 0;
  }
  return acc;
}

function intToIpv4(val: number): string {
  return [
    (val >>> 24) & 255,
    (val >>> 16) & 255,
    (val >>> 8) & 255,
    val & 255,
  ].join('.');
}

function intToBinary32(val: number): string {
  return (val >>> 0).toString(2).padStart(32, '0');
}

function classifyIpv4Scope(ipInt: number): string {
  const o1 = (ipInt >>> 24) & 255;
  const o2 = (ipInt >>> 16) & 255;
  if (o1 === 10) return 'RFC 1918 Private LAN / VPC (10.0.0.0/8)';
  if (o1 === 172 && o2 >= 16 && o2 <= 31) return 'RFC 1918 Private Enterprise (172.16.0.0/12)';
  if (o1 === 192 && o2 === 168) return 'RFC 1918 Private Home/Office LAN (192.168.0.0/16)';
  if (o1 === 100 && o2 >= 64 && o2 <= 127) return 'RFC 6598 Carrier-Grade NAT (CGNAT)';
  if (o1 === 127) return 'Loopback (localhost · 127.0.0.0/8)';
  if (o1 === 169 && o2 === 254) return 'Link-Local APIPA (169.254.0.0/16)';
  if (o1 >= 224 && o1 <= 239) return 'Multicast (Class D · 224.0.0.0/4)';
  return 'Public Internet Routable IPv4';
}

export function ComputerNetworkingMasteryLab() {
  const [activeTab, setActiveTab] = useState<NetworkingViewTab>('modules');
  const [selectedModuleId, setSelectedModuleId] = useState<NetworkModuleId>(
    NETWORK_8_MODULES[0].id
  );

  // Live IPv4 CIDR Calculator state
  const [ipInput, setIpInput] = useState<string>('192.168.1.42');
  const [cidrPrefix, setCidrPrefix] = useState<number>(24);

  // OSI + VPN Tunnel Inspector state
  const [vpnTunnelEnabled, setVpnTunnelEnabled] = useState<boolean>(true);
  const [selectedOsiNum, setSelectedOsiNum] = useState<number>(3);

  // CLI Playbook selector
  const [selectedCliId, setSelectedCliId] = useState<string>(NETWORK_CLI_PLAYBOOKS[0].id);

  const [rawProgress, setProgress] = useAccountState<NetworkingProgress>(
    'computer-networking-mastery',
    INITIAL_PROGRESS,
    'patternforge_computer_networking_v1'
  );
  const progress = sanitizeProgress(rawProgress);

  const completedSet = useMemo(
    () => new Set(progress.completedModuleIds),
    [progress.completedModuleIds]
  );

  const activeModuleIndex = NETWORK_8_MODULES.findIndex((m) => m.id === selectedModuleId);
  const activeModule = NETWORK_8_MODULES[activeModuleIndex] ?? NETWORK_8_MODULES[0];
  const activeDepth = NETWORKING_ADVANCED_DEPTH[activeModule.id];
  const activeOsiLayer =
    OSI_7_ENCAPSULATION_LAYERS.find((l) => l.osiNumber === selectedOsiNum) ??
    OSI_7_ENCAPSULATION_LAYERS[4];
  const activeCli =
    NETWORK_CLI_PLAYBOOKS.find((p) => p.id === selectedCliId) ?? NETWORK_CLI_PLAYBOOKS[0];

  const toggleModuleDone = (id: string) => {
    setProgress((prev) => {
      const cur = sanitizeProgress(prev);
      const exists = cur.completedModuleIds.includes(id);
      return {
        completedModuleIds: exists
          ? cur.completedModuleIds.filter((x) => x !== id)
          : [...cur.completedModuleIds, id],
      };
    });
  };

  const subnetInfo = useMemo(() => {
    const ipInt = parseIpv4(ipInput);
    if (ipInt === null) return null;
    const mask = cidrPrefix === 0 ? 0 : (0xffffffff << (32 - cidrPrefix)) >>> 0;
    const wildcard = (~mask) >>> 0;
    const network = (ipInt & mask) >>> 0;
    const broadcast = (network | wildcard) >>> 0;
    const firstUsable = cidrPrefix >= 31 ? network : (network + 1) >>> 0;
    const lastUsable = cidrPrefix >= 31 ? broadcast : (broadcast - 1) >>> 0;
    const totalAddresses = Math.pow(2, 32 - cidrPrefix);
    const usableHosts =
      cidrPrefix === 32 ? 1 : cidrPrefix === 31 ? 2 : Math.max(0, totalAddresses - 2);
    const awsUsableHosts = cidrPrefix <= 29 ? Math.max(0, totalAddresses - 5) : 0;

    return {
      ipInt,
      networkStr: intToIpv4(network),
      broadcastStr: intToIpv4(broadcast),
      maskStr: intToIpv4(mask),
      wildcardStr: intToIpv4(wildcard),
      firstUsableStr: intToIpv4(firstUsable),
      lastUsableStr: intToIpv4(lastUsable),
      totalAddresses,
      usableHosts,
      awsUsableHosts,
      scope: classifyIpv4Scope(ipInt),
      binaryIp: intToBinary32(ipInt),
      binaryMask: intToBinary32(mask),
    };
  }, [ipInput, cidrPrefix]);

  const masteredPct = Math.round(
    (progress.completedModuleIds.length / Math.max(1, NETWORK_8_MODULES.length)) * 100
  );

  const netSubject =
    activeTab === 'modules' || activeTab === 'good-better-best'
      ? `Networking Module 0${activeModule.number}: ${activeModule.title}`
      : activeTab === 'cidr-calc'
        ? `IPv4 CIDR Subnetting (${ipInput}/${cidrPrefix})`
        : activeTab === 'osi-vpn-inspector'
          ? `OSI Layer ${activeOsiLayer.osiNumber} & ${vpnTunnelEnabled ? 'Encrypted VPN Tunnel' : 'Unencrypted Packet'}`
          : activeTab === 'matrices'
            ? 'LAN/WAN, VPN & TCP/QUIC Architecture Matrices'
            : `Network CLI Diagnostics & Firewall Lab (${activeCli.id})`;

  const netHint =
    activeTab === 'modules' || activeTab === 'good-better-best'
      ? `networking internet ${activeModule.title} ${activeModule.layerScope} ${activeModule.summary}`
      : `networking tcp udp dns bgp vpn wireguard cidr subnetting osi firewall ${activeTab}`;

  return (
    <div className="space-y-6">
      <InlineDesiMentalModelBanner
        domain="fullstack-network"
        subjectLabel={netSubject}
        contextHint={netHint}
        variant="compact"
      />
      {/* Studio Header */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Complete Computer Networking Engineering Lab</span>
              <span aria-hidden="true">·</span>
              <span>Internet Backbone · LAN / MAN / WAN / VLAN · OSI &amp; TCP/IP · BGP · VPNs</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">8 Modules · Live CIDR Calc · VPN Inspector</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
              How the Internet Works: LAN, WAN, Routing, Protocols &amp; VPN Mastery
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Deep technical mastery of global internet topology, Ethernet switching &amp; VLANs,
              OSI 7-layer packet encapsulation, IPv4 CIDR subnetting, DHCP DORA &amp; NAT/PAT,
              OSPF/BGP routing, TCP/UDP/QUIC transport mechanics, WireGuard &amp; IPsec VPN
              tunneling, firewalls, and real CLI diagnostics.
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2 shrink-0 min-w-[240px]">
            <div className="w-full space-y-1.5">
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <span className="text-slate-500 dark:text-slate-400">Networking Mastery</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {progress.completedModuleIds.length}/{NETWORK_8_MODULES.length} modules (
                  {masteredPct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-sky-600 dark:bg-sky-400 transition-all duration-300"
                  style={{ width: `${masteredPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="Computer Networking Studio Modes"
          className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
        >
          {(
            [
              { id: 'modules', label: '8-Module Complete Curriculum', icon: Network },
              { id: 'good-better-best', label: '2026 Good → Better → Best Ladders', icon: TrendingUp },
              { id: 'cidr-calc', label: 'Live IPv4 CIDR Subnet Calculator', icon: Calculator },
              { id: 'osi-vpn-inspector', label: 'OSI 7-Layer & VPN Tunnel Inspector', icon: Shield },
              { id: 'matrices', label: 'LAN/WAN · VPN · TCP/QUIC Matrices', icon: Layers },
              { id: 'cli-labs', label: 'CLI Diagnostics · WireGuard · Firewall Lab', icon: Terminal },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* ==================== TAB 1: 8-MODULE COMPLETE CURRICULUM ==================== */}
      {activeTab === 'modules' && (
        <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-5 items-start">
          <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Networking Modules
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {progress.completedModuleIds.length} / {NETWORK_8_MODULES.length}
              </span>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {NETWORK_8_MODULES.map((mod) => {
                const isActive = mod.id === activeModule.id;
                const done = completedSet.has(mod.id);
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setSelectedModuleId(mod.id)}
                    className={`w-full text-left px-4 py-3 transition-colors ${
                      isActive
                        ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-100'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      <span>Module 0{mod.number}</span>
                      {done && (
                        <span className="font-sans text-emerald-600 dark:text-emerald-400 font-semibold">
                          Done
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-semibold mt-0.5 leading-snug">
                      {mod.shortTitle}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {mod.layerScope}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="min-w-0 space-y-5">
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    <span>Module 0{activeModule.number} of 08</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans">{activeModule.layerScope}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-slate-100">
                    {activeModule.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeModule.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleModuleDone(activeModule.id)}
                  aria-pressed={completedSet.has(activeModule.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start ${
                    completedSet.has(activeModule.id)
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-500'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  {completedSet.has(activeModule.id) ? 'Module Mastered' : 'Mark Complete'}
                </button>
              </div>

              <FlightMermaidViewer
                title={activeModule.mermaidTitle}
                subtitle={activeModule.mermaidSubtitle}
                mermaidCode={activeModule.mermaidCode}
                trafficDomain="devops"
              />

              <div className="space-y-4">
                {activeModule.topics.map((topic) => (
                  <article
                    key={topic.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-5 space-y-3"
                  >
                    <div className="space-y-1">
                      <div className="text-[11px] font-medium text-sky-700 dark:text-sky-400">
                        {topic.kicker}
                      </div>
                      <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                        {topic.title}
                      </h4>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {topic.summary}
                    </p>
                    <ul className="space-y-1.5 list-disc pl-5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {topic.details.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                    {topic.exampleLine && (
                      <div className="rounded-lg bg-slate-950 text-sky-300 font-mono text-xs px-3.5 py-2.5 overflow-x-auto">
                        {topic.exampleLine}
                      </div>
                    )}
                  </article>
                ))}
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-2">
                <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Module 0{activeModule.number} Key Engineering Takeaways
                </h4>
                <ul className="space-y-1.5 list-disc pl-5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeModule.keyTakeaways.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>
            </section>

            {/* 2026 Good -> Better -> Best Architecture Ladder & Advanced Internals */}
            {activeDepth && (
              <GoodBetterBestDepthPanel
                sectionIndexLabel={`Module 0${activeModule.number} · Good → Better → Best Network Architecture Approaches`}
                internalsIndexLabel={`Module 0${activeModule.number} · Advanced 2026 Kernel / Wire Internals & Outage Pitfalls`}
                updated2026Standard={activeDepth.updated2026Standard}
                goodBetterBest={activeDepth.goodBetterBest}
                advancedInternals={activeDepth.advancedInternals}
                productionPitfalls={activeDepth.productionPitfalls}
                implementationHeading="Production Stack & Controls"
              />
            )}

            {/* Prev / Next Footer */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={activeModuleIndex <= 0}
                onClick={() => setSelectedModuleId(NETWORK_8_MODULES[activeModuleIndex - 1].id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 disabled:opacity-40 whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Previous Module
              </button>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                Module 0{activeModule.number} / 0{NETWORK_8_MODULES.length}
              </span>
              <button
                type="button"
                disabled={activeModuleIndex >= NETWORK_8_MODULES.length - 1}
                onClick={() => setSelectedModuleId(NETWORK_8_MODULES[activeModuleIndex + 1].id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 disabled:opacity-40 whitespace-nowrap"
              >
                Next Module
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB: 2026 GOOD -> BETTER -> BEST MATURITY LADDERS ==================== */}
      {activeTab === 'good-better-best' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h3 className="text-lg font-display font-bold text-slate-900 dark:text-slate-100">
                2026 Networking Maturity Ladders: Good → Better → Best
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Select any networking domain below to compare starter, production, and Staff/Principal
                architectures (eBPF/XDP, EVPN-VXLAN, IPv6-mostly, RPKI/BFD, HTTP/3 BBRv3, WireGuard/ZTNA, SPIFFE mTLS).
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {NETWORK_8_MODULES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedModuleId(m.id)}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedModuleId === m.id
                      ? 'border-sky-600 bg-sky-600 text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {m.shortTitle}
                </button>
              ))}
            </div>
          </div>

          {activeDepth && (
            <GoodBetterBestDepthPanel
              sectionIndexLabel={`${activeModule.title} · Good → Better → Best Approaches`}
              internalsIndexLabel={`${activeModule.shortTitle} · Advanced 2026 Internals & Outage Postmortem Fixes`}
              updated2026Standard={activeDepth.updated2026Standard}
              goodBetterBest={activeDepth.goodBetterBest}
              advancedInternals={activeDepth.advancedInternals}
              productionPitfalls={activeDepth.productionPitfalls}
              implementationHeading="Production Stack & Controls"
            />
          )}
        </div>
      )}

      {/* ==================== TAB 2: LIVE IPv4 CIDR SUBNET CALCULATOR ==================== */}
      {activeTab === 'cidr-calc' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div className="space-y-1">
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-slate-100">
              Interactive IPv4 CIDR Subnetting &amp; Binary Bit-Mask Lab
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Enter any IPv4 address and slide the CIDR prefix length (/8 to /32) to inspect real
              network boundaries, broadcast addresses, usable host counts, AWS VPC reserved IPs, and
              32-bit binary network/host bit splits.
            </p>
          </div>

          {/* Preset Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {SUBNET_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setIpInput(preset.ip);
                  setCidrPrefix(preset.cidr);
                }}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                  ipInput === preset.ip && cidrPrefix === preset.cidr
                    ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                IPv4 Address
              </span>
              <input
                type="text"
                value={ipInput}
                onChange={(e) => setIpInput(e.target.value)}
                placeholder="192.168.1.42"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
              />
            </label>

            <label className="space-y-1.5 block">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>CIDR Prefix Length</span>
                <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                  /{cidrPrefix} ({32 - cidrPrefix} host bits)
                </span>
              </div>
              <input
                type="range"
                min={8}
                max={32}
                step={1}
                value={cidrPrefix}
                onChange={(e) => setCidrPrefix(Number(e.target.value))}
                className="w-full accent-sky-600 mt-2"
              />
            </label>
          </div>

          {!subnetInfo ? (
            <div className="rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50/60 dark:bg-rose-950/30 p-4 text-xs text-rose-800 dark:text-rose-200">
              Enter a valid IPv4 address with 4 octets between 0 and 255 (e.g., 10.20.1.0).
            </div>
          ) : (
            <div className="space-y-5">
              <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Address Classification:{' '}
                <strong className="text-slate-900 dark:text-slate-100">{subnetInfo.scope}</strong>
              </div>

              {/* Calculated Output Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { label: 'CIDR Notation', value: `${subnetInfo.networkStr}/${cidrPrefix}` },
                  { label: 'Subnet Mask', value: subnetInfo.maskStr },
                  { label: 'Wildcard Mask', value: subnetInfo.wildcardStr },
                  { label: 'Broadcast Address', value: subnetInfo.broadcastStr },
                  { label: 'First Usable Host', value: subnetInfo.firstUsableStr },
                  { label: 'Last Usable Host', value: subnetInfo.lastUsableStr },
                  {
                    label: 'Usable Hosts (Standard)',
                    value: subnetInfo.usableHosts.toLocaleString(),
                  },
                  {
                    label: 'AWS VPC Usable (-5 Reserved)',
                    value: subnetInfo.awsUsableHosts.toLocaleString(),
                  },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-3.5"
                  >
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {metric.label}
                    </div>
                    <div className="text-sm font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100 mt-1">
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* 32-Bit Binary Visualizer */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-4 space-y-2.5 overflow-x-auto">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>32-Bit Binary Split (Network Prefix Bits vs. Host Bits)</span>
                  <span className="font-mono tabular-nums">
                    <span className="text-sky-400">■ Network ({cidrPrefix} bits)</span>
                    {' · '}
                    <span className="text-emerald-400">■ Host ({32 - cidrPrefix} bits)</span>
                  </span>
                </div>
                <div className="font-mono text-sm sm:text-base tracking-wider flex flex-wrap items-center gap-1">
                  {subnetInfo.binaryIp.split('').map((bit, idx) => (
                    <span key={idx} className="inline-flex items-center">
                      <span
                        className={
                          idx < cidrPrefix ? 'text-sky-400 font-semibold' : 'text-emerald-400'
                        }
                      >
                        {bit}
                      </span>
                      {(idx + 1) % 8 === 0 && idx < 31 && (
                        <span className="text-slate-600 mx-1">.</span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ==================== TAB 3: OSI 7-LAYER & VPN TUNNEL INSPECTOR ==================== */}
      {activeTab === 'osi-vpn-inspector' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <h3 className="text-xl font-display font-bold text-slate-900 dark:text-slate-100">
                Interactive OSI 7-Layer Encapsulation &amp; VPN Privacy Inspector
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Toggle the WireGuard VPN Tunnel on or off and click any OSI layer (L7 → L1) to see
                exactly how headers wrap your data and what your ISP or public Wi-Fi router can see.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setVpnTunnelEnabled((v) => !v)}
              aria-pressed={vpnTunnelEnabled}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                vpnTunnelEnabled
                  ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'border-amber-400 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
              }`}
            >
              {vpnTunnelEnabled ? (
                <>
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  VPN Tunnel ON (WireGuard UDP 51820)
                </>
              ) : (
                <>
                  <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                  VPN Tunnel OFF (Plain ISP Connection)
                </>
              )}
            </button>
          </div>

          {/* Wire-Level Packet Strip */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-4 space-y-2 overflow-x-auto">
            <div className="text-xs text-slate-400">
              Live Wire Packet Layout Crossing Public Wi-Fi / ISP Router:
            </div>
            {vpnTunnelEnabled ? (
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
                <span className="px-2.5 py-1.5 rounded bg-slate-800 text-slate-200">
                  L2 MAC (Wi-Fi Hop)
                </span>
                <span className="px-2.5 py-1.5 rounded bg-sky-900 text-sky-200">
                  Outer IP: You → VPN Gateway
                </span>
                <span className="px-2.5 py-1.5 rounded bg-sky-950 text-sky-300">
                  Outer UDP :51820
                </span>
                <span className="px-3 py-1.5 rounded bg-emerald-900/80 text-emerald-200 border border-emerald-700">
                  ChaCha20-Poly1305 Ciphertext [ Inner IP + TCP :443 + DNS/HTTPS Payload HIDDEN ]
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
                <span className="px-2.5 py-1.5 rounded bg-slate-800 text-slate-200">
                  L2 MAC (Wi-Fi Hop)
                </span>
                <span className="px-2.5 py-1.5 rounded bg-amber-900/80 text-amber-200">
                  Plain IP: You → 142.250.190.46 (Visible to ISP)
                </span>
                <span className="px-2.5 py-1.5 rounded bg-amber-950 text-amber-300">
                  TCP Port :443 (Visible)
                </span>
                <span className="px-2.5 py-1.5 rounded bg-slate-800 text-slate-300">
                  TLS Encrypted HTTP Payload (SNI Hostname Visible)
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)] gap-5 items-start">
            {/* 7-Layer Stack Selector */}
            <div className="space-y-1.5">
              {OSI_7_ENCAPSULATION_LAYERS.map((layer) => {
                const selected = layer.osiNumber === activeOsiLayer.osiNumber;
                return (
                  <button
                    key={layer.osiNumber}
                    type="button"
                    onClick={() => setSelectedOsiNum(layer.osiNumber)}
                    className={`w-full text-left rounded-lg border px-4 py-2.5 transition-colors flex items-center justify-between gap-2 ${
                      selected
                        ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono tabular-nums text-xs font-bold text-sky-700 dark:text-sky-400 shrink-0">
                        L{layer.osiNumber}
                      </span>
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {layer.osiName}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                      {layer.pdu}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Layer Detail Panel */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-5 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="text-lg font-display font-bold text-slate-900 dark:text-slate-100">
                  Layer {activeOsiLayer.osiNumber}: {activeOsiLayer.osiName}
                </h4>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  TCP/IP Layer: {activeOsiLayer.tcpIpName} · PDU: {activeOsiLayer.pdu}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-1">
                  <div className="text-slate-500 dark:text-slate-400 font-semibold">
                    Header / Encapsulation Added
                  </div>
                  <div className="text-slate-900 dark:text-slate-100 font-mono leading-relaxed">
                    {activeOsiLayer.headerAdded}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-1">
                  <div className="text-slate-500 dark:text-slate-400 font-semibold">
                    Key Protocols &amp; Devices
                  </div>
                  <div className="text-slate-900 dark:text-slate-100 leading-relaxed">
                    {activeOsiLayer.keyProtocols} ({activeOsiLayer.hardwareDevice})
                  </div>
                </div>
              </div>

              <div
                className={`rounded-lg border p-4 text-xs sm:text-sm leading-relaxed ${
                  vpnTunnelEnabled
                    ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-200'
                    : 'border-amber-200 dark:border-amber-900 bg-amber-50/60 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200'
                }`}
              >
                <strong className="font-semibold">
                  {vpnTunnelEnabled
                    ? 'What ISP / Public Wi-Fi Sees (VPN ON): '
                    : 'What ISP / Public Wi-Fi Sees (Plain Connection): '}
                </strong>
                {vpnTunnelEnabled
                  ? activeOsiLayer.vpnVisibleToIsp
                  : activeOsiLayer.plainVisibleToIsp}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==================== TAB 4: COMPARISON MATRICES ==================== */}
      {activeTab === 'matrices' && (
        <div className="space-y-5">
          {NETWORK_COMPARISON_MATRICES.map((matrix) => (
            <section
              key={matrix.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-3"
            >
              <div>
                <h3 className="text-base sm:text-lg font-display font-bold text-slate-900 dark:text-slate-100">
                  {matrix.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {matrix.subtitle}
                </p>
              </div>
              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                      {matrix.headers.map((header) => (
                        <th
                          key={header}
                          className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-slate-100"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {matrix.rows.map((row) => (
                      <tr key={row[0]}>
                        {row.map((cell, idx) => (
                          <td
                            key={`${row[0]}-${idx}`}
                            className={`px-3.5 py-3 leading-relaxed ${
                              idx === 0
                                ? 'font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap'
                                : 'text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      )}

      {/* ==================== TAB 5: CLI DIAGNOSTICS, WIREGUARD & FIREWALL LAB ==================== */}
      {activeTab === 'cli-labs' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {NETWORK_CLI_PLAYBOOKS.map((pb) => {
              const active = pb.id === activeCli.id;
              return (
                <button
                  key={pb.id}
                  type="button"
                  onClick={() => setSelectedCliId(pb.id)}
                  className={`px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-sky-600 bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-sky-500'
                  }`}
                >
                  {pb.title}
                </button>
              );
            })}
          </div>

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs text-sky-700 dark:text-sky-400 font-medium">
                  {activeCli.category} · <span className="font-mono">{activeCli.language}</span>
                </div>
                <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
                  {activeCli.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {activeCli.summary}
                </p>
              </div>
              <CopyButton text={activeCli.code} label="Copy Commands" />
            </div>
            <pre className="p-5 bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
              <code>{activeCli.code}</code>
            </pre>
          </section>
        </div>
      )}
    </div>
  );
}
