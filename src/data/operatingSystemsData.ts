import type { ConceptQuizQuestion } from '../components/ui';

export interface OsDefinitionLens {
  id: string;
  title: string;
  perspective: string;
  summary: string;
  desiAnalogy: string;
  examples: string[];
}

export interface OsTypeProfile {
  id: 'uni' | 'multi-prog' | 'multi-task';
  name: string;
  era: string;
  cpuUtilization: string;
  responseTime: string;
  hardwareReqs: string[];
  mechanism: string;
  desiAnalogy: string;
  tradeoff: string;
}

export interface ModeShiftStep {
  step: number;
  label: string;
  mode: 'user' | 'trap' | 'kernel';
  actor: string;
  detail: string;
}

export interface ProcessStateInfo {
  id: 'new' | 'ready' | 'running' | 'waiting' | 'ready-suspended' | 'blocked-suspended' | 'terminated';
  label: string;
  memoryLocation: 'Secondary Storage' | 'Main Memory (RAM)';
  description: string;
  desiAnalogy: string;
  transitions: { to: string; trigger: string; scheduler: string }[];
}

export interface MemoryProblemItem {
  id: string;
  title: string;
  topic: 'Paging' | 'EMAT & TLB' | 'Segmentation' | 'Contiguous Allocation' | 'Multi-Level Paging';
  prompt: string;
  given: string[];
  answerOptions: { id: string; label: string }[];
  correctId: string;
  solutionSteps: string[];
}

export const OS_DEFINITION_LENSES: OsDefinitionLens[] = [
  {
    id: 'resource-manager',
    title: 'Resource Manager (Bottom-Up)',
    perspective: 'Hardware Arbitration',
    summary:
      'Allocates CPU cycles, main memory frames, I/O controllers, and disk blocks fairly and safely across competing processes.',
    desiAnalogy:
      'Like a Society RWA Secretary fairly rationing shared borewell water, parking bays, and generator backup across 400 flats so no single flat starves the others.',
    examples: ['CPU Scheduler time-slicing', 'Virtual memory frame allocation', 'Deadlock avoidance & I/O buffering'],
  },
  {
    id: 'extended-machine',
    title: 'Extended Machine / Virtualizer (Top-Down)',
    perspective: 'Application Abstraction',
    summary:
      'Hides raw register programming, disk cylinder geometry, and DMA interrupts behind clean POSIX/Win32 abstractions like files, sockets, and threads.',
    desiAnalogy:
      'Like a UPI app hiding NEFT/IMPS banking switches and HSM encryption behind one "Pay ₹50" button — apps call read()/write() without wiring NVMe hardware commands.',
    examples: ['open() / read() instead of NVMe commands', 'Virtual address spaces per process', 'Portable socket APIs'],
  },
  {
    id: 'control-program',
    title: 'Control Program & Guardian',
    perspective: 'Protection & Isolation',
    summary:
      'Enforces privilege rings so faulty or malicious user programs cannot overwrite kernel tables, hijack hardware, or corrupt sibling processes.',
    desiAnalogy:
      'Like a Bank Vault Guard ensuring customers only open their own locker (User Mode Ring 3) while vault master keys stay strictly with the Branch Manager (Kernel Mode Ring 0).',
    examples: ['Dual-mode CPU bit (User vs Kernel)', 'MMU page protection bits (R/W/X)', 'Timer interrupts preventing infinite-loop monopoly'],
  },
];

export const VON_NEUMANN_STAGES = [
  {
    id: 'fetch',
    title: '1. Fetch',
    component: 'Main Memory -> IR',
    detail: 'CPU places the Program Counter (PC) address on the Address Bus; Main Memory returns the instruction word into the Instruction Register (IR).',
    registers: 'MAR <- PC, MDR <- Mem[MAR], IR <- MDR, PC <- PC + 4 (for fixed 32-bit instructions; varies on variable-length ISAs like x86)',
  },
  {
    id: 'decode',
    title: '2. Decode',
    component: 'Control Unit (CU)',
    detail: 'Control Unit decodes the opcode in IR, identifies source/destination registers, and checks privilege mode for privileged instructions.',
    registers: 'Opcode decoded, operand addresses prepared',
  },
  {
    id: 'execute',
    title: '3. Execute',
    component: 'ALU / Load-Store',
    detail: 'ALU performs arithmetic/logical computation or computes effective memory address; branch instructions may update PC.',
    registers: 'ALU_Out <- Reg[rs] op Reg[rt]',
  },
  {
    id: 'writeback',
    title: '4. Memory & Writeback',
    component: 'RAM <-> Registers',
    detail: 'Results are committed to CPU registers or written back to Main Memory. Because instructions and data share one bus, memory bandwidth is the Von Neumann bottleneck.',
    registers: 'Reg[rd] <- ALU_Out (or Mem[addr] <- Reg[rt])',
  },
] as const;

export const OS_TYPE_PROFILES: OsTypeProfile[] = [
  {
    id: 'uni',
    name: 'Uni-programming OS',
    era: 'Single-job batch systems',
    cpuUtilization: 'Low (15% - 30%)',
    responseTime: 'High (wait until prior job finishes)',
    hardwareReqs: ['Basic CPU + Main Memory', 'Simple sequential I/O controller', 'No memory protection hardware required'],
    mechanism: 'Only one program resides in main memory at a time. Whenever it waits for slow disk or printer I/O, the CPU sits completely idle.',
    desiAnalogy: 'A single-flame chaiwala who puts one vessel on the stove and stares blankly at it until milk boils, refusing to cut ginger or wash cups for the next customer.',
    tradeoff: 'Zero context-switch overhead, but severe CPU under-utilization during I/O bursts.',
  },
  {
    id: 'multi-prog',
    name: 'Multiprogramming OS',
    era: 'Throughput-oriented batch/server',
    cpuUtilization: 'High (75% - 95%)',
    responseTime: 'Moderate (non-preemptive switch on I/O)',
    hardwareReqs: ['Large Main Memory for multiple resident jobs', 'DMA & Interrupt-driven I/O', 'Memory protection (Base/Limit or MMU)'],
    mechanism: 'Keeps several jobs in RAM simultaneously. When the running job blocks for I/O, the OS switches the CPU to another ready job.',
    desiAnalogy: 'A smart Darshini cook keeping 4 pans ready — while sambar simmers (I/O wait), he immediately flips dosas on another pan so the stove never sits idle.',
    tradeoff: 'Maximizes throughput and CPU utilization, but a CPU-bound job can starve interactive users.',
  },
  {
    id: 'multi-task',
    name: 'Multitasking (Time-Sharing) OS',
    era: 'Modern interactive & cloud OS',
    cpuUtilization: 'High (70% - 90%)',
    responseTime: 'Low (< 50ms interactive feel)',
    hardwareReqs: ['Hardware Programmable Timer Interrupt', 'Virtual Memory (MMU + Page Tables)', 'Dual-mode CPU (User/Kernel Rings)'],
    mechanism: 'Extends multiprogramming with preemptive time slices (quanta). A timer interrupt forces context switches rapidly so every user/app perceives simultaneous execution.',
    desiAnalogy: 'A fast chaat counter rotating across 5 customers every few seconds (timer quantum) — even before one big parcel finishes, everyone gets their first plate moving immediately.',
    tradeoff: 'Best responsiveness and fairness, at the cost of context-switching overhead and cache warm-up.',
  },
];

export const MODE_SHIFT_STEPS: ModeShiftStep[] = [
  {
    step: 1,
    label: 'Application calls Library API',
    mode: 'user',
    actor: 'User Process (Ring 3)',
    detail: 'App calls high-level wrapper like read(fd, buf, 4096) in libc. CPU mode bit = 1 (User Mode).',
  },
  {
    step: 2,
    label: 'System Call Trap Instruction',
    mode: 'trap',
    actor: 'CPU Hardware (syscall / int 0x80)',
    detail: 'Wrapper loads syscall number into register (e.g., RAX=0) and executes syscall. Hardware saves user PC/PSW and flips mode bit to 0 (Kernel Mode).',
  },
  {
    step: 3,
    label: 'Kernel Dispatch & Validation',
    mode: 'kernel',
    actor: 'OS Kernel (Ring 0)',
    detail: 'Kernel looks up sys_read in the System Call Table, validates file descriptor permissions and user buffer address bounds.',
  },
  {
    step: 4,
    label: 'Device Driver & Interrupt Handling',
    mode: 'kernel',
    actor: 'Disk Driver / DMA Controller',
    detail: 'Kernel issues DMA read (or reads page cache). If disk I/O is needed, process blocks; disk raises a hardware IRQ when data arrives in RAM.',
  },
  {
    step: 5,
    label: 'Return to User Mode',
    mode: 'user',
    actor: 'CPU Hardware (sysret / iret)',
    detail: 'Kernel copies bytes to user buffer, places byte count in return register, restores user registers, and flips mode bit back to 1.',
  },
];

export const PROCESS_STATES_7: ProcessStateInfo[] = [
  {
    id: 'new',
    label: 'New',
    memoryLocation: 'Secondary Storage',
    description: 'Program binary is being admitted; OS creates a Process Control Block (PCB) and allocates PID.',
    desiAnalogy: 'Customer just paid at the Darshini cash counter — the token slip (PCB + PID) is freshly printed, waiting to enter the kitchen rail.',
    transitions: [{ to: 'Ready', trigger: 'Admitted into RAM', scheduler: 'Long-Term Scheduler (Job)' }],
  },
  {
    id: 'ready',
    label: 'Ready',
    memoryLocation: 'Main Memory (RAM)',
    description: 'Process resides in RAM and has all required resources except the CPU; waiting in the Ready Queue.',
    desiAnalogy: 'KOT slip is clipped on the active kitchen rail with batter and veggies prepped — just waiting for the next free tawa (CPU core).',
    transitions: [
      { to: 'Running', trigger: 'Selected for CPU execution', scheduler: 'Short-Term Scheduler + Dispatcher' },
      { to: 'Ready-Suspended', trigger: 'Swapped out to free RAM frames', scheduler: 'Mid-Term Scheduler (Swapper)' },
    ],
  },
  {
    id: 'running',
    label: 'Running',
    memoryLocation: 'Main Memory (RAM)',
    description: 'Instructions are actively executing on a CPU core.',
    desiAnalogy: 'Your masala dosa is actively sizzling right on the hot tawa under the chef’s spatula.',
    transitions: [
      { to: 'Ready', trigger: 'Time quantum expired or higher-priority preemption', scheduler: 'Short-Term Scheduler' },
      { to: 'Waiting', trigger: 'Blocking I/O call or semaphore wait()', scheduler: 'Kernel System Call Handler' },
      { to: 'Terminated', trigger: 'exit() called or fatal signal', scheduler: 'Kernel Cleanup' },
    ],
  },
  {
    id: 'waiting',
    label: 'Waiting / Blocked',
    memoryLocation: 'Main Memory (RAM)',
    description: 'Paused in a Device or Event Queue waiting for disk I/O, network packet, or lock release.',
    desiAnalogy: 'Order paused at the side counter waiting for fresh coconut chutney from the grinder (slow disk/network I/O) before it can return to the tawa.',
    transitions: [
      { to: 'Ready', trigger: 'I/O completion interrupt or signal()', scheduler: 'Interrupt Service Routine' },
      { to: 'Blocked-Suspended', trigger: 'Swapped to disk under memory pressure', scheduler: 'Mid-Term Scheduler (Swapper)' },
    ],
  },
  {
    id: 'ready-suspended',
    label: 'Ready-Suspended',
    memoryLocation: 'Secondary Storage',
    description: 'Ready to execute but swapped out to disk swap space to reduce degree of multiprogramming.',
    desiAnalogy: 'Kitchen counter got packed during Sunday breakfast rush, so the manager parked this ready tray on the back shelf (swap disk) until counter space clears.',
    transitions: [{ to: 'Ready', trigger: 'Swapped back into RAM when frames free up', scheduler: 'Mid-Term Scheduler' }],
  },
  {
    id: 'blocked-suspended',
    label: 'Blocked-Suspended',
    memoryLocation: 'Secondary Storage',
    description: 'Both waiting on an event and swapped to secondary storage.',
    desiAnalogy: 'Order is still waiting on chutney AND parked on the back shelf to save precious front-counter RAM.',
    transitions: [
      { to: 'Ready-Suspended', trigger: 'Awaited I/O event completes while on disk', scheduler: 'Interrupt Handler' },
      { to: 'Waiting', trigger: 'Swapped back to RAM (rare unless high priority)', scheduler: 'Mid-Term Scheduler' },
    ],
  },
  {
    id: 'terminated',
    label: 'Terminated',
    memoryLocation: 'Main Memory (RAM)',
    description: 'Execution finished. Resources reclaimed; exit status held briefly in PCB until parent calls wait().',
    desiAnalogy: 'Dosa served to the customer — the KOT slip stays spiked on the billing pin briefly (Zombie) until the cashier logs the final bill (wait()).',
    transitions: [],
  },
];

export const PCB_ATTRIBUTES = [
  { field: 'Process ID (PID)', role: 'Unique integer identifier assigned by kernel upon fork()/create.' },
  { field: 'Process State', role: 'Current lifecycle state (Ready, Running, Waiting, Suspended).' },
  { field: 'Program Counter (PC)', role: 'Exact address of the next instruction to resume after a context switch.' },
  { field: 'CPU Registers', role: 'Accumulators, stack pointer (SP), index registers, and status flags (PSW).' },
  { field: 'Scheduling Info', role: 'Priority value, scheduling queue pointers, nice value, CPU burst history.' },
  { field: 'Memory Management', role: 'Page table base register (CR3/PTBR), base/limit registers, segment table.' },
  { field: 'I/O & Open Files', role: 'File descriptor table, allocated devices, pending I/O request pointers.' },
];

export const MEMORY_PROBLEM_BANK: MemoryProblemItem[] = [
  {
    id: 'mem-p1',
    title: 'Single-Level Page Table Size',
    topic: 'Paging',
    prompt: 'A 32-bit logical address space uses a 4 KB page size and 4-byte page table entries (PTE). What is the maximum size of one process page table?',
    given: ['Logical Address = 32 bits (4 GB space)', 'Page Size = 4 KB = 2^12 bytes', 'PTE Size = 4 bytes'],
    answerOptions: [
      { id: 'a', label: '1 MB' },
      { id: 'b', label: '4 MB' },
      { id: 'c', label: '8 MB' },
      { id: 'd', label: '16 MB' },
    ],
    correctId: 'b',
    solutionSteps: [
      'Number of pages = 2^32 / 2^12 = 2^20 pages (1,048,576 entries).',
      'Page Table Size = Number of pages x PTE size = 2^20 x 4 bytes = 4 MB.',
      'This 4 MB per-process overhead is why real CPUs use multi-level page tables.',
    ],
  },
  {
    id: 'mem-p2',
    title: 'Effective Memory Access Time (EMAT) with TLB',
    topic: 'EMAT & TLB',
    prompt: 'A paging system has a TLB lookup time of 10 ns, main memory access time of 100 ns, and a TLB hit ratio of 90%. Compute the EMAT (assuming no page faults).',
    given: ['TLB hit ratio (h) = 0.90', 'TLB lookup (t) = 10 ns', 'Main memory access (m) = 100 ns'],
    answerOptions: [
      { id: 'a', label: '110 ns' },
      { id: 'b', label: '120 ns' },
      { id: 'c', label: '130 ns' },
      { id: 'd', label: '150 ns' },
    ],
    correctId: 'b',
    solutionSteps: [
      'TLB Hit cost = t + m = 10 + 100 = 110 ns.',
      'TLB Miss cost = t + 2m = 10 + 200 = 210 ns (1 access for page table + 1 for actual data).',
      'EMAT = 0.90 x 110 + 0.10 x 210 = 99 + 21 = 120 ns.',
    ],
  },
  {
    id: 'mem-p3',
    title: 'Segmentation Address Translation & Trap Check',
    topic: 'Segmentation',
    prompt: 'Segment 2 has Base = 1400 and Limit = 400. What physical address does logical address (Segment 2, Offset 320) map to, and what happens for (Segment 2, Offset 420)?',
    given: ['Segment 2 Base = 1400', 'Segment 2 Limit = 400', 'Check condition: 0 <= Offset < Limit'],
    answerOptions: [
      { id: 'a', label: '1720 and 1820' },
      { id: 'b', label: '1720 and Segmentation Fault (Trap)' },
      { id: 'c', label: '1080 and 1820' },
      { id: 'd', label: 'Trap for both offsets' },
    ],
    correctId: 'b',
    solutionSteps: [
      'For Offset 320: 320 < 400 (valid), so Physical Address = Base + Offset = 1400 + 320 = 1720.',
      'For Offset 420: 420 >= 400 (exceeds limit), so hardware raises a Segmentation Fault trap to the OS.',
    ],
  },
  {
    id: 'mem-p4',
    title: 'Demand Paging EMAT with Page Faults',
    topic: 'EMAT & TLB',
    prompt: 'Main memory access is 100 ns. A page fault takes 8 ms (8,000,000 ns) on average. If the page fault rate p = 0.0001 (1 in 10,000), what is the EMAT?',
    given: ['m = 100 ns', 'Page fault service time S = 8,000,000 ns', 'Fault rate p = 10^-4'],
    answerOptions: [
      { id: 'a', label: '180 ns' },
      { id: 'b', label: '899.99 ns (~900 ns)' },
      { id: 'c', label: '1,200 ns' },
      { id: 'd', label: '8,100 ns' },
    ],
    correctId: 'b',
    solutionSteps: [
      'EMAT = (1 - p) x m + p x S.',
      'EMAT = 0.9999 x 100 + 0.0001 x 8,000,000 = 99.99 + 800 = 899.99 ns.',
      'Even a 0.01% fault rate causes a 9x slowdown — proving why keeping page faults rare is critical.',
    ],
  },
  {
    id: 'mem-p5',
    title: 'Optimal Page Size & Two-Level Paging Bits',
    topic: 'Multi-Level Paging',
    prompt: 'A 32-bit virtual address has 4 KB pages and 4-byte PTEs. If we split the 20-bit page number into two levels so an inner page table fits inside exactly one 4 KB frame, how are the 32 bits partitioned?',
    given: ['Total VA = 32 bits', 'Offset = log2(4 KB) = 12 bits', 'Entries per 4 KB frame = 4096 / 4 = 1024 = 2^10'],
    answerOptions: [
      { id: 'a', label: '8-bit outer | 12-bit inner | 12-bit offset' },
      { id: 'b', label: '10-bit outer | 10-bit inner | 12-bit offset' },
      { id: 'c', label: '12-bit outer | 8-bit inner | 12-bit offset' },
      { id: 'd', label: '11-bit outer | 9-bit inner | 12-bit offset' },
    ],
    correctId: 'b',
    solutionSteps: [
      'Offset bits = log2(4 KB) = 12 bits.',
      'An inner page table of size 4 KB holds 4096 / 4 = 1024 entries -> requires log2(1024) = 10 bits.',
      'Remaining outer directory bits = 32 - 12 - 10 = 10 bits -> classic x86 10-10-12 split.',
    ],
  },
];

export const OS_MASTERY_QUIZ: ConceptQuizQuestion[] = [
  {
    id: 'os-q1',
    prompt: 'Which hardware feature enables a Multitasking (Time-Sharing) OS to prevent a single infinite-loop user program from monopolizing the CPU forever?',
    options: [
      { id: 'a', label: 'A larger instruction cache' },
      { id: 'b', label: 'Hardware programmable timer interrupt coupled with dual-mode execution' },
      { id: 'c', label: 'Static compile-time linking' },
      { id: 'd', label: 'Disk sector interleaving' },
    ],
    correctOptionId: 'b',
    explanation: 'A hardware timer triggers an interrupt when a process exhausts its time quantum, returning control to Kernel Mode so the scheduler can preempt it.',
  },
  {
    id: 'os-q2',
    prompt: 'Which scheduler is directly responsible for controlling the Degree of Multiprogramming by admitting new jobs into main memory?',
    options: [
      { id: 'a', label: 'Short-Term Scheduler (CPU Scheduler)' },
      { id: 'b', label: 'Dispatcher' },
      { id: 'c', label: 'Long-Term Scheduler (Job Scheduler)' },
      { id: 'd', label: 'Disk Head Scheduler' },
    ],
    correctOptionId: 'c',
    explanation: 'The Long-Term Scheduler selects processes from the job pool on disk and loads them into RAM, governing the mix of I/O-bound and CPU-bound jobs.',
  },
  {
    id: 'os-q3',
    prompt: 'Why does Highest Response Ratio Next (HRRN) solve the starvation problem of Shortest Job First (SJF)?',
    options: [
      { id: 'a', label: 'It preempts every 2 ms regardless of burst time' },
      { id: 'b', label: 'Its priority metric R = (Waiting + Burst) / Burst grows linearly as a long job waits' },
      { id: 'c', label: 'It always executes the longest remaining job first' },
      { id: 'd', label: 'It ignores arrival times completely' },
    ],
    correctOptionId: 'b',
    explanation: 'Because Waiting Time is in the numerator, even a very long process eventually accumulates a high response ratio and gets scheduled without starvation.',
  },
  {
    id: 'os-q4',
    prompt: 'In the Producer-Consumer solution with semaphores mutex=1, empty=N, full=0, what happens if the Producer calls wait(mutex) BEFORE wait(empty)?',
    options: [
      { id: 'a', label: 'Throughput improves by 2x' },
      { id: 'b', label: 'Deadlock can occur when the buffer is full because Producer holds mutex while blocking on empty' },
      { id: 'c', label: 'Consumer skips reading every alternate slot' },
      { id: 'd', label: 'No behavioral change occurs' },
    ],
    correctOptionId: 'b',
    explanation: 'Holding mutex while blocking on wait(empty) prevents the Consumer from entering the critical section to free a slot, creating a circular wait deadlock.',
  },
  {
    id: 'os-q5',
    prompt: 'Which page replacement anomaly can occur in FIFO but NEVER in LRU or Optimal?',
    options: [
      { id: 'a', label: 'Convoy Effect' },
      { id: 'b', label: 'External Fragmentation' },
      { id: 'c', label: "Belady's Anomaly (more frames causing more page faults)" },
      { id: 'd', label: 'Priority Inversion' },
    ],
    correctOptionId: 'c',
    explanation: "LRU and Optimal satisfy the stack inclusion property, guaranteeing page faults never increase when frames increase. FIFO lacks this property and suffers Belady's Anomaly.",
  },
  {
    id: 'os-q6',
    prompt: 'Compared to SCAN (Elevator), what advantage does C-SCAN (Circular SCAN) offer for disk scheduling?',
    options: [
      { id: 'a', label: 'Zero rotational latency' },
      { id: 'b', label: 'More uniform waiting time across outer and inner tracks by servicing requests in only one sweep direction' },
      { id: 'c', label: 'Guarantees minimum total head movement for all workloads' },
      { id: 'd', label: 'Eliminates the need for directory inodes' },
    ],
    correctOptionId: 'b',
    explanation: 'SCAN favors tracks near the middle of the disk on return sweeps; C-SCAN wraps immediately back to cylinder 0 without servicing on the return, providing uniform wait times.',
  },
];
