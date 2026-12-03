// Deterministic simulation engines for CPU Scheduling, Banker's Algorithm,
// Contiguous Memory Allocation, Page Replacement, and Disk Scheduling.

export type CpuAlgorithmId =
  | 'fcfs'
  | 'sjf'
  | 'srtf'
  | 'hrrn'
  | 'lrtf'
  | 'rr'
  | 'priority-np'
  | 'priority-p';

export interface CpuProcessInput {
  id: string;
  arrival: number;
  burst: number;
  priority: number; // Lower number = higher priority
}

export interface GanttSlice {
  processId: string; // 'IDLE' or process id
  start: number;
  end: number;
}

export interface CpuProcessResult extends CpuProcessInput {
  startTime: number;
  completion: number;
  turnaround: number;
  waiting: number;
  response: number;
}

export interface CpuScheduleSummary {
  algorithm: CpuAlgorithmId;
  slices: GanttSlice[];
  results: CpuProcessResult[];
  avgTurnaround: number;
  avgWaiting: number;
  avgResponse: number;
  totalTime: number;
  cpuUtilization: number;
  throughput: number;
  contextSwitches: number;
}

function mergeSlices(raw: GanttSlice[]): GanttSlice[] {
  const out: GanttSlice[] = [];
  for (const s of raw) {
    if (s.end <= s.start) continue;
    const prev = out[out.length - 1];
    if (prev && prev.processId === s.processId && prev.end === s.start) {
      prev.end = s.end;
    } else {
      out.push({ ...s });
    }
  }
  return out;
}

export function runCpuScheduler(
  processes: CpuProcessInput[],
  algorithm: CpuAlgorithmId,
  quantum = 2
): CpuScheduleSummary {
  if (processes.length === 0) {
    return {
      algorithm,
      slices: [],
      results: [],
      avgTurnaround: 0,
      avgWaiting: 0,
      avgResponse: 0,
      totalTime: 0,
      cpuUtilization: 0,
      throughput: 0,
      contextSwitches: 0,
    };
  }

  const procs = processes.map((p, idx) => ({
    ...p,
    order: idx,
    remaining: Math.max(1, Math.floor(p.burst)),
    arrival: Math.max(0, Math.floor(p.arrival)),
    burst: Math.max(1, Math.floor(p.burst)),
    firstStart: -1,
    completion: 0,
  }));

  const slices: GanttSlice[] = [];
  const totalCount = procs.length;
  let completed = 0;
  let time = 0;

  if (algorithm === 'rr') {
    const q = Math.max(1, Math.floor(quantum));
    const sorted = [...procs].sort((a, b) => a.arrival - b.arrival || a.order - b.order);
    const queue: typeof procs = [];
    const enqueued = new Set<string>();

    const enqueueArrived = (t: number) => {
      for (const p of sorted) {
        if (p.arrival <= t && !enqueued.has(p.id) && p.remaining > 0) {
          queue.push(p);
          enqueued.add(p.id);
        }
      }
    };

    enqueueArrived(0);

    while (completed < totalCount) {
      if (queue.length === 0) {
        const nextArrival = sorted.find((p) => p.remaining > 0 && !enqueued.has(p.id));
        if (!nextArrival) break;
        slices.push({ processId: 'IDLE', start: time, end: nextArrival.arrival });
        time = nextArrival.arrival;
        enqueueArrived(time);
      }

      const cur = queue.shift()!;
      if (cur.firstStart === -1) cur.firstStart = time;
      const run = Math.min(q, cur.remaining);
      slices.push({ processId: cur.id, start: time, end: time + run });
      time += run;
      cur.remaining -= run;
      enqueueArrived(time);
      if (cur.remaining > 0) {
        queue.push(cur);
      } else {
        cur.completion = time;
        completed += 1;
      }
    }
  } else if (algorithm === 'srtf' || algorithm === 'lrtf' || algorithm === 'priority-p') {
    while (completed < totalCount) {
      const ready = procs.filter((p) => p.arrival <= time && p.remaining > 0);
      if (ready.length === 0) {
        const nextAt = Math.min(...procs.filter((p) => p.remaining > 0).map((p) => p.arrival));
        slices.push({ processId: 'IDLE', start: time, end: nextAt });
        time = nextAt;
        continue;
      }

      ready.sort((a, b) => {
        if (algorithm === 'srtf') {
          return a.remaining - b.remaining || a.arrival - b.arrival || a.order - b.order;
        }
        if (algorithm === 'lrtf') {
          return b.remaining - a.remaining || a.arrival - b.arrival || a.order - b.order;
        }
        return a.priority - b.priority || a.arrival - b.arrival || a.order - b.order;
      });

      const cur = ready[0];
      if (cur.firstStart === -1) cur.firstStart = time;
      slices.push({ processId: cur.id, start: time, end: time + 1 });
      time += 1;
      cur.remaining -= 1;
      if (cur.remaining === 0) {
        cur.completion = time;
        completed += 1;
      }
    }
  } else {
    // Non-preemptive: FCFS, SJF, HRRN, Priority-NP
    while (completed < totalCount) {
      const ready = procs.filter((p) => p.arrival <= time && p.remaining > 0);
      if (ready.length === 0) {
        const nextAt = Math.min(...procs.filter((p) => p.remaining > 0).map((p) => p.arrival));
        slices.push({ processId: 'IDLE', start: time, end: nextAt });
        time = nextAt;
        continue;
      }

      ready.sort((a, b) => {
        if (algorithm === 'fcfs') {
          return a.arrival - b.arrival || a.order - b.order;
        }
        if (algorithm === 'sjf') {
          return a.burst - b.burst || a.arrival - b.arrival || a.order - b.order;
        }
        if (algorithm === 'hrrn') {
          const rrA = (time - a.arrival + a.burst) / a.burst;
          const rrB = (time - b.arrival + b.burst) / b.burst;
          return rrB - rrA || a.arrival - b.arrival || a.order - b.order;
        }
        return a.priority - b.priority || a.arrival - b.arrival || a.order - b.order;
      });

      const cur = ready[0];
      cur.firstStart = time;
      slices.push({ processId: cur.id, start: time, end: time + cur.burst });
      time += cur.burst;
      cur.remaining = 0;
      cur.completion = time;
      completed += 1;
    }
  }

  const merged = mergeSlices(slices);
  const results: CpuProcessResult[] = procs.map((p) => {
    const turnaround = p.completion - p.arrival;
    const waiting = turnaround - p.burst;
    const response = p.firstStart - p.arrival;
    return {
      id: p.id,
      arrival: p.arrival,
      burst: p.burst,
      priority: p.priority,
      startTime: p.firstStart,
      completion: p.completion,
      turnaround,
      waiting,
      response,
    };
  });

  const totalTime = merged.length > 0 ? merged[merged.length - 1].end : 0;
  const busyTime = merged
    .filter((s) => s.processId !== 'IDLE')
    .reduce((acc, s) => acc + (s.end - s.start), 0);

  const nonIdleSlices = merged.filter((s) => s.processId !== 'IDLE');
  let contextSwitches = 0;
  for (let i = 1; i < nonIdleSlices.length; i++) {
    if (nonIdleSlices[i].processId !== nonIdleSlices[i - 1].processId) {
      contextSwitches += 1;
    }
  }

  const avgTurnaround = results.reduce((s, r) => s + r.turnaround, 0) / totalCount;
  const avgWaiting = results.reduce((s, r) => s + r.waiting, 0) / totalCount;
  const avgResponse = results.reduce((s, r) => s + r.response, 0) / totalCount;

  return {
    algorithm,
    slices: merged,
    results,
    avgTurnaround,
    avgWaiting,
    avgResponse,
    totalTime,
    cpuUtilization: totalTime > 0 ? (busyTime / totalTime) * 100 : 0,
    throughput: totalTime > 0 ? totalCount / totalTime : 0,
    contextSwitches,
  };
}

// --- Banker's Algorithm ---
export interface BankerProcessRow {
  id: string;
  allocation: number[];
  max: number[];
}

export interface BankerStepTrace {
  step: number;
  processId: string;
  workBefore: number[];
  need: number[];
  workAfter: number[];
}

export interface BankerResult {
  safe: boolean;
  safeSequence: string[];
  needMatrix: number[][];
  trace: BankerStepTrace[];
  blockedProcesses: string[];
}

export function runBankersSafety(
  rows: BankerProcessRow[],
  available: number[]
): BankerResult {
  const n = rows.length;
  const m = available.length;
  const needMatrix = rows.map((r) =>
    r.max.map((maxVal, j) => Math.max(0, maxVal - (r.allocation[j] ?? 0)))
  );
  const work = [...available];
  const finish = new Array<boolean>(n).fill(false);
  const safeSequence: string[] = [];
  const trace: BankerStepTrace[] = [];

  let progressed = true;
  while (progressed) {
    progressed = false;
    for (let i = 0; i < n; i++) {
      if (finish[i]) continue;
      let canRun = true;
      for (let j = 0; j < m; j++) {
        if (needMatrix[i][j] > work[j]) {
          canRun = false;
          break;
        }
      }
      if (canRun) {
        const workBefore = [...work];
        for (let j = 0; j < m; j++) {
          work[j] += rows[i].allocation[j];
        }
        finish[i] = true;
        safeSequence.push(rows[i].id);
        trace.push({
          step: trace.length + 1,
          processId: rows[i].id,
          workBefore,
          need: [...needMatrix[i]],
          workAfter: [...work],
        });
        progressed = true;
      }
    }
  }

  const blockedProcesses = rows.filter((_, idx) => !finish[idx]).map((r) => r.id);
  return {
    safe: safeSequence.length === n,
    safeSequence,
    needMatrix,
    trace,
    blockedProcesses,
  };
}

// --- Contiguous Memory Allocation ---
export type FitStrategy = 'first-fit' | 'best-fit' | 'worst-fit' | 'next-fit';

export interface MemoryPartitionSlot {
  id: string;
  size: number;
  allocatedTo: string | null;
  processSize: number;
  internalFrag: number;
}

export interface PartitionSimulationResult {
  partitions: MemoryPartitionSlot[];
  unallocated: { id: string; size: number }[];
  totalInternalFrag: number;
  totalExternalFrag: number;
}

export function runPartitionAllocation(
  blockSizes: number[],
  processRequests: { id: string; size: number }[],
  strategy: FitStrategy
): PartitionSimulationResult {
  const partitions: MemoryPartitionSlot[] = blockSizes.map((size, idx) => ({
    id: `B${idx + 1}`,
    size,
    allocatedTo: null,
    processSize: 0,
    internalFrag: 0,
  }));
  const unallocated: { id: string; size: number }[] = [];
  let nextPointer = 0;

  for (const req of processRequests) {
    let chosenIdx = -1;
    if (strategy === 'first-fit') {
      chosenIdx = partitions.findIndex((p) => !p.allocatedTo && p.size >= req.size);
    } else if (strategy === 'next-fit') {
      for (let offset = 0; offset < partitions.length; offset++) {
        const idx = (nextPointer + offset) % partitions.length;
        if (!partitions[idx].allocatedTo && partitions[idx].size >= req.size) {
          chosenIdx = idx;
          nextPointer = (idx + 1) % partitions.length;
          break;
        }
      }
    } else if (strategy === 'best-fit') {
      let bestWaste = Number.POSITIVE_INFINITY;
      partitions.forEach((p, idx) => {
        if (!p.allocatedTo && p.size >= req.size && p.size - req.size < bestWaste) {
          bestWaste = p.size - req.size;
          chosenIdx = idx;
        }
      });
    } else {
      let worstWaste = -1;
      partitions.forEach((p, idx) => {
        if (!p.allocatedTo && p.size >= req.size && p.size - req.size > worstWaste) {
          worstWaste = p.size - req.size;
          chosenIdx = idx;
        }
      });
    }

    if (chosenIdx !== -1) {
      partitions[chosenIdx].allocatedTo = req.id;
      partitions[chosenIdx].processSize = req.size;
      partitions[chosenIdx].internalFrag = partitions[chosenIdx].size - req.size;
    } else {
      unallocated.push(req);
    }
  }

  const totalInternalFrag = partitions.reduce((sum, p) => sum + p.internalFrag, 0);
  const freeSum = partitions.filter((p) => !p.allocatedTo).reduce((sum, p) => sum + p.size, 0);
  const totalExternalFrag = unallocated.length > 0 ? freeSum : 0;

  return { partitions, unallocated, totalInternalFrag, totalExternalFrag };
}

// --- Page Replacement ---
export type PageReplaceAlgo = 'fifo' | 'lru' | 'optimal';

export interface PageStepFrame {
  page: number;
  frames: (number | null)[];
  hit: boolean;
  evicted: number | null;
}

export interface PageReplacementResult {
  steps: PageStepFrame[];
  faults: number;
  hits: number;
  hitRatio: number;
}

export function runPageReplacement(
  referenceString: number[],
  frameCount: number,
  algo: PageReplaceAlgo
): PageReplacementResult {
  const cap = Math.max(1, Math.min(8, Math.floor(frameCount)));
  const frames: (number | null)[] = new Array(cap).fill(null);
  const fifoOrder: number[] = [];
  const lastUsed = new Map<number, number>();
  const steps: PageStepFrame[] = [];
  let faults = 0;
  let hits = 0;

  referenceString.forEach((page, stepIdx) => {
    const existingIdx = frames.indexOf(page);
    if (existingIdx !== -1) {
      hits += 1;
      lastUsed.set(page, stepIdx);
      steps.push({ page, frames: [...frames], hit: true, evicted: null });
      return;
    }

    faults += 1;
    let evicted: number | null = null;
    const emptyIdx = frames.indexOf(null);
    if (emptyIdx !== -1) {
      frames[emptyIdx] = page;
      fifoOrder.push(page);
    } else if (algo === 'fifo') {
      evicted = fifoOrder.shift()!;
      const slot = frames.indexOf(evicted);
      frames[slot] = page;
      fifoOrder.push(page);
    } else if (algo === 'lru') {
      let victimSlot = 0;
      let oldest = Number.POSITIVE_INFINITY;
      frames.forEach((f, idx) => {
        const usedAt = f !== null ? (lastUsed.get(f) ?? -1) : -1;
        if (usedAt < oldest) {
          oldest = usedAt;
          victimSlot = idx;
        }
      });
      evicted = frames[victimSlot];
      frames[victimSlot] = page;
    } else {
      // Optimal (Belady's clairvoyant)
      let victimSlot = 0;
      let farthest = -1;
      frames.forEach((f, idx) => {
        const nextUse = referenceString.indexOf(f!, stepIdx + 1);
        const dist = nextUse === -1 ? Number.POSITIVE_INFINITY : nextUse;
        if (dist > farthest) {
          farthest = dist;
          victimSlot = idx;
        }
      });
      evicted = frames[victimSlot];
      frames[victimSlot] = page;
    }

    lastUsed.set(page, stepIdx);
    steps.push({ page, frames: [...frames], hit: false, evicted });
  });

  const total = referenceString.length;
  return {
    steps,
    faults,
    hits,
    hitRatio: total > 0 ? (hits / total) * 100 : 0,
  };
}

// --- Disk Scheduling ---
export type DiskAlgoId = 'fcfs' | 'sstf' | 'scan' | 'c-scan' | 'look' | 'c-look';

export interface DiskScheduleResult {
  sequence: number[];
  totalSeek: number;
  avgSeek: number;
  movements: { from: number; to: number; delta: number }[];
}

export function runDiskScheduler(
  requests: number[],
  initialHead: number,
  maxCylinder: number,
  algo: DiskAlgoId,
  direction: 'up' | 'down' = 'up'
): DiskScheduleResult {
  const valid = requests.filter((r) => Number.isFinite(r) && r >= 0 && r <= maxCylinder);
  const head = Math.max(0, Math.min(maxCylinder, initialHead));
  const seq: number[] = [head];

  if (algo === 'fcfs') {
    seq.push(...valid);
  } else if (algo === 'sstf') {
    const remaining = [...valid];
    let cur = head;
    while (remaining.length > 0) {
      let bestIdx = 0;
      let bestDist = Math.abs(remaining[0] - cur);
      for (let i = 1; i < remaining.length; i++) {
        const d = Math.abs(remaining[i] - cur);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      cur = remaining.splice(bestIdx, 1)[0];
      seq.push(cur);
    }
  } else {
    const left = valid.filter((r) => r < head).sort((a, b) => a - b);
    const right = valid.filter((r) => r >= head).sort((a, b) => a - b);

    if (algo === 'scan') {
      if (direction === 'up') {
        seq.push(...right);
        if (left.length > 0) {
          if (right[right.length - 1] !== maxCylinder) seq.push(maxCylinder);
          seq.push(...[...left].reverse());
        }
      } else {
        seq.push(...[...left].reverse());
        if (right.length > 0) {
          if (left[0] !== 0) seq.push(0);
          seq.push(...right);
        }
      }
    } else if (algo === 'c-scan') {
      if (direction === 'up') {
        seq.push(...right);
        if (left.length > 0) {
          if (right[right.length - 1] !== maxCylinder) seq.push(maxCylinder);
          seq.push(0);
          seq.push(...left);
        }
      } else {
        seq.push(...[...left].reverse());
        if (right.length > 0) {
          if (left[0] !== 0) seq.push(0);
          seq.push(maxCylinder);
          seq.push(...[...right].reverse());
        }
      }
    } else if (algo === 'look') {
      if (direction === 'up') {
        seq.push(...right, ...[...left].reverse());
      } else {
        seq.push(...[...left].reverse(), ...right);
      }
    } else {
      // c-look
      if (direction === 'up') {
        seq.push(...right, ...left);
      } else {
        seq.push(...[...left].reverse(), ...[...right].reverse());
      }
    }
  }

  const movements: { from: number; to: number; delta: number }[] = [];
  let totalSeek = 0;
  for (let i = 1; i < seq.length; i++) {
    const delta = Math.abs(seq[i] - seq[i - 1]);
    totalSeek += delta;
    movements.push({ from: seq[i - 1], to: seq[i], delta });
  }

  return {
    sequence: seq,
    totalSeek,
    avgSeek: valid.length > 0 ? totalSeek / valid.length : 0,
    movements,
  };
}
