import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, ChevronDown, Clock3, Target } from 'lucide-react';

type WeekPlan = { title: string; focus: string; skills: string[]; checkpoint: string };

const WEEKS: WeekPlan[] = [
  { title: 'Arrays, strings & complexity', focus: 'Build problem-solving fundamentals and Java fluency.', skills: ['Big-O, time/space trade-offs', 'Array traversal, prefix sums, frequency maps', 'Two pointers, sliding window, sorting'], checkpoint: 'Explain complexity and solve easy/medium array problems without hints.' },
  { title: 'Hashing & linked lists', focus: 'Recognize lookup, duplicate, and pointer patterns.', skills: ['HashMap / HashSet patterns', 'Reverse, merge, cycle detection', 'Fast/slow pointers and dummy nodes'], checkpoint: 'Implement core linked-list operations from memory.' },
  { title: 'Stacks, queues & monotonic patterns', focus: 'Use ordered state to solve next/previous element problems.', skills: ['Stack and queue APIs', 'Valid parentheses, min stack', 'Monotonic stack / queue, histogram patterns'], checkpoint: 'Identify when a monotonic structure replaces nested loops.' },
  { title: 'Binary search & intervals', focus: 'Search sorted spaces and merge ranges safely.', skills: ['Boundary templates and answer-space search', 'Lower/upper bound reasoning', 'Merge, insert, and schedule intervals'], checkpoint: 'Write a bug-resistant binary search template in Java.' },
  { title: 'Trees I: traversal & structure', focus: 'Make recursion and iterative traversal intuitive.', skills: ['DFS preorder/inorder/postorder', 'BFS level order', 'Height, depth, path and balanced-tree checks'], checkpoint: 'Implement recursive and iterative traversals.' },
  { title: 'Trees II: BST & advanced recursion', focus: 'Use invariants and return-state recursion.', skills: ['BST validation/search/insert', 'Lowest common ancestor', 'Serialize, diameter, path-sum patterns'], checkpoint: 'State each recursive function’s contract before coding.' },
  { title: 'Heaps & greedy algorithms', focus: 'Choose efficiently using priorities and local decisions.', skills: ['PriorityQueue min/max heap', 'Top-K and k-way merge', 'Intervals, scheduling and greedy proofs'], checkpoint: 'Justify a greedy choice and its correctness.' },
  { title: 'Backtracking & combinatorics', focus: 'Explore decision trees with pruning.', skills: ['Subsets, permutations, combinations', 'Choose–explore–undo template', 'Constraint pruning and duplicate handling'], checkpoint: 'Draw the recursion tree and bound its complexity.' },
  { title: 'Graphs I: traversal & components', focus: 'Model relationships and visit safely.', skills: ['Adjacency lists and matrix', 'BFS / DFS, visited states', 'Grid traversal, islands, components'], checkpoint: 'Convert a problem statement into a graph model.' },
  { title: 'Graphs II: ordering & shortest paths', focus: 'Choose the right graph algorithm.', skills: ['Topological sort and cycle detection', 'Dijkstra and 0–1 BFS concepts', 'Union-Find / Kruskal basics'], checkpoint: 'Explain algorithm choice from edge weights and constraints.' },
  { title: 'Dynamic programming I: 1D', focus: 'Turn repeated subproblems into state transitions.', skills: ['Memoization vs tabulation', 'State, base case, transition', 'Climbing stairs, house robber, coin change'], checkpoint: 'Derive state and transition before looking at solutions.' },
  { title: 'Dynamic programming II: grids & sequences', focus: 'Handle two-dimensional and sequence states.', skills: ['Grid path DP', 'LCS / LIS patterns', 'Knapsack-style decisions'], checkpoint: 'Optimize space only after a correct tabulation.' },
  { title: 'Dynamic programming III: advanced patterns', focus: 'Practice interval and partition decisions.', skills: ['Partition / subset-sum patterns', 'Interval DP foundations', 'Tree DP and state compression'], checkpoint: 'Explain why the chosen state captures all needed history.' },
  { title: 'Tries, bit manipulation & mixed patterns', focus: 'Cover specialized tools and pattern combinations.', skills: ['Trie insert/search/prefix', 'Bit masks, XOR, shifts', 'Math, matrix and string algorithm refresh'], checkpoint: 'Solve mixed problems by recognizing constraints first.' },
  { title: 'Interview integration & weak areas', focus: 'Convert knowledge into repeatable interview execution.', skills: ['Timed medium sets', 'Company-style mixed rounds', 'Re-solve weak patterns and past misses'], checkpoint: 'Complete several 45-minute mock sessions and review notes.' },
  { title: 'Final revision & mock interviews', focus: 'Consolidate recall and interview communication.', skills: ['Blind re-solves and pattern notebook', 'Full mock interviews with verbal explanation', 'Review complexity, edge cases and clean Java'], checkpoint: 'Keep a concise last-day revision sheet; prioritize confidence and clarity.' },
];

const STORAGE_KEY = 'tutorial-hub-java-dsa-16-week-progress-v1';

export function JavaDSA16WeekPlan() {
  const [completed, setCompleted] = useState<number[]>([]);
  const [expandedWeek, setExpandedWeek] = useState(1);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) setCompleted(parsed.filter((value): value is number => Number.isInteger(value) && value >= 1 && value <= 16));
      }
    } catch {
      // Keep the plan usable when browser storage is unavailable.
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    } catch {
      // Progress remains available for the current session.
    }
  }, [completed, ready]);

  const percent = useMemo(() => Math.round((completed.length / WEEKS.length) * 100), [completed.length]);

  const toggleWeek = (week: number) => {
    setCompleted((current) => current.includes(week) ? current.filter((item) => item !== week) : [...current, week].sort((a, b) => a - b));
  };

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <header className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-sky-50/80 to-white dark:from-sky-950/30 dark:to-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-sky-700 dark:text-sky-400">
              <CalendarCheck className="w-4 h-4" aria-hidden="true" /> JAVA DSA · 16-WEEK LEARNING SPRINT
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">112 days to interview-ready fundamentals</h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-3xl">A structured roadmap with daily deliberate practice, spaced re-solves, weekly checkpoints and mock interviews. Target: 90 focused minutes per day.</p>
          </div>
          <div className="min-w-[110px] rounded-xl border border-sky-200 dark:border-sky-900 bg-white/80 dark:bg-slate-950/50 p-3 text-center">
            <div className="text-2xl font-bold font-mono text-sky-700 dark:text-sky-400 tabular-nums">{percent}%</div>
            <div className="text-[11px] text-slate-500">weeks complete</div>
          </div>
        </div>
        <div className="mt-4 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div className="h-full rounded-full bg-sky-600 dark:bg-sky-400 transition-all" style={{ width: percent + '%' }} />
        </div>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <div className="flex items-center gap-2 rounded-lg bg-white/70 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 p-3"><Clock3 className="w-4 h-4 text-sky-600" /> 30m learn · 45m solve · 15m review</div>
          <div className="flex items-center gap-2 rounded-lg bg-white/70 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 p-3"><Target className="w-4 h-4 text-sky-600" /> Re-solve missed problems in 3 days</div>
          <div className="flex items-center gap-2 rounded-lg bg-white/70 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 p-3"><CalendarCheck className="w-4 h-4 text-sky-600" /> Weekly review + timed mock</div>
        </div>
      </header>
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {WEEKS.map((week, index) => {
          const number = index + 1;
          const isDone = completed.includes(number);
          const isOpen = expandedWeek === number;
          return (
            <article key={number} className={isDone ? 'bg-emerald-50/30 dark:bg-emerald-950/10' : ''}>
              <div className="flex items-center gap-3 p-4 sm:px-5">
                <button type="button" onClick={() => toggleWeek(number)} aria-label={isDone ? 'Mark week ' + number + ' incomplete' : 'Mark week ' + number + ' complete'} aria-pressed={isDone} className={'w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 text-xs font-bold ' + (isDone ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 dark:border-slate-700 text-slate-500 hover:border-sky-500')}>
                  {isDone ? '✓' : number}
                </button>
                <button type="button" onClick={() => setExpandedWeek(isOpen ? 0 : number)} className="flex-1 min-w-0 text-left flex items-center justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block text-[11px] font-mono text-slate-500 dark:text-slate-400">WEEK {String(number).padStart(2, '0')}</span>
                    <span className={'block text-sm font-semibold ' + (isDone ? 'text-emerald-800 dark:text-emerald-300' : 'text-slate-900 dark:text-slate-100')}>{week.title}</span>
                    <span className="block text-xs text-slate-600 dark:text-slate-400 mt-0.5">{week.focus}</span>
                  </span>
                  <ChevronDown className={'w-4 h-4 text-slate-500 shrink-0 transition-transform ' + (isOpen ? 'rotate-180' : '')} aria-hidden="true" />
                </button>
              </div>
              {isOpen && (
                <div className="px-4 sm:px-5 pb-4 pl-14 space-y-3">
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                    {week.skills.map((skill) => <li key={skill}>{skill}</li>)}
                  </ul>
                  <div className="rounded-lg border border-amber-200 dark:border-amber-900/70 bg-amber-50/60 dark:bg-amber-950/20 p-3 text-xs text-amber-900 dark:text-amber-200"><strong>Weekly checkpoint:</strong> {week.checkpoint}</div>
                </div>
              )}
            </article>
          );
        })}
      </div>
      <footer className="p-4 sm:px-5 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
        Every day: understand the pattern → attempt independently → record hints/solution usage → explain complexity and edge cases aloud. Sundays: review mistakes, update the pattern notebook, and take a timed mixed set. If behind, protect consistency and defer advanced hard problems before skipping review.
      </footer>
    </section>
  );
}
