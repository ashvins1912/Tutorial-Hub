export type NetworkModuleId =
  | 'net-01-internet-backbone'
  | 'net-02-lan-man-wan-vlan'
  | 'net-03-osi-tcpip-arp'
  | 'net-04-ip-cidr-dhcp-nat'
  | 'net-05-routing-ospf-bgp'
  | 'net-06-tcp-udp-quic'
  | 'net-07-vpn-tunneling-ztna'
  | 'net-08-protocols-firewalls';

export interface NetworkTopicCard {
  id: string;
  title: string;
  kicker: string;
  summary: string;
  details: string[];
  exampleLine?: string;
}

export interface NetworkModule {
  id: NetworkModuleId;
  number: number;
  title: string;
  shortTitle: string;
  layerScope: string;
  summary: string;
  topics: NetworkTopicCard[];
  mermaidTitle: string;
  mermaidSubtitle: string;
  mermaidCode: string;
  keyTakeaways: string[];
}

export interface NetworkComparisonMatrix {
  id: string;
  title: string;
  subtitle: string;
  headers: string[];
  rows: string[][];
}

export interface EncapsulationLayer {
  osiNumber: number;
  osiName: string;
  tcpIpName: string;
  pdu: string;
  headerAdded: string;
  keyProtocols: string;
  hardwareDevice: string;
  plainVisibleToIsp: string;
  vpnVisibleToIsp: string;
}

export interface NetworkCliPlaybook {
  id: string;
  title: string;
  category: string;
  language: string;
  summary: string;
  code: string;
}

export const NETWORK_8_MODULES: NetworkModule[] = [
  {
    id: 'net-01-internet-backbone',
    number: 1,
    title: 'How the Internet Actually Works (Backbone, ISPs & IXPs)',
    shortTitle: '1. Internet Backbone',
    layerScope: 'Global Physical & AS Topology',
    summary:
      'The Internet is not a single centralized network—it is a global "network of networks" connecting ~75,000+ independent Autonomous Systems (ISPs, clouds, universities, telcos) via subsea fiber cables, peering exchanges (IXPs), and packet switching.',
    topics: [
      {
        id: 'tier-isps',
        title: 'Tier-1, Tier-2 & Tier-3 ISP Hierarchy',
        kicker: 'Transit vs. Peering',
        summary:
          'Your home/mobile ISP (Tier-3) buys upstream transit from regional Tier-2 networks or interconnects directly with Tier-1 backbone carriers (e.g., Lumen, NTT, Tata Communications, Cogent) that reach the entire internet via settlement-free peering.',
        details: [
          'Tier-1 ISPs own global long-haul fiber and subsea cables and peer settlement-free with other Tier-1s.',
          'Tier-2 ISPs peer regionally at IXPs and buy transit for distant networks.',
          'Hyperscalers (Google, AWS, Cloudflare, Meta) build private global fiber WANs and peer directly at local IXPs to cut hops and latency.',
        ],
        exampleLine: 'Home Fiber (Tier-3) → Mumbai IXP (NIXI) → Cloud Edge PoP (2 hops)',
      },
      {
        id: 'packet-vs-circuit',
        title: 'Packet Switching vs. Circuit Switching',
        kicker: 'Why the Internet Scales & Self-Heals',
        summary:
          'Unlike legacy telephone lines that reserved a dedicated physical wire per call (circuit switching), the Internet slices messages into independent ~1,500-byte packets that share links dynamically and reroute automatically around fiber cuts.',
        details: [
          'MTU (Maximum Transmission Unit) on standard Ethernet is 1,500 bytes (including 20B IP + 20B TCP headers).',
          'Each packet is forwarded hop-by-hop by routers consulting forwarding tables (FIB) at wire speed in ASICs.',
          'If a subsea cable is severed, BGP reconverges to route subsequent packets through alternate continents.',
        ],
        exampleLine: '10 MB File → ~6,900 independent packets reassembled in order by TCP',
      },
      {
        id: 'ixp-anycast',
        title: 'IXPs, Subsea Cables & Global Anycast',
        kicker: 'Physical Speed of Light Limits',
        summary:
          'Over 98% of intercontinental internet traffic travels as laser pulses inside hair-thin glass fiber cables along the ocean floor. Anycast advertises the same IP from 100+ cities so BGP routes you to the closest edge data center.',
        details: [
          'Light in fiber travels at ~200,000 km/s (~5 ms per 1,000 km one way, ~10 ms RTT minimum).',
          'Internet Exchange Points (IXPs like NIXI Mumbai, DE-CIX Frankfurt, AMS-IX) keep local traffic local instead of hair-pinning overseas.',
          'Anycast powers DNS root servers (1.1.1.1, 8.8.8.8) and global CDNs/DDoS scrubbing networks.',
        ],
        exampleLine: 'Bengaluru → Singapore (~3,100 km) ≈ 35–45 ms RTT over subsea fiber',
      },
    ],
    mermaidTitle: 'Global Internet Topology: Home LAN → ISP → IXP → Subsea Fiber → Cloud',
    mermaidSubtitle:
      'Packets traverse local Wi-Fi/Fiber, ISP aggregation routers, Internet Exchange Points, and subsea optical trunks using BGP.',
    mermaidCode: `flowchart LR
  HOME["Home / Office LAN"] --> ISP["Local ISP (Tier-3 / Access)"]
  ISP --> IXP["Regional IXP (e.g., NIXI Mumbai / DE-CIX)"]
  IXP -->|"Direct Peering"| CDN["Cloud / CDN Edge PoP (Anycast)"]
  IXP -->|"Upstream Transit"| T1["Tier-1 Backbone & Subsea Fiber"]
  T1 --> DC["Remote Origin Data Center"]`,
    keyTakeaways: [
      'The Internet has no single center—it is ~75,000+ Autonomous Systems glued together by BGP peering and transit.',
      'Packet switching lets millions of flows share fiber links and automatically route around broken cables.',
      'Physical distance sets a hard speed-of-light latency floor (~10 ms RTT per 1,000 km in optical fiber).',
    ],
  },
  {
    id: 'net-02-lan-man-wan-vlan',
    number: 2,
    title: 'LAN, WLAN, MAN, WAN, VLAN & SD-WAN Explained',
    shortTitle: '2. LAN, WAN & VLAN',
    layerScope: 'Scope, Switching & Enterprise Links',
    summary:
      'Networks are classified by geographic span, ownership, and switching technology—from a few meters of Bluetooth PAN and gigabit office LANs to city-wide MAN fiber rings and global multi-branch WAN / SD-WAN fabrics.',
    topics: [
      {
        id: 'lan-wlan-switching',
        title: 'LAN (Local Area Network) & WLAN (Wi-Fi)',
        kicker: 'Single Home, Office Floor or Data Center Rack',
        summary:
          'A LAN connects nearby devices (laptops, printers, servers) at high speed (1–100 Gbps) and ultra-low latency (<1 ms) over Ethernet cables or Wi-Fi (802.11ax/be) managed by L2 Switches.',
        details: [
          'Every network interface card (NIC) has a burned-in 48-bit MAC address (e.g., 3C:22:FB:1A:89:0C) used for Layer-2 delivery inside a LAN.',
          'An Ethernet Switch learns which MAC lives on which physical port (CAM table) and forwards frames only to the target port instead of flooding everyone like old hubs.',
          'A LAN forms a single Broadcast Domain unless segmented with VLANs or Routers.',
        ],
        exampleLine: 'Laptop (192.168.1.12) → Switch Port 4 → Local NAS (192.168.1.50) · 0.3 ms',
      },
      {
        id: 'vlan-segmentation',
        title: 'VLANs (Virtual LANs · IEEE 802.1Q)',
        kicker: 'Logical Network Isolation on Shared Hardware',
        summary:
          'VLANs logically carve one physical switch into multiple isolated Layer-2 networks (e.g., VLAN 10 Corporate, VLAN 20 Guest Wi-Fi, VLAN 30 Payment Terminals) by stamping a 4-byte 802.1Q VLAN ID tag onto Ethernet frames.',
        details: [
          'Devices in different VLANs cannot talk directly—traffic must pass through a Router or L3 Switch firewall enforcing ACL policies.',
          'Drastically reduces broadcast storms and limits lateral movement if a guest or IoT device is compromised.',
        ],
        exampleLine: 'VLAN 10 (Corp) ✕→ VLAN 20 (Guest) blocked; Trunk port carries tagged 802.1Q frames',
      },
      {
        id: 'man-wan-sdwan',
        title: 'MAN, WAN, MPLS & Modern SD-WAN',
        kicker: 'Connecting Cities, Branches & Global Clouds',
        summary:
          'A MAN (Metropolitan Area Network) spans a city via metro fiber rings, while a WAN (Wide Area Network) links geographically distant LANs across countries using leased lines, MPLS, broadband, 5G, or encrypted SD-WAN overlays.',
        details: [
          'Traditional enterprise WANs used expensive private MPLS circuits leased from telecom carriers with strict SLA guarantees.',
          'Modern SD-WAN bonds dual broadband + 5G + MPLS links, monitors packet loss/jitter in real time, and dynamically steers voice/trading packets over the cleanest encrypted tunnel.',
          'The Public Internet itself is the world’s largest WAN.',
        ],
        exampleLine: 'Mumbai HQ LAN ↔ SD-WAN Encrypted Overlay ↔ Bengaluru Branch & AWS VPC',
      },
    ],
    mermaidTitle: 'Enterprise LAN + VLANs Bridged Over WAN / SD-WAN to Cloud VPC',
    mermaidSubtitle:
      'Local switches isolate VLANs inside each office LAN while edge routers interconnect sites across WAN links and encrypted overlays.',
    mermaidCode: `flowchart LR
  subgraph LAN1["Office LAN A (Mumbai · 10.10.0.0/16)"]
    V10["VLAN 10: Engineering"] --> SW1["L2/L3 Switch (802.1Q)"]
    V20["VLAN 20: Guest Wi-Fi"] --> SW1
    SW1 --> R1["Edge Router / Firewall"]
  end
  R1 -->|"WAN: MPLS / Fiber / SD-WAN Tunnel"| WAN["ISP / Internet WAN Backbone"]
  WAN --> R2["Cloud / Branch Gateway"]
  subgraph LAN2["Branch LAN B / Cloud VPC (10.20.0.0/16)"]
    R2 --> APP["Private App & DB Subnets"]
  end`,
    keyTakeaways: [
      'LANs deliver <1 ms gigabit speed within one site using L2 Switches and MAC addresses.',
      'VLANs (802.1Q) isolate corporate, IoT, and guest traffic securely on the same switch hardware.',
      'WANs and SD-WAN connect distant LANs across cities/continents over leased lines, MPLS, or encrypted internet tunnels.',
    ],
  },
  {
    id: 'net-03-osi-tcpip-arp',
    number: 3,
    title: 'OSI 7-Layer Model, TCP/IP Stack & ARP Encapsulation',
    shortTitle: '3. OSI, TCP/IP & ARP',
    layerScope: 'Layers 1–7 Protocol Mechanics',
    summary:
      'Every network packet wraps data like nested envelopes (encapsulation) moving down the sender’s 7 OSI layers, and unwraps layer-by-layer (decapsulation) at the receiver. ARP bridges Layer-3 IP addresses to Layer-2 MAC addresses on every local hop.',
    topics: [
      {
        id: 'osi-vs-tcpip',
        title: 'OSI 7-Layer Reference vs. TCP/IP 4-Layer Reality',
        kicker: 'Standardizing Interoperability Across Vendors',
        summary:
          'The OSI model divides networking into 7 conceptual layers (Physical, Data Link, Network, Transport, Session, Presentation, Application), while the real-world Internet implements the compact 4-layer TCP/IP stack (Link, Internet, Transport, Application).',
        details: [
          'Mnemonic (Bottom → Top): Please Do Not Throw Sausage Pizza Away (Physical → Application).',
          'Encapsulation adds headers downwards: Data → Segment (TCP/UDP) → Packet (IP) → Frame (Ethernet + FCS trailer) → Bits.',
          'At every intermediate router, the Layer-2 Ethernet header is stripped and rewritten for the next hop, while Source/Dest IP stays constant (unless NAT modifies it).',
        ],
        exampleLine: 'L7 HTTP → L4 TCP Segment → L3 IP Packet → L2 Ethernet Frame → L1 Light Pulses',
      },
      {
        id: 'arp-resolution',
        title: 'ARP (Address Resolution Protocol) — Bridging IP to MAC',
        kicker: 'How Your Laptop Finds the Router’s Hardware Address',
        summary:
          'Even when your laptop knows the destination IP (or default gateway IP 192.168.1.1), Ethernet requires a 48-bit MAC address to build the Layer-2 frame. ARP broadcasts on the local LAN to discover it.',
        details: [
          'Step 1 (Broadcast): "Who has 192.168.1.1? Tell 192.168.1.12" sent to FF:FF:FF:FF:FF:FF.',
          'Step 2 (Unicast Reply): Router responds "192.168.1.1 is at AA:BB:CC:11:22:33".',
          'Step 3 (Cache): OS stores the mapping in the ARP table (`arp -a`) for several minutes; IPv6 replaces ARP with Neighbor Discovery Protocol (NDP).',
        ],
        exampleLine: 'ARP Broadcast → Gateway MAC learned → Frame forwarded to Router',
      },
    ],
    mermaidTitle: 'Packet Encapsulation Across OSI Layers & Hop-by-Hop L2 Rewriting',
    mermaidSubtitle:
      'Sender wraps headers from L7 down to L1; routers rewrite only Layer-2 MAC frames per hop while preserving end-to-end L3 IP addresses.',
    mermaidCode: `flowchart LR
  S7["L7 App Data (HTTP)"] --> S4["+ L4 TCP Header (Ports)"]
  S4 --> S3["+ L3 IP Header (Src/Dst IP)"]
  S3 --> S2["+ L2 MAC Frame (ARP Next Hop)"]
  S2 --> WIRE["L1 Physical Wire / Wi-Fi"]
  WIRE --> RTR["Router (Strip L2 -> Lookup L3 -> New L2)"]
  RTR --> DST["Destination Host (Decapsulate L1 -> L7)"]`,
    keyTakeaways: [
      'IP addresses provide end-to-end logical addressing across the globe; MAC addresses provide single-hop physical delivery inside one LAN.',
      'Routers operate at Layer 3 (IP), Switches at Layer 2 (MAC), and Load Balancers/WAFs at Layers 4 & 7.',
      'ARP maps IPv4 → MAC on local links; IPv6 uses ICMPv6 Neighbor Discovery (NDP) instead of broadcasts.',
    ],
  },
  {
    id: 'net-04-ip-cidr-dhcp-nat',
    number: 4,
    title: 'IPv4, CIDR Subnetting, IPv6, DHCP (DORA) & NAT/PAT',
    shortTitle: '4. IP, CIDR, DHCP & NAT',
    layerScope: 'Layer 3 Addressing & Translation',
    summary:
      'Learn how devices automatically obtain IP addresses via DHCP, how CIDR slash notation splits networks into subnets, how NAT/PAT lets billions of private LAN devices share public IPv4 addresses, and why IPv6 eliminates address exhaustion.',
    topics: [
      {
        id: 'cidr-rfc1918',
        title: 'IPv4 CIDR Subnetting & RFC 1918 Private Ranges',
        kicker: 'Network Prefix vs. Host Bits',
        summary:
          'CIDR (Classless Inter-Domain Routing) writes an IP plus prefix length (e.g., 192.168.1.0/24), meaning the first 24 bits identify the network and the remaining 8 bits identify 2⁸ − 2 = 254 usable hosts (excluding network ID and broadcast).',
        details: [
          'RFC 1918 Private (non-routable on public internet): 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.',
          'Loopback: 127.0.0.0/8 (localhost); Carrier-Grade NAT (CGNAT): 100.64.0.0/10.',
          'Cloud VPC architects size subnets carefully (e.g., /24 = 251 usable IPs in AWS after reserving 5 IPs) to prevent Kubernetes Pod IP exhaustion.',
        ],
        exampleLine: '10.20.1.0/24 → Mask 255.255.255.0 · 254 usable hosts (.1 to .254)',
      },
      {
        id: 'dhcp-dora',
        title: 'DHCP 4-Step DORA Lease Lifecycle',
        kicker: 'Zero-Touch Automatic IP Configuration',
        summary:
          'When you join Wi-Fi, your device broadcasts a DHCP request to automatically receive an IP address, Subnet Mask, Default Gateway, and DNS Server without manual typing.',
        details: [
          '1. Discover (Broadcast): Client asks "Any DHCP servers on this LAN?" (UDP 68 → 67).',
          '2. Offer: DHCP server proposes an available IP (e.g., 192.168.1.42) + lease duration.',
          '3. Request: Client accepts the offered IP explicitly.',
          '4. Acknowledge (ACK): Server commits the lease and delivers Subnet Mask, Gateway & DNS.',
        ],
        exampleLine: 'Discover → Offer → Request → Acknowledge (DORA)',
      },
      {
        id: 'nat-pat-ipv6',
        title: 'NAT / PAT (Port Address Translation) & IPv6',
        kicker: 'Why Your Whole Home Shares One Public IP',
        summary:
          'Because IPv4 has only ~4.3B addresses, your home router or cloud NAT Gateway performs PAT (NAT overload)—rewriting private source IPs + ephemeral ports into one public IP with unique port mappings tracked in a state table.',
        details: [
          'Outbound: 192.168.1.12:52104 → rewritten to PublicIP:41002; Inbound replies reverse-map back to 192.168.1.12.',
          'SNAT handles outbound private-to-internet traffic; DNAT (Port Forwarding) maps inbound public ports to an internal server.',
          'IPv6 uses 128-bit hex addresses (e.g., 2001:db8::1), giving every device a globally unique IP without NAT complexity.',
        ],
        exampleLine: '192.168.1.12:52104  ↔  NAT Table  ↔  49.207.14.88:41002',
      },
    ],
    mermaidTitle: 'DHCP DORA Assignment & Outbound PAT (NAT Overload) Flow',
    mermaidSubtitle:
      'Private LAN hosts obtain leases via DHCP DORA and share a single public IPv4 through the router’s stateful NAT/PAT translation table.',
    mermaidCode: `flowchart LR
  H1["Phone (192.168.1.10:51001)"] --> NAT["Router / Cloud NAT Gateway"]
  H2["Laptop (192.168.1.12:52104)"] --> NAT
  NAT -->|"PAT Map: 49.207.14.88:41001 & :41002"| INET["Public Internet Server (142.250.190.46:443)"]
  INET -->|"Reply to :41002"| NAT
  NAT -->|"Reverse Lookup -> 192.168.1.12:52104"| H2`,
    keyTakeaways: [
      'CIDR `/N` fixes the network prefix bits; usable IPv4 hosts = 2^(32−N) − 2 (for N ≤ 30).',
      'DHCP DORA automatically configures IP, Subnet Mask, Default Gateway, and DNS on every LAN join.',
      'NAT/PAT saved IPv4 from exhaustion by multiplexing thousands of private devices behind one public IP using port numbers.',
    ],
  },
  {
    id: 'net-05-routing-ospf-bgp',
    number: 5,
    title: 'Routing Internals: Longest Prefix Match, OSPF & BGP',
    shortTitle: '5. Routing, OSPF & BGP',
    layerScope: 'Layer 3 Control & Forwarding Plane',
    summary:
      'Routers forward packets across the planet by matching destination IPs against routing tables built dynamically by Interior Gateway Protocols (OSPF inside an organization) and Exterior Gateway Protocols (BGP across the global internet).',
    topics: [
      {
        id: 'lpm-routing-table',
        title: 'Routing Tables & Longest Prefix Match (LPM)',
        kicker: 'How Routers Pick the Next Hop in Nanoseconds',
        summary:
          'When a router receives a packet, it checks its routing table and always selects the matching route with the longest (most specific) subnet prefix—falling back to the default route `0.0.0.0/0` only if no narrower route matches.',
        details: [
          'Example: Destination 10.20.5.9 matches `0.0.0.0/0`, `10.20.0.0/16`, and `10.20.5.0/24` → Router picks `/24` because 24 is longest.',
          'Each route specifies Destination Prefix, Next-Hop IP / Exit Interface, and Metric/Administrative Distance.',
        ],
        exampleLine: '10.20.5.0/24 beats 10.20.0.0/16 beats 0.0.0.0/0 (Default Gateway)',
      },
      {
        id: 'igp-ospf',
        title: 'IGP Inside an Organization: OSPF (Open Shortest Path First)',
        kicker: 'Link-State Routing & Dijkstra’s Algorithm',
        summary:
          'Inside a corporate campus, bank WAN, or cloud backbone, OSPF routers flood link-state advertisements (LSAs) to build an identical topology map and run Dijkstra’s shortest-path algorithm weighted by link bandwidth cost.',
        details: [
          'Converges in sub-second time when an internal fiber link fails.',
          'Divides large networks into OSPF Areas (anchored to Area 0 backbone) to keep routing tables compact.',
        ],
        exampleLine: 'OSPF picks 10 Gbps Fiber (Cost 1) over 100 Mbps Backup (Cost 10)',
      },
      {
        id: 'egp-bgp',
        title: 'EGP Across the Globe: BGP (Border Gateway Protocol)',
        kicker: 'Path-Vector Routing Between Autonomous Systems',
        summary:
          'BGP is the routing protocol of the entire Internet. Autonomous Systems (e.g., AS15169 Google, AS16509 AWS, AS55836 Jio) advertise IP prefixes (`142.250.0.0/15`) to neighbors over TCP port 179 along with an AS_PATH list to prevent loops.',
        details: [
          'BGP selects routes based on business policy (Local Preference, shortest AS_PATH, MED)—not just raw physical distance.',
          'BGP Hijacks / Route Leaks occur when an AS erroneously announces someone else’s IP prefix; RPKI (Resource Public Key Infrastructure) cryptographically validates route origin.',
        ],
        exampleLine: 'AS55836 (ISP) → AS6453 (Tata) → AS15169 (Google) via TCP/179 eBGP',
      },
    ],
    mermaidTitle: 'IGP (OSPF Inside AS) vs. eBGP (Between Global Autonomous Systems)',
    mermaidSubtitle:
      'OSPF computes optimal internal paths within an enterprise or ISP, while eBGP exchanges IP reachability prefixes across Autonomous Systems.',
    mermaidCode: `flowchart LR
  subgraph AS1["AS 55836 (Local ISP — Internal OSPF)"]
    R1["Access Router"] --- R2["Core Router"]
    R2 --- BR1["Border Router A"]
  end
  BR1 <-->|"eBGP (TCP 179 · Prefix + AS_PATH)"| BR2["Border Router B"]
  subgraph AS2["AS 15169 (Cloud / Web — Internal OSPF)"]
    BR2 --- C1["Edge Router"]
    C1 --- SRV["Origin Service"]
  end`,
    keyTakeaways: [
      'Routers always apply Longest Prefix Match (most specific `/N` mask wins), falling back to `0.0.0.0/0`.',
      'OSPF runs inside an Autonomous System using Dijkstra shortest-path cost; BGP runs between Autonomous Systems using policy and AS_PATH.',
      'RPKI cryptographic origin validation defends the internet against accidental or malicious BGP route hijacks.',
    ],
  },
  {
    id: 'net-06-tcp-udp-quic',
    number: 6,
    title: 'Transport Layer: TCP Handshake, Congestion Control, UDP & QUIC',
    shortTitle: '6. TCP, UDP & QUIC',
    layerScope: 'Layer 4 Reliability & Multiplexing',
    summary:
      'Layer 4 uses 16-bit Port Numbers (0–65535) to multiplex sockets on one IP. Understand how TCP provides a reliable ordered byte stream while the connection works via sliding windows and congestion control, why UDP powers real-time streaming/gaming, and how QUIC merges the best of both.',
    topics: [
      {
        id: 'tcp-mechanics',
        title: 'TCP Reliability: 3-Way Handshake, Flow & Congestion Control',
        kicker: 'Connection-oriented · Ordered byte stream',
        summary:
          'TCP opens with SYN → SYN-ACK → ACK, numbers every byte, retransmits lost segments, paces senders via Receiver Window (`rwnd` flow control), and avoids network meltdown via Congestion Window (`cwnd` Slow Start → CUBIC / BBR).',
        details: [
          'Well-known ports: 22 (SSH), 53 (DNS), 80 (HTTP), 443 (HTTPS), 5432 (PostgreSQL), 6379 (Redis).',
          '4-Way Graceful Teardown: FIN → ACK → FIN → ACK (entering TIME_WAIT to drain stray delayed packets).',
          'Google BBR measures bottleneck bandwidth and minimum RTT rather than waiting for packet loss like legacy CUBIC.',
        ],
        exampleLine: 'SYN (seq=100) → SYN-ACK (seq=300, ack=101) → ACK (ack=301)',
      },
      {
        id: 'udp-datagrams',
        title: 'UDP (User Datagram Protocol)',
        kicker: 'Connectionless · 8-Byte Header · Zero Retransmission Delay',
        summary:
          'UDP sends fire-and-forget datagrams with no handshake, no ordering guarantee, and no retransmission—ideal when stale retransmitted packets are worse than a brief drop.',
        details: [
          'Powers DNS queries, VoIP/WebRTC video calls, multiplayer game state ticks, WireGuard VPN tunnels, and live stock multicast feeds.',
          'Applications running over UDP can implement custom reliability if needed (which is exactly how QUIC works).',
        ],
        exampleLine: '8-byte UDP header (Src Port, Dst Port, Length, Checksum) → 0-RTT send',
      },
      {
        id: 'quic-http3',
        title: 'QUIC & HTTP/3 (Modern Encrypted Transport over UDP)',
        kicker: '1-RTT / 0-RTT Setup · Independent streams · Connection Migration',
        summary:
          'HTTP/3 commonly uses QUIC over UDP port 443. TLS 1.3 secures the connection. A gap in one stream need not block other streams, but one lost packet may carry several streams and congestion can affect all of them.',
        details: [
          'TCP+TLS 1.3 takes 2 RTTs on fresh connect; QUIC can complete the handshake in 1 RTT. Some resumed connections allow early data, which may be rejected or replayed.',
          'Eliminates TCP-level Head-of-Line (HoL) blocking that plagued HTTP/2 on lossy mobile links.',
        ],
        exampleLine: 'Wi-Fi → 5G can preserve a QUIC connection if migration is allowed and the new path validates.',
      },
    ],
    mermaidTitle: 'TCP 3-Way Handshake vs. QUIC 1-RTT Transport + TLS 1.3',
    mermaidSubtitle:
      'TCP requires separate transport and TLS round trips, whereas QUIC fuses transport and TLS 1.3 over UDP with independent multiplexed streams.',
    mermaidCode: `sequenceDiagram
  participant C as Client
  participant S as Server
  Note over C,S: Classic TCP + TLS 1.3 (2 RTT before HTTP data)
  C->>S: TCP SYN (seq=x)
  S->>C: TCP SYN-ACK (seq=y, ack=x+1)
  C->>S: TCP ACK + TLS ClientHello
  S->>C: TLS ServerHello + Cert + Finished
  C->>S: Encrypted HTTP GET /api
  Note over C,S: Modern QUIC / HTTP/3 over UDP (1 RTT)
  C->>S: QUIC Initial + TLS 1.3 ClientHello
  S->>C: QUIC Handshake + Cert + Finished
  C->>S: Encrypted Multiplexed HTTP/3 Streams`,
    keyTakeaways: [
      'TCP provides a reliable ordered byte stream while the connection works via sequence numbers, ACKs, flow control (`rwnd`), and congestion control (`cwnd`).',
      'UDP removes handshake and retransmission overhead for DNS, WebRTC video, gaming, WireGuard, and financial multicast.',
      'QUIC (HTTP/3) runs encrypted multiplexed streams over UDP to reduce cross-stream blocking. Migration can fail. With either protocol, verify application success separately because a connection may break.',
    ],
  },
  {
    id: 'net-07-vpn-tunneling-ztna',
    number: 7,
    title: 'VPNs & Tunneling Deep Dive (WireGuard, IPsec, OpenVPN & ZTNA)',
    shortTitle: '7. VPN & Tunneling',
    layerScope: 'Encrypted Overlays & Private Access',
    summary:
      'A VPN (Virtual Private Network) extends a private network securely across an untrusted public WAN (like airport Wi-Fi or the Internet) by encrypting every original IP packet and encapsulating it inside an outer tunnel packet.',
    topics: [
      {
        id: 'how-vpn-tunnel-works',
        title: 'How a VPN Tunnel Encrypts & Encapsulates Packets',
        kicker: 'Inner Private Packet Wrapped Inside Outer Encrypted UDP/ESP',
        summary:
          'Your OS creates a virtual network interface (`wg0` or `tun0`). Packets routed into `tun0` are encrypted with ChaCha20-Poly1305 or AES-256-GCM, wrapped in a brand-new outer IP/UDP header addressed to the VPN gateway, decrypted at the gateway, and forwarded onward.',
        details: [
          'Your ISP and Wi-Fi operator see ONLY encrypted ciphertext going to the VPN Gateway IP—never the target websites, internal corporate IPs, or DNS queries inside the tunnel.',
          'A Kill Switch firewall rule blocks all non-tunnel egress if the VPN drops unexpectedly, preventing accidental plaintext IP/DNS leaks.',
          'DNS Leak Protection forces DNS queries through the tunnel’s private resolver rather than the local ISP resolver.',
        ],
        exampleLine: '[Outer IP: You→VPN_GW | Outer UDP:51820 | Encrypted(Inner IP + TCP + Data)]',
      },
      {
        id: 'vpn-topologies',
        title: 'Remote-Access vs. Site-to-Site · Full Tunnel vs. Split Tunnel',
        kicker: 'Choosing the Right VPN Architecture',
        summary:
          'Remote-Access VPNs connect individual laptops/phones to an office or privacy gateway, whereas Site-to-Site VPNs connect entire branch office LANs or AWS/GCP VPCs together continuously via gateway routers.',
        details: [
          'Full-Tunnel VPN: Sends 100% of device traffic (`0.0.0.0/0`) through the VPN—maximum privacy on public Wi-Fi, higher latency/bandwidth load on HQ gateway.',
          'Split-Tunnel VPN: Routes only corporate subnets (e.g., `10.20.0.0/16`) through the VPN while Zoom/YouTube go directly via local ISP—faster UX and lower gateway cost.',
        ],
        exampleLine: 'Split Tunnel: 10.20.0.0/16 → wg0 (Corp VPC) | 0.0.0.0/0 → eth0 (Direct ISP)',
      },
      {
        id: 'vpn-protocols-ztna',
        title: 'WireGuard vs. IPsec (IKEv2) vs. OpenVPN vs. Zero-Trust (ZTNA)',
        kicker: 'Modern Cryptography & Per-App Identity Access',
        summary:
          'WireGuard revolutionized VPNs with ~4,000 lines of auditable kernel code and modern Noise/ChaCha20 crypto, replacing heavy legacy OpenVPN/IPsec stacks—while enterprises increasingly layer Zero-Trust Network Access (Tailscale, Cloudflare Access, BeyondCorp) on top.',
        details: [
          'WireGuard: UDP-only, stateless roaming, multi-gigabit speed, tiny attack surface, Curve25519 + ChaCha20-Poly1305.',
          'IPsec (IKEv2 + ESP): Industry standard for hardware router Site-to-Site tunnels (AWS Site-to-Site VPN, Cisco/Palo Alto).',
          'OpenVPN: Runs over UDP or TCP port 443 (great for traversing restrictive corporate firewalls that block non-443 UDP).',
          'ZTNA / Mesh VPN (Tailscale/Headscale): Authenticates user + device identity per service instead of granting blanket access to the whole internal LAN.',
        ],
        exampleLine: 'WireGuard (~4K LOC, UDP) vs. IPsec (Site-to-Site HW) vs. ZTNA (Per-App Identity)',
      },
    ],
    mermaidTitle: 'VPN Encrypted Tunneling: Public Wi-Fi → ISP → VPN Gateway → Private VPC / Internet',
    mermaidSubtitle:
      'Original IP packets are encrypted inside an outer tunnel header so untrusted Wi-Fi and ISP hops cannot inspect destinations or payloads.',
    mermaidCode: `flowchart LR
  DEV["Laptop (Virtual NIC: wg0 / tun0)"] -->|"Encrypted Outer Packet (UDP 51820)"| WIFI["Untrusted Public Wi-Fi & ISP"]
  WIFI -->|"Sees Only Ciphertext -> VPN GW IP"| GW["VPN Gateway / AWS-GCP VPN"]
  GW -->|"Decrypt & Unwrap Inner Packet"| CORP["Private Corporate LAN / Cloud VPC (10.20.0.0/16)"]
  GW -->|"Or NAT to Internet (Full Tunnel)"| WEB["Public Web (Sees VPN Gateway IP)"]`,
    keyTakeaways: [
      'VPNs encapsulate encrypted inner packets inside outer IP/UDP/ESP packets using a virtual NIC (`wg0`/`tun0`).',
      'Use Split-Tunnel to route corporate subnets privately without overloading HQ bandwidth; use Full-Tunnel + Kill Switch on untrusted public Wi-Fi.',
      'Prefer WireGuard for speed and simplicity, IPsec IKEv2 for router-to-cloud Site-to-Site links, and ZTNA for least-privilege zero-trust access.',
    ],
  },
  {
    id: 'net-08-protocols-firewalls',
    number: 8,
    title: 'Application Protocols, DNS Security, Firewalls & DDoS Defense',
    shortTitle: '8. Protocols & Security',
    layerScope: 'Layer 7 & Perimeter Defense',
    summary:
      'Complete the stack with core Layer-7 protocols (DNS records, DoH/DoT, HTTP/1.1–3, WebSockets, gRPC, SSH), layered firewall architectures (Stateless ACLs, Stateful Firewalls, NGFW/WAF), mTLS service meshes, and volumetric/L7 DDoS defenses.',
    topics: [
      {
        id: 'dns-records-security',
        title: 'DNS Record Types & Encrypted DNS (DoH / DoT / DNSSEC)',
        kicker: 'A · AAAA · CNAME · MX · TXT · SRV',
        summary:
          'DNS carries far more than IPv4 addresses—it orchestrates IPv6, domain aliasing, email routing, SPF/DKIM anti-spoofing, and TLS domain verification.',
        details: [
          'A (IPv4), AAAA (IPv6), CNAME (canonical alias), MX (mail exchange), NS (authoritative nameservers), TXT (SPF/DKIM/DMARC/verification).',
          'DNSSEC cryptographically signs DNS responses to stop cache poisoning; DoH (DNS over HTTPS) and DoT (DNS over TLS) encrypt lookups from ISP snooping.',
        ],
        exampleLine: 'A → 142.250.190.46 | AAAA → 2404:6800::200e | TXT → v=spf1 include:_spf...',
      },
      {
        id: 'firewalls-waf-ids',
        title: 'Stateless ACLs vs. Stateful Firewalls vs. WAF vs. IDS/IPS',
        kicker: 'Defense in Depth From L3 Packets to L7 Payloads',
        summary:
          'Modern networks combine fast stateless packet filters at subnet boundaries, stateful connection trackers (AWS Security Groups / nftables), and Layer-7 Web Application Firewalls (WAF) inspecting decrypted HTTP.',
        details: [
          'Stateless Firewall (NACL): Checks every inbound AND outbound packet independently against IP/port rules.',
          'Stateful Firewall (Security Group / nftables): Tracks TCP connection state so return traffic for allowed outbound flows is permitted automatically.',
          'WAF & IPS: Inspect HTTP payloads for SQL injection, XSS, path traversal, credential stuffing, and zero-day signatures.',
          'mTLS (Mutual TLS): Both client AND server present X.509 certificates—standard inside Kubernetes service meshes and bank/NPCI APIs.',
        ],
        exampleLine: 'Anycast DDoS Scrubbing → WAF (L7) → Stateful SG (L4) → mTLS Pod',
      },
      {
        id: 'ddos-mitigation',
        title: 'DDoS Attack Vectors & Cloud Mitigation',
        kicker: 'Volumetric (L3/4) · Protocol (SYN Flood) · Application (L7 HTTP)',
        summary:
          'DDoS attacks exhaust either link bandwidth (UDP/DNS amplification), server TCP state tables (SYN floods), or application CPU/DB pools (L7 HTTP floods).',
        details: [
          'Anycast edge scrubbing spreads terabits/sec of volumetric traffic across hundreds of global PoPs.',
          'SYN Cookies let kernels validate TCP handshakes statelessly without exhausting half-open connection queues.',
          'Edge rate limiting, JS/Turnstile bot challenges, and ML anomaly detection stop L7 application floods before origin servers feel load.',
        ],
        exampleLine: 'SYN Cookie (L4) + Anycast Scrubbing (L3) + Adaptive Rate Limit (L7)',
      },
    ],
    mermaidTitle: 'Zero-Trust Defense-in-Depth Network Security Perimeter',
    mermaidSubtitle:
      'Traffic is scrubbed for volumetric DDoS at Anycast edges, inspected by L7 WAF, filtered by stateful firewalls, and authenticated via mTLS.',
    mermaidCode: `flowchart LR
  INET["Internet Traffic"] --> SCRUB["Anycast DDoS Scrubbing & SYN Cookies"]
  SCRUB --> WAF["Layer-7 WAF & ML Bot Control"]
  WAF --> NACL["Stateless Subnet ACL (L3/L4)"]
  NACL --> SG["Stateful Security Group / Firewall"]
  SG --> MTLS["Service Mesh (mTLS Identity Verification)"]
  MTLS --> APP["Protected Backend & Private DB"]`,
    keyTakeaways: [
      'Use DoH/DoT to encrypt DNS privacy and DNSSEC to prevent forged DNS responses.',
      'Layer Stateless ACLs (subnet boundary), Stateful Firewalls (connection-aware), L7 WAF (HTTP exploits), and mTLS (service identity).',
      'Defend DDoS at every layer: Anycast scrubbing for bandwidth floods, SYN cookies for TCP state exhaustion, and adaptive WAF limits for L7 floods.',
    ],
  },
];

export const OSI_7_ENCAPSULATION_LAYERS: EncapsulationLayer[] = [
  {
    osiNumber: 7,
    osiName: 'Application',
    tcpIpName: 'Application',
    pdu: 'Data',
    headerAdded: 'HTTP / DNS / gRPC / SSH Payload',
    keyProtocols: 'HTTPS, DNS, DHCP, SSH, SMTP, WebSockets',
    hardwareDevice: 'Browser, API Server, L7 WAF / Proxy',
    plainVisibleToIsp: 'Encrypted by HTTPS (but SNI hostname / DNS may leak unless DoH + ECH)',
    vpnVisibleToIsp: 'Completely Hidden (Double-encrypted inside VPN tunnel)',
  },
  {
    osiNumber: 6,
    osiName: 'Presentation',
    tcpIpName: 'Application',
    pdu: 'Data',
    headerAdded: 'TLS 1.3 Encryption, Brotli/Gzip, JSON/Protobuf',
    keyProtocols: 'TLS/SSL, UTF-8, JPEG/AVIF, Protobuf',
    hardwareDevice: 'TLS Termination Proxy / Browser',
    plainVisibleToIsp: 'TLS handshake metadata & SNI visible on plain network',
    vpnVisibleToIsp: 'Completely Hidden inside outer VPN ciphertext',
  },
  {
    osiNumber: 5,
    osiName: 'Session',
    tcpIpName: 'Application',
    pdu: 'Data',
    headerAdded: 'Session Tokens, Keep-Alive, RPC Streams',
    keyProtocols: 'TLS Session Resumption, gRPC/HTTP2 Streams',
    hardwareDevice: 'API Gateway / Session Store',
    plainVisibleToIsp: 'Hidden inside TLS payload',
    vpnVisibleToIsp: 'Completely Hidden inside outer VPN ciphertext',
  },
  {
    osiNumber: 4,
    osiName: 'Transport',
    tcpIpName: 'Transport',
    pdu: 'Segment (TCP) / Datagram (UDP)',
    headerAdded: 'Src Port, Dst Port (443), Seq/Ack, Checksum',
    keyProtocols: 'TCP, UDP, QUIC',
    hardwareDevice: 'L4 Load Balancer, Stateful Firewall',
    plainVisibleToIsp: 'Visible: Destination port (e.g., TCP 443, UDP 53) & packet timing',
    vpnVisibleToIsp: 'Only Outer VPN Port visible (e.g., UDP 51820 WireGuard); inner ports hidden',
  },
  {
    osiNumber: 3,
    osiName: 'Network',
    tcpIpName: 'Internet',
    pdu: 'Packet',
    headerAdded: 'Src IP, Dst IP, TTL, Protocol ID',
    keyProtocols: 'IPv4, IPv6, ICMP, OSPF, BGP, IPsec',
    hardwareDevice: 'Routers, L3 Switches, NAT Gateways',
    plainVisibleToIsp: 'Visible: Exact Destination Server IP (ISP knows every site/IP you visit)',
    vpnVisibleToIsp: 'Only VPN Gateway IP visible — true destination IPs stay hidden inside tunnel',
  },
  {
    osiNumber: 2,
    osiName: 'Data Link',
    tcpIpName: 'Network Access',
    pdu: 'Frame',
    headerAdded: 'Src MAC, Dst MAC, 802.1Q VLAN Tag, FCS CRC',
    keyProtocols: 'Ethernet (802.3), Wi-Fi (802.11), ARP, PPPoE',
    hardwareDevice: 'L2 Switches, Wireless Access Points, NICs',
    plainVisibleToIsp: 'Local hop MAC rewritten at every router',
    vpnVisibleToIsp: 'Local hop MAC rewritten at every router (carries outer VPN packet)',
  },
  {
    osiNumber: 1,
    osiName: 'Physical',
    tcpIpName: 'Network Access',
    pdu: 'Bits (0s & 1s)',
    headerAdded: 'Voltage pulses, Laser light, RF modulation',
    keyProtocols: '10GBASE-T Copper, Fiber Optics, 5G NR, Wi-Fi RF',
    hardwareDevice: 'Subsea Fiber, RJ45 Cables, Transceivers, Repeaters',
    plainVisibleToIsp: 'Raw physical signal carrying un-tunneled packets',
    vpnVisibleToIsp: 'Raw physical signal carrying encrypted VPN tunnel frames',
  },
];

export const NETWORK_COMPARISON_MATRICES: NetworkComparisonMatrix[] = [
  {
    id: 'mat-network-types',
    title: 'PAN vs. LAN vs. MAN vs. WAN vs. VPN',
    subtitle: 'Scope, latency, ownership, and real-world engineering examples across every network scale.',
    headers: ['Type', 'Geographic Scope', 'Typical Speed & Latency', 'Key Hardware / Tech', 'Real-World Example'],
    rows: [
      ['PAN', '1–10 meters (personal)', '2 Mbps – 40 Gbps · <1 ms', 'Bluetooth, USB-C, NFC, UWB', 'Laptop ↔ AirPods, smartwatch, phone hotspot'],
      ['LAN / WLAN', 'Single home, floor, or campus (<1 km)', '1 – 100 Gbps · <1 ms', 'Ethernet Switches, Wi-Fi 6E/7 APs, VLANs', 'Office Ethernet, home Wi-Fi, data center rack'],
      ['MAN', 'Entire city / metro (5–50 km)', '10 – 400 Gbps · 1–5 ms', 'Metro optical fiber rings, Carrier Ethernet', 'City hospital network, Bengaluru metro fiber'],
      ['WAN', 'Countries & continents (global)', '100 Mbps – Multi-Tbps · 10–250 ms', 'BGP Routers, Subsea Cables, MPLS, SD-WAN', 'Public Internet, AWS/GCP global backbone'],
      ['VPN', 'Logical encrypted overlay over WAN', 'Depends on host link + CPU crypto', 'WireGuard, IPsec IKEv2, OpenVPN, ZTNA', 'Remote engineer accessing private AWS VPC'],
    ],
  },
  {
    id: 'mat-vpn-protocols',
    title: 'VPN Protocol Showdown: WireGuard vs. IPsec vs. OpenVPN vs. ZTNA',
    subtitle: 'Compare speed, cryptography, firewall traversal, and enterprise deployment fit.',
    headers: ['Protocol / Model', 'Transport & Port', 'Cryptography', 'Strengths', 'Best Use Case'],
    rows: [
      ['WireGuard', 'UDP (default 51820)', 'Noise, Curve25519, ChaCha20-Poly1305', 'Ultra-fast kernel module, ~4K LOC, instant Wi-Fi/5G roaming', 'Modern remote access, cloud mesh, mobile VPN'],
      ['IPsec (IKEv2 + ESP)', 'UDP 500/4500 + ESP', 'AES-256-GCM, ECDH, SHA-256', 'Hardware-accelerated on enterprise routers & cloud gateways', 'Office-to-AWS/GCP Site-to-Site VPN tunnels'],
      ['OpenVPN', 'UDP 1194 or TCP 443', 'TLS 1.3 + AES-256-GCM', 'Can disguise over TCP/443 to bypass strict hotel/corp firewalls', 'Restrictive networks blocking non-443 UDP'],
      ['ZTNA / Mesh (Tailscale)', 'WireGuard + Identity Control Plane', 'SSO/OIDC + per-device WireGuard keys', 'Per-app least-privilege authorization, automatic NAT traversal', 'Modern zero-trust workforce & DevOps access'],
    ],
  },
  {
    id: 'mat-tcp-udp-quic',
    title: 'Transport Layer: TCP vs. UDP vs. QUIC (HTTP/3)',
    subtitle: 'Reliability, handshake overhead, Head-of-Line blocking, and roaming behavior.',
    headers: ['Feature', 'TCP', 'UDP', 'QUIC (over UDP)'],
    rows: [
      ['Connection Setup', '3-Way Handshake (1 RTT + 1–2 RTT TLS)', 'None (0 RTT connectionless)', '1 RTT combined Transport + TLS 1.3 (0 RTT resume)'],
      ['Reliability & Order', 'Guaranteed ordered lossless delivery', 'Best-effort; drops & reordering possible', 'Reliable per stream; independent stream recovery'],
      ['Head-of-Line Blocking', 'Yes — one lost packet stalls all HTTP/2 streams', 'None', 'Eliminated across multiplexed streams'],
      ['Network Roaming', 'Drops connection when IP changes (Wi-Fi → 5G)', 'Stateless', 'Survives IP change via Connection ID'],
      ['Ideal Workloads', 'Web APIs, DBs, SSH, File Transfer, Banking', 'DNS, VoIP, WebRTC, Live Gaming, WireGuard', 'Modern mobile web (HTTP/3), video streaming'],
    ],
  },
  {
    id: 'mat-http-evolution',
    title: 'HTTP/1.1 vs. HTTP/2 vs. HTTP/3',
    subtitle: 'How web transport evolved to slash latency and eliminate connection bottlenecks.',
    headers: ['Protocol', 'Underlying Transport', 'Multiplexing', 'Header Compression', 'Key Breakthrough'],
    rows: [
      ['HTTP/1.1', 'TCP (Text)', 'No (1 active request/conn; 6 parallel conns)', 'None (plaintext headers)', 'Persistent Keep-Alive connections'],
      ['HTTP/2', 'TCP (Binary)', 'Yes (multiple streams over 1 TCP socket)', 'HPACK compression', 'Binary framing + single connection multiplexing'],
      ['HTTP/3', 'QUIC / UDP (Encrypted)', 'Yes (zero TCP HoL blocking)', 'QPACK compression', 'Fast mobile handshakes + seamless Wi-Fi/5G roaming'],
    ],
  },
];

export const NETWORK_CLI_PLAYBOOKS: NetworkCliPlaybook[] = [
  {
    id: 'cli-diagnostics',
    title: '1. Essential LAN, Routing, ARP & Socket Diagnostics (Linux / macOS)',
    category: 'Diagnostics & Troubleshooting',
    language: 'bash',
    summary:
      'Inspect local NICs, IP/CIDR subnets, default gateways, ARP MAC tables, listening ports, and live hop-by-hop packet loss.',
    code: `# Show all network interfaces, MAC addresses, IPv4/IPv6 & CIDR masks
ip -brief addr show

# Inspect kernel routing table (Longest Prefix Match + default 0.0.0.0/0 gateway)
ip route show

# View local LAN ARP neighbor cache (IP -> 48-bit MAC mappings)
ip neigh show   # or: arp -a

# List all listening TCP/UDP sockets and owning processes
ss -tulpn

# Live continuous traceroute showing per-hop RTT & packet loss across ISP/WAN
mtr -rwzbc 20 1.1.1.1

# Capture TCP SYN/FIN handshakes on port 443 in real time
sudo tcpdump -n -i any 'tcp port 443 and (tcp[tcpflags] & (tcp-syn|tcp-fin) != 0)'`,
  },
  {
    id: 'cli-wireguard',
    title: '2. Production WireGuard VPN Configuration (Split vs. Full Tunnel)',
    category: 'VPN & Encrypted Tunneling',
    language: 'ini',
    summary:
      'Minimal, audited WireGuard client configuration demonstrating private key authentication, virtual NIC addressing, and Split vs. Full tunnel AllowedIPs.',
    code: `# /etc/wireguard/wg0.conf (Client Peer)
[Interface]
PrivateKey = <CLIENT_CURVE25519_PRIVATE_KEY>
Address = 10.66.0.2/32
DNS = 10.66.0.1                  # Prevents ISP DNS leaks inside tunnel

[Peer]
PublicKey = <VPN_GATEWAY_PUBLIC_KEY>
Endpoint = vpn.example.com:51820 # Outer encrypted UDP endpoint

# Split Tunnel: route ONLY private corporate VPC subnets through VPN
AllowedIPs = 10.20.0.0/16, 10.66.0.0/24

# Full Tunnel (Public Wi-Fi Privacy): uncomment line below instead
# AllowedIPs = 0.0.0.0/0, ::/0

PersistentKeepalive = 25         # Keeps NAT/PAT mapping alive behind home routers`,
  },
  {
    id: 'cli-firewall-nft',
    title: '3. Zero-Trust Stateful Firewall Rules (nftables Default-Deny)',
    category: 'Perimeter & Host Security',
    language: 'bash',
    summary:
      'Default-deny stateful firewall allowing established return packets, SSH only from the WireGuard VPN subnet, and HTTPS at the public edge.',
    code: `table inet filter {
  chain input {
    type filter hook input priority 0; policy drop;

    # 1. Allow loopback & stateful return traffic for outbound connections
    iif "lo" accept
    ct state established,related accept
    ct state invalid drop

    # 2. Allow WireGuard VPN handshake & HTTPS public traffic
    udp dport 51820 accept
    tcp dport 443 accept

    # 3. Zero-Trust: Allow SSH (22) & PostgreSQL (5432) ONLY over encrypted wg0 VPN
    iif "wg0" ip saddr 10.66.0.0/24 tcp dport { 22, 5432 } accept
  }

  chain output {
    type filter hook output priority 0; policy accept;
  }
}`,
  },
  {
    id: 'cli-dns-bgp',
    title: '4. DNS Security (DoH / DNSSEC), ASN & BGP Ownership Lookup',
    category: 'DNS & Global BGP',
    language: 'bash',
    summary:
      'Query authoritative DNS records, check DNSSEC signatures, and discover which Autonomous System (ASN) owns any public IP address.',
    code: `# Inspect A, AAAA, MX, TXT (SPF/DMARC) records directly
dig +short A google.com
dig +short AAAA google.com
dig +short TXT google.com

# Verify DNSSEC cryptographic chain of trust
dig +dnssec cloudflare.com

# Query encrypted DNS-over-HTTPS (DoH) directly via curl
curl -s -H 'accept: application/dns-json' \\
  'https://cloudflare-dns.com/dns-query?name=google.com&type=A'

# Look up the BGP Autonomous System (ASN) & prefix owning an IP
whois -h whois.cymru.com " -v 142.250.190.46"`,
  },
];

export const SUBNET_PRESETS: { label: string; ip: string; cidr: number; note: string }[] = [
  { label: 'Home LAN (/24)', ip: '192.168.1.42', cidr: 24, note: 'Classic RFC 1918 home router subnet (254 hosts)' },
  { label: 'Cloud VPC (/16)', ip: '10.20.0.1', cidr: 16, note: 'AWS/GCP private VPC address space (65,534 hosts)' },
  { label: 'Office VLAN (/26)', ip: '172.16.40.75', cidr: 26, note: 'Segmented department VLAN (62 hosts)' },
  { label: 'Private DB Subnet (/28)', ip: '10.20.21.5', cidr: 28, note: 'Tightly scoped database subnet (14 hosts)' },
  { label: 'CGNAT ISP Pool (/10)', ip: '100.64.12.9', cidr: 10, note: 'RFC 6598 Carrier-Grade NAT mobile ISP space' },
];
