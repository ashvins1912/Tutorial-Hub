import type { DesiMentalModelTopic } from './desiMentalModelsTypes';

export type OsModuleDesiKey =
  | 'foundations'
  | 'processes'
  | 'cpu-scheduling'
  | 'sync-deadlock'
  | 'memory'
  | 'file-disk';

export const OS_MODULE_DESI_MODELS: Record<OsModuleDesiKey, DesiMentalModelTopic> = {
  foundations: {
    id: 'os-module-foundations-rwa-vault',
    domain: 'os-db-core',
    domainLabel: 'Operating Systems · Module 1',
    title: 'OS Architecture, Dual-Mode Kernel & Von Neumann Bus',
    shortTitle: 'RWA Manager & Bank Vault (Ring 0 vs Ring 3)',
    analogyTagline: 'A Housing Society RWA Manager & Bank Locker Vault — Residents Ask, Only Vault Staff Touch Hardware',
    complexityOrSlo: 'Syscall trap ~100–300 ns · Multiprogramming CPU Util: 1 - p^n',
    desiStory: [
      'Think of a gated housing society in Bengaluru. Hundreds of residents (User Programs in Ring 3) want water, parking, generator power, and lifts. If every flat owner walked into the transformer room to flip switches, one mistake would black out the tower.',
      'Instead, the Society RWA Manager (OS Kernel in Ring 0) sits behind a locked security desk (System Call Interface). Need disk data or a network packet? You submit a formal slip at the desk (syscall trap). The guard checks your flat ID, runs the privileged hardware step safely, and hands back the result.',
      'Meanwhile, one shared service elevator carries both people and groceries between the basement godown (RAM) and the rooftop office (CPU). That single shared corridor is the Von Neumann Bus bottleneck—and why modern CPUs keep fast L1 and L2 caches right on the desk.'
    ],
    mappingTable: [
      {
        indianElement: 'Flat Resident in Lobby',
        technicalComponent: 'User Mode Process (Ring 3)',
        roleInSystem: 'Runs unprivileged app code; cannot directly touch disk controllers, page tables, or other flats.',
      },
      {
        indianElement: 'Locked Transformer & Vault Room',
        technicalComponent: 'Kernel Mode (Ring 0)',
        roleInSystem: 'Full CPU instruction set privilege to program DMA, MMU page tables, and interrupt vectors.',
      },
      {
        indianElement: 'Formal Request Slip at Security Desk',
        technicalComponent: 'System Call Trap (syscall / int 0x80)',
        roleInSystem: 'Controlled hardware gate that flips the CPU mode bit from 1 (User) to 0 (Kernel) safely.',
      },
      {
        indianElement: 'Single Shared Service Corridor (RAM ↔ CPU)',
        technicalComponent: 'Von Neumann Shared System Bus',
        roleInSystem: 'Carries both machine instructions and data words over one bus, motivating CPU caches.',
      },
      {
        indianElement: 'RWA Bell Ringing Every 10 Minutes',
        technicalComponent: 'Hardware Programmable Timer Interrupt',
        roleInSystem: 'Prevents any rogue resident with an infinite loop from hogging the shared generator forever.',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: '1. Hardware Protection via Dual-Mode Bit',
        detail: 'CPUs maintain a hardware privilege ring (Ring 0 Kernel, Ring 3 User). Attempting privileged instructions like HLT or modifying CR3 in Ring 3 triggers a General Protection Fault trap to the OS.',
      },
      {
        stepTitle: '2. Von Neumann Fetch-Decode-Execute Cycle',
        detail: 'Program Counter (PC) feeds the Address Bus to fetch an instruction from RAM into IR, Control Unit decodes the opcode, ALU computes results, and Writeback commits to registers/RAM.',
      },
      {
        stepTitle: '3. Multiprogramming vs. Time-Sharing Math',
        detail: 'If each job spends fraction p waiting for I/O, keeping n jobs in RAM lifts CPU utilization from (1 - p) to (1 - p^n). Adding a hardware timer turns batch multiprogramming into interactive multitasking.',
      },
    ],
    mermaidTitle: 'User Mode to Kernel Mode System Call Trap Flow',
    mermaidCode: `sequenceDiagram
    participant App as Resident App (Ring 3)
    participant CPU as CPU Trap Gate (syscall)
    participant Kernel as RWA Kernel (Ring 0)
    participant Disk as NVMe / DMA Hardware
    App->>CPU: read(fd, buf, 4096) [RAX=0]
    CPU->>Kernel: Flip Mode Bit 1 -> 0, Save User PC/SP
    Kernel->>Kernel: Validate fd permissions & buffer bounds
    Kernel->>Disk: Issue DMA Read Request
    Disk-->>Kernel: Hardware IRQ (Data Ready in RAM)
    Kernel-->>App: sysret (Mode Bit 0 -> 1, Return Bytes)`,
    codeLanguage: 'c',
    codeFileName: 'syscall_mode_switch_demo.c',
    codeSnippet: `#include <unistd.h>
#include <fcntl.h>

// User-space code (Ring 3): cannot touch NVMe registers directly.
int main(void) {
    char buf[4096];
    // 1. libc wrapper loads syscall number & triggers CPU 'syscall' trap
    //    (Resident submits formal slip at the RWA security desk)
    int fd = open("/etc/hostname", O_RDONLY);
    if (fd < 0) return 1;

    // 2. Kernel (Ring 0) checks permissions, reads Page Cache or triggers DMA,
    //    copies bytes into user buffer, and flips CPU back to Ring 3 via sysret.
    ssize_t n = read(fd, buf, sizeof(buf));
    if (n > 0) {
        write(STDOUT_FILENO, buf, (size_t)n);
    }
    close(fd);
    return 0;
}`,
    productionReality: {
      tatkalSpikeFailure: 'During a 100k req/s surge, calling tiny 1-byte `read()` or `write()` syscalls in a loop triggers millions of Ring 3 ↔ Ring 0 switches. That burns CPU on kernel transitions and page-table flushes.',
      seniorEngineerFix: 'Batch I/O with buffered reads and writes, or use zero-copy calls like `sendfile()` and `splice()`. For extreme throughput, Linux `io_uring` submits thousands of I/O ops with near-zero syscall cost.',
      beginnerJugaadMistake: 'Reading files one byte at a time or flushing `stdout` on every log line inside a hot production loop.',
    },
  },

  processes: {
    id: 'os-module-processes-darshini-kitchen',
    domain: 'os-db-core',
    domainLabel: 'Operating Systems · Module 2',
    title: 'Program vs. Process, PCB & 7-State Lifecycle',
    shortTitle: 'Recipe Book vs. Live Darshini Kitchen',
    analogyTagline: 'A Printed Dosa Recipe Book (Program) vs. Ten Live Tawa Orders with Token Slips (Processes & PCBs)',
    complexityOrSlo: 'Context Switch ~1–5 µs · 3 Schedulers (LTS / MTS / STS)',
    desiStory: [
      'A printed masala dosa recipe on a shelf is a **Program**. It sits quietly and uses zero gas or tawa space. The moment a customer pays at a Bengaluru Darshini and a printed KOT (Kitchen Order Ticket) lands on the rail, that live cooking job becomes a **Process**.',
      'That KOT slip is the **Process Control Block (PCB)**. It tracks the Order ID (PID), exact step ("batter poured, flip next" = Program Counter), spices in hand (CPU Registers), and table number (Open File Descriptors). Ten diners can order the same dosa at once—one Program, ten separate Processes.',
      'When the kitchen fills up (RAM full), the Floor Manager (Mid-Term Scheduler) shifts paused tickets to a side shelf (Swap Disk: Ready-Suspended or Blocked-Suspended). Active tawas keep sizzling smoothly without chaos.'
    ],
    mappingTable: [
      {
        indianElement: 'Printed Recipe Book on Shelf',
        technicalComponent: 'Program Binary (ELF / PE on Disk)',
        roleInSystem: 'Passive instructions on secondary storage consuming zero CPU cycles or RAM.',
      },
      {
        indianElement: 'Live Dosa Cooking on Tawa',
        technicalComponent: 'Active Process (Text + Data + Heap + Stack)',
        roleInSystem: 'Running instance with isolated virtual memory and live execution state.',
      },
      {
        indianElement: 'Pinned Kitchen Order Ticket (KOT)',
        technicalComponent: 'Process Control Block (PCB / task_struct)',
        roleInSystem: 'Stores PID, PC, registers, CR3 page table pointer, and state so cooking can pause & resume cleanly.',
      },
      {
        indianElement: 'Cashier Admitting New Orders',
        technicalComponent: 'Long-Term Scheduler (Job Scheduler)',
        roleInSystem: 'Controls degree of multiprogramming by balancing CPU-bound and I/O-bound orders admitted to RAM.',
      },
      {
        indianElement: 'Moving Paused Orders to Side Shelf',
        technicalComponent: 'Mid-Term Scheduler (Swapper)',
        roleInSystem: 'Swaps processes between RAM and disk (Ready-Suspended / Blocked-Suspended) under memory pressure.',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: '1. Virtual Address Space Isolation',
        detail: 'Each process gets its own private Text (code), Data/BSS (globals), upward-growing Heap (malloc), and downward-growing Stack (call frames) separated by guard pages.',
      },
      {
        stepTitle: '2. Seven-State Transition Mechanics',
        detail: 'Processes move New → Ready → Running → Waiting (I/O) → Ready → Terminated. Under RAM exhaustion, the Mid-Term Scheduler adds Ready-Suspended and Blocked-Suspended disk states.',
      },
      {
        stepTitle: '3. Context Switch Cost (Pure Overhead)',
        detail: 'Switching from P0 to P1 saves registers/PC into PCB0, loads PCB1, updates CR3 (flushing non-tagged TLB entries), and warms cold L1/L2 caches — useful work is zero during the switch.',
      },
    ],
    mermaidTitle: '7-State Process Lifecycle & Scheduler Ownership',
    mermaidCode: `stateDiagram-v2
    [*] --> New: fork() creates PCB
    New --> Ready: Long-Term Scheduler (Admit)
    Ready --> Running: Short-Term Scheduler (Dispatch)
    Running --> Ready: Timer Quantum Preempt
    Running --> Waiting: Blocking I/O or Lock
    Waiting --> Ready: Hardware IRQ / signal()
    Ready --> ReadySuspended: Mid-Term Swap Out
    ReadySuspended --> Ready: Mid-Term Swap In
    Waiting --> BlockedSuspended: Mid-Term Swap Out
    BlockedSuspended --> ReadySuspended: I/O Finished on Disk
    Running --> Terminated: exit() -> Zombie until wait()`,
    codeLanguage: 'c',
    codeFileName: 'fork_exec_wait_lifecycle.c',
    codeSnippet: `#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>

int main(void) {
    // 1. fork() clones the current KOT slip (PCB) with Copy-on-Write pages
    pid_t pid = fork();

    if (pid == 0) {
        // Child Process: replace its recipe with a new program via exec()
        execlp("ls", "ls", "-la", NULL);
        _exit(127);
    } else if (pid > 0) {
        // Parent Process: call waitpid() to reap child's PCB
        // Skipping wait() leaves a Zombie KOT pinned forever in the process table!
        int status = 0;
        waitpid(pid, &status, 0);
        printf("Child %d reaped cleanly (exit=%d)\\n", pid, WEXITSTATUS(status));
    }
    return 0;
}`,
    productionReality: {
      tatkalSpikeFailure: 'Spawning one OS process per user request during a flash sale quickly hits PID limits. Servers burn over 40% of CPU on context switches, and missing `wait()` calls pile up zombie entries.',
      seniorEngineerFix: 'Use bounded worker pools, event loops (`epoll`/`kqueue`), or lightweight threads and goroutines. Always reap child processes via `SIGCHLD` so kernel memory stays bounded.',
      beginnerJugaadMistake: 'Calling `fork()` in a loop without `waitpid()`. Thousands of Zombie (`<defunct>`) slots leak until the server refuses even new SSH logins.',
    },
  },

  'cpu-scheduling': {
    id: 'os-module-cpu-scheduling-sbi-kirana',
    domain: 'os-db-core',
    domainLabel: 'Operating Systems · Module 3',
    title: 'CPU Scheduling: FCFS, SJF/SRTF, Round Robin, Priority & HRRN',
    shortTitle: 'SBI Convoy vs. Express Kirana vs. Salon Turns',
    analogyTagline: 'From SBI Single-Counter Convoy (FCFS) to Express Billing (SJF), Fair 2-Min Turns (RR) & AIIMS Triage + Aging (HRRN)',
    complexityOrSlo: 'SRTF minimizes Avg WT · RR quantum q balances RT vs. context-switch tax',
    desiStory: [
      'Walk into an old SBI branch with one clerk (FCFS). Uncle at the front has 45 fixed-deposit renewals (Burst = 14). Behind him stand three students needing 30-second passbook stamps (Burst = 1, 2). Everyone gets stuck behind Uncle — that exact traffic jam is the Convoy Effect!',
      'At a smart D-Mart / Kirana Express Counter (SJF / SRTF), baskets with 2 items jump ahead so average waiting time plummets. The catch? A family with a 100-item Diwali trolley could starve forever if small baskets keep arriving. So AIIMS Emergency Triage adds Aging (or HRRN: R = (Waiting + Burst) / Burst) — the longer you wait, the higher your priority climbs until you are guaranteed service.',
      'And for interactive responsiveness (like your phone UI), Round Robin acts like a busy barber giving every customer an exact 2-minute trim slice before rotating — nobody finishes instantly, but everyone sees immediate progress (low Response Time).'
    ],
    mappingTable: [
      {
        indianElement: 'Uncle with 45 FD Forms Blocking 3 Students',
        technicalComponent: 'FCFS Convoy Effect',
        roleInSystem: 'One long CPU-bound process stalls short I/O-bound processes, inflating average waiting time.',
      },
      {
        indianElement: 'Express Checkout (< 5 Items Only)',
        technicalComponent: 'SJF / SRTF (Shortest Remaining Time First)',
        roleInSystem: 'Provably minimizes average waiting time, but risks starvation for long jobs.',
      },
      {
        indianElement: '2-Minute Fair Turn Timer',
        technicalComponent: 'Round Robin Time Quantum (q)',
        roleInSystem: 'Guarantees low response time; too small wastes CPU on switching, too large degrades into FCFS.',
      },
      {
        indianElement: 'Waiting Patient Rising Up the Triage Board',
        technicalComponent: 'Aging & HRRN Formula: (W + S) / S',
        roleInSystem: 'Prevents indefinite starvation by boosting priority linearly with waiting time.',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: '1. Core Metrics Every Scheduler Optimizes',
        detail: 'Turnaround Time TAT = CT - AT, Waiting Time WT = TAT - BT, and Response Time RT = First CPU Start - AT. Interactive systems optimize RT; batch clusters optimize throughput and TAT.',
      },
      {
        stepTitle: '2. Preemptive vs. Non-Preemptive Trade-offs',
        detail: 'Non-preemptive policies (FCFS, SJF, HRRN) keep CPU caches hot with fewer switches; preemptive policies (SRTF, RR, Preemptive Priority) keep tail latency low under mixed workloads.',
      },
      {
        stepTitle: '3. How Real Linux Does It (CFS / EEVDF)',
        detail: 'Because true future burst time is unknown, Linux tracks virtual runtime (vruntime) in a red-black tree and runs the task with the smallest vruntime (EEVDF adds latency-nice deadlines).',
      },
    ],
    mermaidTitle: 'Multi-Level Feedback Queue (Interactive + Batch Balance)',
    mermaidCode: `flowchart LR
    Arr[Arriving Task] --> Q1[Queue 1: Express RR q=4ms]
    Q1 -->|Finishes I/O quickly| Done[Low Latency Response]
    Q1 -->|Exhausts Quantum| Q2[Queue 2: Medium RR q=16ms]
    Q2 -->|Still CPU-bound| Q3[Queue 3: Batch FCFS]
    Q3 -.->|Aging Boost after wait threshold| Q1`,
    codeLanguage: 'typescript',
    codeFileName: 'hrrn_response_ratio_picker.ts',
    codeSnippet: `interface ReadyProcess {
  id: string;
  arrival: number;
  burst: number;
}

// HRRN prevents the Diwali-trolley starvation problem of pure SJF:
// As waitingTime grows, Response Ratio = (waiting + burst) / burst rises steadily.
export function pickNextHrrnProcess(readyQueue: ReadyProcess[], currentTime: number): ReadyProcess {
  return readyQueue.reduce((best, candidate) => {
    const bestWait = Math.max(0, currentTime - best.arrival);
    const candWait = Math.max(0, currentTime - candidate.arrival);
    const bestRatio = (bestWait + best.burst) / best.burst;
    const candRatio = (candWait + candidate.burst) / candidate.burst;
    return candRatio > bestRatio ? candidate : best;
  });
}`,
    productionReality: {
      tatkalSpikeFailure: 'Setting a tiny Round Robin quantum (e.g., 100 µs) or running heavy video-encoding workers at the same priority as live UPI checkout API threads causes extreme context-switch thrashing and p99 latency spikes.',
      seniorEngineerFix: 'Isolate latency-sensitive API containers using Kubernetes CPU pinning / Linux cgroups cpu.weight, and tune scheduler latency targets so interactive threads preempt batch jobs cleanly.',
      beginnerJugaadMistake: 'Spinning up 500 OS threads on a 4-core VM hoping for faster throughput — the scheduler spends more time switching threads than running business logic.',
    },
  },

  'sync-deadlock': {
    id: 'os-module-sync-deadlock-halwai-banker',
    domain: 'os-db-core',
    domainLabel: 'Operating Systems · Module 4',
    title: 'Synchronization, Semaphores, Deadlocks & Banker’s Algorithm',
    shortTitle: 'Halwai Counter, Narrow Bridge & Loan Officer',
    analogyTagline: 'A 5-Tray Halwai Counter (Semaphores), Old Delhi Narrow Gali (Deadlock) & Cautious SBI Loan Officer (Banker’s)',
    complexityOrSlo: 'Banker’s Safety Check: O(m · n²) · Lock ordering breaks Circular Wait',
    desiStory: [
      'Picture a busy Chandni Chowk Halwai frying hot jalebis (Producer) for a 5-plate counter (Bounded Buffer) while waiters serve guests (Consumer). If the Halwai and Waiter grab the same plate at once without coordination, syrup spills everywhere (Race Condition).',
      'So they hang three wooden tokens on hooks: `empty = 5` (free plates), `full = 0` (ready plates), and `mutex = 1` (one hand at a time). The Halwai must grab `wait(empty)` BEFORE `wait(mutex)`. If he grabs `mutex` first when the counter is full, he blocks while holding the counter key—and no waiter can ever pick up a plate (instant Deadlock).',
      'How does **Banker’s Algorithm** prevent deadlock? Like a careful SBI Branch Manager with finite cash. Before approving a new loan, he simulates one question: "If I lend this today, is there still a safe order where everyone finishes and repays?" If not, the request waits.'
    ],
    mappingTable: [
      {
        indianElement: '5-Plate Jalebi Counter',
        technicalComponent: 'Bounded Shared Buffer (Size N)',
        roleInSystem: 'Shared memory queue decoupling Producer and Consumer speeds.',
      },
      {
        indianElement: 'Single Counter Key + Empty/Full Hooks',
        technicalComponent: 'Binary mutex + Counting empty/full Semaphores',
        roleInSystem: 'Enforces mutual exclusion and sleeps threads safely without busy-waiting.',
      },
      {
        indianElement: 'Two Autos Nose-to-Nose in One-Way Gali',
        technicalComponent: '4 Coffman Deadlock Conditions',
        roleInSystem: 'Mutual Exclusion + Hold & Wait + No Preemption + Circular Wait = permanent freeze.',
      },
      {
        indianElement: 'Branch Manager Simulating Safe Repayment Order',
        technicalComponent: 'Banker’s Safety Algorithm (Need ≤ Work)',
        roleInSystem: 'Grants resource requests only when the resulting state still admits a safe completion sequence.',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: '1. Why Semaphore Wait Order Matters',
        detail: 'Always acquire counting semaphores (empty/full) outside the binary mutex. Inverting them creates Hold-and-Wait + Circular Wait whenever the buffer hits full or empty boundaries.',
      },
      {
        stepTitle: '2. Breaking Any One of the 4 Coffman Conditions',
        detail: 'In real production systems, enforcing a strict global lock ordering (e.g., always lock lower Account ID before higher Account ID) eliminates Circular Wait cleanly.',
      },
      {
        stepTitle: '3. Banker’s Need Matrix Calculation',
        detail: 'Compute Need[i] = Max[i] - Allocation[i]. Repeatedly find any unfinished process with Need[i] ≤ Work, simulate its finish by setting Work += Allocation[i], and check if all n processes finish.',
      },
    ],
    mermaidTitle: 'Lock-Ordering Prevention vs. Circular Wait Deadlock',
    mermaidCode: `flowchart TD
    subgraph Deadlock [Circular Wait Deadlock]
      T1[Thread A: Holds Lock 1] -->|Waits for Lock 2| T2[Thread B: Holds Lock 2]
      T2 -->|Waits for Lock 1| T1
    end
    subgraph Safe [Ordered Lock Acquisition]
      S1[Thread A: Lock min_id -> max_id] --> S2[Acquires Lock 1 then Lock 2]
      S3[Thread B: Lock min_id -> max_id] --> S4[Waits cleanly on Lock 1 -> Zero Cycle]
    end`,
    codeLanguage: 'java',
    codeFileName: 'OrderedAccountTransfer.java',
    codeSnippet: `// Eliminates Circular Wait by imposing a strict global ordering on lock acquisition
// (Like traffic police making every auto enter the narrow bridge from one side first)
public void transferSafe(Account from, Account to, long amountPaise) {
    Account firstLock = from.getId() < to.getId() ? from : to;
    Account secondLock = from.getId() < to.getId() ? to : from;

    synchronized (firstLock) {
        synchronized (secondLock) {
            if (from.balance() < amountPaise) {
                throw new IllegalStateException("Insufficient funds");
            }
            from.debit(amountPaise);
            to.credit(amountPaise);
        }
    }
}`,
    productionReality: {
      tatkalSpikeFailure: 'During a UPI peer-to-peer burst, User A sends ₹500 to User B at the exact millisecond User B sends ₹200 to User A. Without consistent lock ordering on account rows, both DB transactions deadlock and fail.',
      seniorEngineerFix: 'Sort lock keys deterministically before acquiring row locks (SELECT ... FOR UPDATE ORDER BY account_id), set lock_timeout, and use bounded retries with jitter.',
      beginnerJugaadMistake: 'Using volatile booleans or sleep(10) loops instead of atomic primitives/mutexes, causing subtle race conditions that only appear under production concurrency.',
    },
  },

  memory: {
    id: 'os-module-memory-hostel-desk-trunk',
    domain: 'os-db-core',
    domainLabel: 'Operating Systems · Module 5',
    title: 'Memory Allocation, Paging, TLB, Page Replacement & Thrashing',
    shortTitle: 'Hostel Study Desk, Trunk & Sticky-Note TLB',
    analogyTagline: 'Your Hostel Study Desk (RAM), Under-Bed Trunk (Disk Swap) & Sticky Note on the Monitor (TLB Cache)',
    complexityOrSlo: 'EMAT = h(t+m) + (1-h)(t+2m) · LRU immune to Belady’s Anomaly',
    desiStory: [
      'Exam night in an Indian engineering hostel! Your study desk only has space to keep 3 open textbooks at once (RAM Frames = 3), while your 20 heavy reference books sit locked inside your under-bed steel trunk (Secondary Storage / Swap).',
      'If you try to place giant unbroken stacks of textbooks side by side (Contiguous Allocation), tiny useless gaps form between stacks (External Fragmentation). Instead, Paging tears every book into uniform 4 KB loose sheets so any sheet fits into any free desk slot with zero external fragmentation! You keep a Master Index sheet (Page Table) showing which desk slot holds which chapter, plus a tiny yellow Sticky Note stuck to your monitor (TLB) for the 64 chapters you checked most recently.',
      'When you need a chapter not on the desk (Page Fault), you must kneel down, unlock the steel trunk, and swap a book out — 80,000x slower than reading off the desk! And if you try studying 12 subjects simultaneously on a tiny desk, you spend 99% of exam night opening and closing the trunk without reading a single line — that exact meltdown is Thrashing.'
    ],
    mappingTable: [
      {
        indianElement: '3-Book Study Desk Surface',
        technicalComponent: 'Physical RAM Frames',
        roleInSystem: 'Fast finite slots (100 ns access) holding the active working set of pages.',
      },
      {
        indianElement: 'Under-Bed Steel Trunk',
        technicalComponent: 'Swap Space / SSD Backing Store',
        roleInSystem: 'Large slow storage (milliseconds) accessed on every Major Page Fault.',
      },
      {
        indianElement: 'Yellow Sticky Note on Monitor',
        technicalComponent: 'Translation Lookaside Buffer (TLB)',
        roleInSystem: 'Hardware associative cache (10 ns) avoiding a second RAM read for Page Table lookups.',
      },
      {
        indianElement: 'Removing the Dustiest Book First',
        technicalComponent: 'LRU Page Replacement',
        roleInSystem: 'Exploits temporal locality and obeys stack inclusion (never suffers Belady’s Anomaly).',
      },
      {
        indianElement: 'Only Unlocking Trunk, Zero Studying',
        technicalComponent: 'Thrashing (Working Set > Available RAM)',
        roleInSystem: 'CPU utilization collapses while disk I/O hits 100% due to relentless page faults.',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: '1. Logical to Physical Address Translation',
        detail: 'Split virtual address into Page Number p = addr / pageSize and Offset d = addr % pageSize. MMU checks TLB first; on miss, walks Multi-Level Page Table (x86 10-10-12 or 4-level x86-64) to get Frame f, forming f * pageSize + d.',
      },
      {
        stepTitle: '2. Why Even 0.01% Page Faults Hurt Dramatically',
        detail: 'Because RAM is ~100 ns and a disk fault is ~8,000,000 ns, EMAT = (1 - p)*100 + p*8,000,000 jumps 9x at just p = 0.0001!',
      },
      {
        stepTitle: '3. Belady’s Anomaly & Working-Set Control',
        detail: 'FIFO can weirdly suffer MORE faults when given MORE frames (e.g., 1,2,3,4,1,2,5,1,2,3,4,5 on 3 vs 4 frames). Stack algorithms like LRU and Optimal guarantee monotonic improvement.',
      },
    ],
    mermaidTitle: 'MMU Address Translation with TLB Fast Path',
    mermaidCode: `flowchart LR
    CPU[CPU Virtual Addr: p | d] --> TLB{TLB Sticky Note Hit?}
    TLB -->|Hit ~95%: 10ns| PA[Physical Addr: f | d]
    TLB -->|Miss: 100ns walk| PT[Multi-Level Page Table in RAM]
    PT -->|Valid Bit = 1| UpdateTLB[Load f into TLB] --> PA
    PT -->|Valid Bit = 0| PF[Page Fault Trap -> Load from Trunk/Disk]`,
    codeLanguage: 'c',
    codeFileName: 'two_level_paging_split.c',
    codeSnippet: `#include <stdint.h>
#include <stdio.h>

// Classic 32-bit x86 2-level paging split: 10-bit Outer | 10-bit Inner | 12-bit Offset
void decode_virtual_address(uint32_t vaddr) {
    uint32_t outer_dir_idx = (vaddr >> 22) & 0x3FF; // Top 10 bits (1024 PDEs)
    uint32_t inner_tbl_idx = (vaddr >> 12) & 0x3FF; // Mid 10 bits (1024 PTEs)
    uint32_t page_offset   =  vaddr        & 0xFFF; // Low 12 bits (4 KB page)

    printf("VA 0x%08X -> Outer[%u] -> Inner[%u] + Offset %u bytes\\n",
           vaddr, outer_dir_idx, inner_tbl_idx, page_offset);
}`,
    productionReality: {
      tatkalSpikeFailure: 'Running a memory-leaking service on a Kubernetes node with swap enabled causes silent thrashing. API p99 latency jumps from 20 ms to 15 seconds while CPU graphs look deceptively calm.',
      seniorEngineerFix: 'Turn off swap on latency-sensitive K8s nodes, and cap container memory strictly below host RAM. Enable 2 MB HugePages for Postgres or Redis to cut TLB misses.',
      beginnerJugaadMistake: 'Adding a giant 32 GB swap file to "fix" an Out-Of-Memory crash instead of fixing the unbounded in-memory cache leak.',
    },
  },

  'file-disk': {
    id: 'os-module-file-disk-lift-library',
    domain: 'os-db-core',
    domainLabel: 'Operating Systems · Module 6',
    title: 'Disk Scheduling (SCAN / C-SCAN / LOOK) & Unix Inode Architecture',
    shortTitle: 'High-Rise Apartment Lift & Library Index Card',
    analogyTagline: 'A 200-Floor Society Lift (SCAN/LOOK Disk Arm) & College Library Catalog Card (Unix Inode Pointers)',
    complexityOrSlo: 'Access = Seek + Avg Rotation (30,000/RPM ms) + Transfer · Inode scales KB → TB',
    desiStory: [
      'Imagine a 200-floor Mumbai high-rise with one elevator (the Disk Arm). If the lift answered button presses in strict FCFS order—Floor 53 → 98 → 183 → 37 → 122 → 14—it would race wildly up and down wasting power and time.',
      'Real lifts use **SCAN / LOOK** (the Elevator Algorithm). They sweep upward serving Floors 65, 67, 98, 122, 124, and 183, then reverse right at the highest requested floor. **LOOK** never wastes a trip to empty Floor 199, while **C-SCAN** serves in one direction for fair wait times across all floors.',
      'How does Linux store both a 2 KB config file and a 40 GB movie across scattered blocks? Like a College Library Catalog Card (**Unix Inode**). The first 12 lines point straight to data blocks for tiny files. The last 3 lines point to Master Index Registers (Single, Double, and Triple Indirect Blocks) that unlock terabytes.'
    ],
    mappingTable: [
      {
        indianElement: 'High-Rise Building Floors (0–199)',
        technicalComponent: 'Disk Cylinders / Tracks',
        roleInSystem: 'Concentric magnetic tracks across platters requiring physical arm seek time.',
      },
      {
        indianElement: 'Lift Reversing at Highest Pressed Floor',
        technicalComponent: 'LOOK / C-LOOK Disk Scheduler',
        roleInSystem: 'Cuts unnecessary seek travel compared to SCAN/C-SCAN by stopping at the farthest request.',
      },
      {
        indianElement: 'Library Catalog Card (Metadata + Pointers)',
        technicalComponent: 'Unix Inode (ext4 / XFS)',
        roleInSystem: 'Stores permissions, timestamps, size, and Direct/Indirect block pointers (filename lives in directory!).',
      },
      {
        indianElement: 'Master Register Pointing to Sub-Registers',
        technicalComponent: 'Single / Double / Triple Indirect Blocks',
        roleInSystem: 'Keeps tiny files fast (O(1) direct) while scaling seamlessly to multi-terabyte files.',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: '1. Anatomy of Disk I/O Latency',
        detail: 'Total HDD Latency = Seek Time (arm moves to cylinder) + Rotational Latency (half a spin = 60,000 / (2 * RPM) ms) + Transfer Time (bytes / throughput). Random seeks dominate cost.',
      },
      {
        stepTitle: '2. Directories Only Map Name → Inode Number',
        detail: 'A Unix directory is just a table pairing human filenames to integer Inode numbers. That is why hard links share one inode, while moving a file inside the same filesystem is an instant O(1) directory entry rename.',
      },
      {
        stepTitle: '3. Modern SSDs & NVMe Extents',
        detail: 'Modern ext4 replaces long indirect pointer chains with compact Extents (start_block, length), and Linux uses lightweight mq-deadline / none schedulers for NVMe SSDs since SSDs have zero spinning-platter seek time.',
      },
    ],
    mermaidTitle: 'Unix Inode Multi-Level Block Addressing',
    mermaidCode: `flowchart LR
    Dir["Directory Entry: movie.mp4 -> Inode #4091"] --> Inode[Inode Metadata: uid, mode, size]
    Inode -->|12 Direct Ptrs| Direct[Data Blocks 0..11: Fast 48 KB]
    Inode -->|Single Indirect| S1[Index Block: 1024 Ptrs -> 4 MB]
    Inode -->|Double Indirect| D1[Outer Index] --> D2[1024 Inner Indices -> 4 GB]
    Inode -->|Triple Indirect| T1[3-Level Tree -> ~4 TB]`,
    codeLanguage: 'bash',
    codeFileName: 'inspect_inode_and_scheduler.sh',
    codeSnippet: `# 1. Inspect the exact Inode number, link count, and 4KB blocks of any file
stat /etc/hosts
ls -li /etc/hosts

# 2. Check active Linux block I/O scheduler (NVMe uses [none] or [mq-deadline])
cat /sys/block/nvme0n1/queue/scheduler

# 3. Check if a server is running out of Inodes even when disk GB looks free!
df -i`,
    productionReality: {
      tatkalSpikeFailure: 'A microservice writes millions of tiny 200-byte temp cache files into /tmp. Even though df -h shows 70% free disk space, the server crashes with "No space left on device" because 100% of filesystem Inodes are exhausted!',
      seniorEngineerFix: 'Monitor both disk space (df -h) AND inode usage (df -i), clean temp directories with systemd-tmpfiles, and store tiny blobs inside object storage (S3/GCS) or packed databases instead of millions of tiny files.',
      beginnerJugaadMistake: 'Checking only disk percentage during an outage and expanding the EBS volume without realizing an inode exhaustion or unlinked-open-file handle is blocking writes.',
    },
  },
};
