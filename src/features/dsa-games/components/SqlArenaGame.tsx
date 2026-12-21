import { useRef,useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Database,
  Lightbulb,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { SQL_GAME_CHALLENGES } from '../data/sqlChallenges';
import { SQL_CHALLENGE_CONTENT_LINKS, type ContentLinkTarget } from '../data/contentGameLinks';
import { judgeSqlSubmission } from '../engine/sqlJudge';
import type { SqlCategory, SqlJudgeResult } from '../types';

interface SqlArenaGameProps {
  onAttempt?:(id:string,passed:boolean)=>void;
  clearedIds: string[];
  initialChallengeId?: string;
  onChallengeCleared: (challengeId: string, score: number) => void;
  onNavigateContent?: (target: ContentLinkTarget) => void;
  onPlaySfx?: (kind: 'place' | 'error' | 'clear' | 'submit') => void;
}

const CATEGORIES: Array<'ALL' | SqlCategory> = [
  'ALL',
  'DDL',
  'DML',
  'Operators',
  'Joins & Group',
  'Window & CTE',
];

export function SqlArenaGame({
  onAttempt,
  clearedIds,
  initialChallengeId,
  onChallengeCleared,
  onNavigateContent,
  onPlaySfx,
}: SqlArenaGameProps) {
  const initialMission =
    (initialChallengeId && SQL_GAME_CHALLENGES.find((c) => c.id === initialChallengeId)) ||
    SQL_GAME_CHALLENGES[0];
  const [category, setCategory] = useState<'ALL' | SqlCategory>('ALL');
  const [selectedId, setSelectedId] = useState(initialMission.id);
  const [sql, setSql] = useState(initialMission.starterSql);
  const [result, setResult] = useState<SqlJudgeResult | null>(null);
  const pending=useRef<Worker|null>(null)
  const [running,setRunning]=useState(false)
  useEffect(()=>{
    setRunning(false)
    setResult(null)
    return ()=>{pending.current?.terminate();pending.current=null}
  },[selectedId,sql])
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    if (!initialChallengeId) return;
    const found = SQL_GAME_CHALLENGES.find((c) => c.id === initialChallengeId);
    if (found) {
      setCategory('ALL');
      setSelectedId(found.id);
      setSql(found.starterSql);
      setResult(null);
      setShowHint(false);
      setShowSolution(false);
    }
  }, [initialChallengeId]);

  const visibleChallenges = useMemo(
    () =>
      category === 'ALL'
        ? SQL_GAME_CHALLENGES
        : SQL_GAME_CHALLENGES.filter((c) => c.category === category),
    [category],
  );

  const challenge = useMemo(
    () => SQL_GAME_CHALLENGES.find((c) => c.id === selectedId) ?? SQL_GAME_CHALLENGES[0],
    [selectedId],
  );
  const contentLink = SQL_CHALLENGE_CONTENT_LINKS[challenge.id];

  const selectMission = (id: string) => {
    const found = SQL_GAME_CHALLENGES.find((c) => c.id === id);
    if (!found) return;
    setSelectedId(id);
    setSql(found.starterSql);
    setResult(null);
    setShowHint(false);
    setShowSolution(false);
  };

  const insertClause = (clause: string) => {
    onPlaySfx?.('place');
    setSql((prev) => `${prev.trimEnd()}\n${clause}`);
  };

  const handleJudge = () => {
    if(pending.current)return
    const preliminary=judgeSqlSubmission(challenge,sql)
    if(!preliminary.passed){publish(preliminary);return}
    const worker=new Worker(new URL('../engine/sql.worker.ts',import.meta.url),{type:'module'})
    pending.current=worker
    setRunning(true)
    const timeout=window.setTimeout(()=>finish(null),10000)
    function finish(verdict:SqlJudgeResult|null){
      clearTimeout(timeout)
      if(pending.current!==worker)return
      worker.terminate()
      pending.current=null
      setRunning(false)
      if(verdict)publish(verdict)
      else setResult({...preliminary,passed:false,score:0,grade:'C',warnings:['SQLite unavailable or timed out. No score recorded.']})
    }
    worker.onmessage=e=>finish(e.data)
    worker.onerror=()=>finish(null)
    worker.postMessage({challenge,sql})
  }
  const publish=(verdict:SqlJudgeResult)=>{

    setResult(verdict);
    onAttempt?.(challenge.id,verdict.passed);
    if (verdict.passed) {
      onPlaySfx?.('clear');
      onChallengeCleared(challenge.id, verdict.score);
    } else {
      onPlaySfx?.('error');
    }
  };

  return (
    <div className="space-y-5">
      {/* Category filter + progress */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-slate-700 tabular-nums dark:text-slate-300">
          <Database className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          {clearedIds.length} / {SQL_GAME_CHALLENGES.length} SQL Missions Cleared
        </div>
      </div>

      {/* Mission grid */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleChallenges.map((item) => {
          const active = item.id === challenge.id;
          const cleared = clearedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectMission(item.id)}
              className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
                active
                  ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600 dark:border-indigo-500 dark:bg-indigo-950/40'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-indigo-700 dark:text-indigo-400">
                  #{item.number} · {item.category}
                </span>
                {cleared ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    DONE
                  </span>
                ) : (
                  <span className="font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    {item.difficulty}
                  </span>
                )}
              </div>
              <span className="mt-1.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                {item.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Workbench */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Prompt + Live Schema & Sample Rows */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold uppercase text-indigo-700 dark:text-indigo-400">
                {challenge.category} · {challenge.difficulty}
              </span>
              {contentLink && onNavigateContent && (
                <button
                  type="button"
                  onClick={() => onNavigateContent(contentLink)}
                  title={contentLink.summary}
                  className="inline-flex items-center gap-1 rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200 whitespace-nowrap"
                >
                  <BookOpen className="h-3 w-3" aria-hidden="true" />
                  Read {contentLink.label}
                </button>
              )}
            </div>
            <h3 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
              {challenge.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {challenge.prompt.split('`').map((part, idx) =>
                idx % 2 === 1 ? (
                  <code
                    key={idx}
                    className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-indigo-700 dark:bg-slate-800 dark:text-indigo-300"
                  >
                    {part}
                  </code>
                ) : (
                  part
                ),
              )}
            </p>
            <p className="mt-2 rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-white">Why it matters: </strong>
              {challenge.goalSummary}
            </p>
          </div>

          {challenge.tables.map((tbl) => (
            <div
              key={tbl.name}
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                TABLE {tbl.name}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tbl.columns.map((col) => (
                  <span
                    key={col.name}
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {col.name}: {col.type}
                    {col.key ? ` (${col.key})` : ''}
                  </span>
                ))}
              </div>
              {tbl.rows.length > 0 && (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full border-collapse text-left font-mono text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400">
                        {Object.keys(tbl.rows[0]).map((k) => (
                          <th key={k} className="px-2 py-1 font-semibold">
                            {k}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tbl.rows.map((row, idx) => (
                        <tr
                          key={idx}
                          className="border-b border-slate-100 last:border-0 dark:border-slate-800"
                        >
                          {Object.keys(tbl.rows[0]).map((k) => (
                            <td key={k} className="px-2 py-1 text-slate-800 tabular-nums dark:text-slate-200">
                              {row[k] === null ? 'NULL' : String(row[k])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Right: Clause Builder + SQL Editor + Judge Results */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                Quick-Insert Clause Blocks
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                >
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                  Hint
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSql(challenge.starterSql);
                    setResult(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </button>
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {challenge.clauseBlocks.map((clause) => (
                <button
                  key={clause}
                  type="button"
                  onClick={() => insertClause(clause)}
                  className="rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-800 hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500"
                >
                  + {clause}
                </button>
              ))}
            </div>

            {showHint && (
              <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200">
                {challenge.hints.map((h) => (
                  <p key={h}>{h}</p>
                ))}
              </div>
            )}

            <p className="text-xs">Use one SQLite statement. The judge checks required clauses first, then runs the statement on disposable fixtures. Other equivalent syntax may fail the clause checks.</p>
            <label htmlFor="sql-editor-textarea" className="sr-only">
              SQL Query Editor
            </label>
            <textarea
              id="sql-editor-textarea"
              value={sql}
              onChange={(e) => setSql(e.target.value)}
              rows={8}
              spellCheck={false}
              className="mt-3 w-full rounded-xl border border-slate-300 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-emerald-300 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowSolution((s) => !s)}
                className="text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-400"
              >
                {showSolution ? 'Hide Reference SQL' : 'Compare Reference SQL'}
              </button>
              <button
                type="button"
                disabled={running} onClick={handleJudge}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                {running?'Checking SQLite…':'Run SQL Judge'}
              </button>
            </div>

            {showSolution && (
              <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-900 p-3 font-mono text-[11px] text-sky-300 dark:border-slate-700">
                {challenge.optimalSql}
              </pre>
            )}
          </div>

          {result && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5 dark:border-slate-700">
                <span
                  className={`font-display text-sm font-bold ${
                    result.passed
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {result.passed ? 'SQLite fixture checks passed' : 'NEEDS REFINEMENT'}
                </span>
                <span className="font-mono text-xs font-bold text-slate-800 tabular-nums dark:text-slate-100">
                  Grade {result.grade} · {result.score} pts
                </span>
              </div>

              {result.warnings.map((w) => (
                <div
                  key={w}
                  role="alert"
                  className="mt-3 flex items-start gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{w}</span>
                </div>
              ))}

              <div className="mt-3 space-y-2">
                {result.checks.map((c) => (
                  <div
                    key={c.label}
                    className={`flex items-start justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                      c.passed
                        ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                        : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">{c.label}</div>
                      <div className="text-slate-600 dark:text-slate-300">{c.message}</div>
                    </div>
                    {c.passed ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                    )}
                  </div>
                ))}
              </div>

              {result.expectedHeaders && result.expectedRows && (
                <div className="mt-4">
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {result.resultRows ? 'SQLite result on the displayed fixture' : 'Expected Output Preview'}
                  </div>
                  <div className="mt-2 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
                    <table className="w-full border-collapse text-left font-mono text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {result.expectedHeaders.map((h) => (
                            <th key={h} className="px-3 py-1.5 font-bold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(result.resultRows??result.expectedRows).map((row, idx) => (
                          <tr
                            key={idx}
                            className="border-b border-slate-100 last:border-0 dark:border-slate-800"
                          >
                            {row.map((cell, ci) => (
                              <td
                                key={ci}
                                className="px-3 py-1.5 text-slate-900 tabular-nums dark:text-slate-100"
                              >
                                {cell === null ? 'NULL' : String(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                <strong className="text-slate-900 dark:text-white">Takeaway: </strong>
                {challenge.explanation}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
