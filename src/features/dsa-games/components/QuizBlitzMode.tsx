import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Flame,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  buildFullAppQuizDeck,
  pickRelatedArcadeChallengeId,
  pickRelatedCrisisScenarioId,
} from '../engine/fullContentGameBuilder';
import {
  QUIZ_DOMAIN_CONTENT_LINKS,
  type ContentLinkTarget,
  type GameLaunchTarget,
} from '../data/contentGameLinks';
import type { TopView } from '../../../store/usePatternForgeStore';
import type { QuizDomain } from '../types';

interface QuizBlitzModeProps {
  focusId?:string;
  onAttempt?:(id:string,passed:boolean)=>void;
  bestScore: number;
  initialDomain?: 'ALL' | QuizDomain;
  onFinishRun: (score: number, clearedRefIds: string[], domain: 'ALL' | QuizDomain) => void;
  onNavigateContent?: (target: ContentLinkTarget) => void;
  onSwitchGame?: (target: GameLaunchTarget) => void;
  onPlaySfx?: (kind: 'place' | 'error' | 'clear') => void;
}

const DOMAINS: Array<'ALL' | QuizDomain> = [
  'ALL',
  'DSA',
  'System Design',
  'Case Studies',
  'SQL & DB',
  'OS Internals',
  'Networking',
  'Cloud & DevOps',
  'OOD & SOLID',
  'AI Engineering',
  'Desi Models',
  'FDE',
];

const ROUND_LENGTHS = [10, 20, 999] as const;

export function QuizBlitzMode({
  onAttempt,focusId,
  bestScore,
  initialDomain,
  onFinishRun,
  onNavigateContent,
  onSwitchGame,
  onPlaySfx,
}: QuizBlitzModeProps) {
  const [domain, setDomain] = useState<'ALL' | QuizDomain>(initialDomain ?? 'ALL');
  const [roundLimit, setRoundLimit] = useState<number>(10);
  const [roundSeed, setRoundSeed] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [chosenIdx, setChosenIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [clearedRefIds, setClearedRefIds] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  const fullDeck = useMemo(() => buildFullAppQuizDeck(), []);

  const deck = useMemo(() => {
    if(focusId)return fullDeck.filter(q=>q.sourceRefId===focusId);
    const filtered = domain === 'ALL' ? fullDeck : fullDeck.filter((q) => q.domain === domain);
    if (filtered.length === 0) return fullDeck.slice(0, 10);
    // Deterministic slice rotation on replay so every round covers fresh questions without Math.random()
    const rotated =
      roundSeed === 0
        ? filtered
        : [...filtered.slice((roundSeed * 7) % filtered.length), ...filtered.slice(0, (roundSeed * 7) % filtered.length)];
    return rotated.slice(0, Math.min(roundLimit, rotated.length));
  }, [fullDeck, domain, roundLimit, roundSeed,focusId]);

  const current = deck[Math.min(qIdx, Math.max(0, deck.length - 1))];

  const resetRun = (nextDomain: 'ALL' | QuizDomain = domain, nextLimit: number = roundLimit, bumpSeed = false) => {
    setDomain(nextDomain);
    setRoundLimit(nextLimit);
    if (bumpSeed) setRoundSeed((s) => s + 1);
    setQIdx(0);
    setChosenIdx(null);
    setScore(0);
    setStreak(0);
    setCorrectCount(0);
    setClearedRefIds([]);
    setFinished(false);
  };

  useEffect(() => {
    if (initialDomain) {
      resetRun(initialDomain, roundLimit, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDomain]);

  const activeContentLink = QUIZ_DOMAIN_CONTENT_LINKS[domain];

  const handleAnswer = (idx: number) => {
    if (chosenIdx !== null || finished || !current) return;
    setChosenIdx(idx);
    const isCorrect = idx === current.correctIndex;
    onAttempt?.(current.sourceRefId||current.id,isCorrect);
    if (isCorrect) {
      const nextStreak = streak + 1;
      const gain = 100 + Math.min(80, (nextStreak - 1) * 20);
      setStreak(nextStreak);
      setScore((s) => s + gain);
      setCorrectCount((c) => c + 1);
      if (current.sourceRefId) {
        setClearedRefIds((prev) => (prev.includes(current.sourceRefId!) ? prev : [...prev, current.sourceRefId!]));
      }
      onPlaySfx?.('clear');
    } else {
      setStreak(0);
      onPlaySfx?.('error');
    }
  };

  const handleNext = () => {
    if (qIdx >= deck.length - 1) {
      setFinished(true);
      onFinishRun(score, clearedRefIds, domain);
      return;
    }
    setQIdx((i) => i + 1);
    setChosenIdx(null);
  };

  const currentSwitchTarget: GameLaunchTarget | null = useMemo(() => {
    if (!current) return null;
    if (current.domain === 'DSA') {
      return {
        mode: 'arcade',
        challengeId: pickRelatedArcadeChallengeId(`${current.prompt} ${current.explanation}`),
        stage: 'foundation',
      };
    }
    if (current.domain === 'SQL & DB') {
      return {
        mode: 'sql',
        sqlId: /index|b\+?tree|esr/i.test(`${current.prompt} ${current.explanation}`)
          ? 'sql-ddl-composite-index'
          : /window|rank/i.test(`${current.prompt} ${current.explanation}`)
            ? 'sql-window-top-earner'
            : 'sql-joins-high-spenders',
      };
    }
    return {
      mode: 'system-design',
      scenarioId: pickRelatedCrisisScenarioId(`${current.prompt} ${current.explanation}`),
    };
  }, [current]);

  const domainCount = domain === 'ALL' ? fullDeck.length : fullDeck.filter((q) => q.domain === domain).length;

  return (
    <div className="space-y-5">
      {!focusId && (
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-bold text-slate-900 dark:text-slate-100">
              {fullDeck.length} Free Zero-LLM Questions
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
            <span>All {DOMAINS.length - 1} engineering domains linked to games &amp; study guides</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-xs font-bold tabular-nums">
            <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-950">
              {ROUND_LENGTHS.map((len) => (
                <button
                  key={len}
                  type="button"
                  onClick={() => resetRun(domain, len, false)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                    roundLimit === len
                      ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {len === 999 ? `All (${domainCount})` : `${len} Q`}
                </button>
              ))}
            </div>
            {onNavigateContent && (
              <button
                type="button"
                onClick={() => onNavigateContent(activeContentLink)}
                title={activeContentLink.summary}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1.5 font-sans text-xs font-semibold text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200 whitespace-nowrap"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Read {domain === 'ALL' ? 'Notes' : `${domain}`}
              </button>
            )}
            <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
              <Flame className="h-4 w-4" aria-hidden="true" />
              {streak}
            </span>
            <span className="text-slate-900 dark:text-white">Score {score}</span>
            <span className="text-slate-500 dark:text-slate-400">Best {bestScore}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {DOMAINS.map((d) => {
            const count = d === 'ALL' ? fullDeck.length : fullDeck.filter((q) => q.domain === d).length;
            return (
              <button
                key={d}
                type="button"
                onClick={() => resetRun(d, roundLimit, false)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition whitespace-nowrap ${
                  domain === d
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'
                }`}
              >
                {d} <span className="font-mono opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      )}
      {finished ? (
        <div className="mx-auto max-w-xl rounded-2xl border border-emerald-300 bg-white p-8 text-center shadow-sm dark:border-emerald-800 dark:bg-slate-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
            <Trophy className="h-7 w-7" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Quiz Blitz Complete!
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {correctCount} of {deck.length} correct in {domain} mode · {clearedRefIds.length} topics marked mastered
          </p>
          <div className="mt-5 font-mono text-4xl font-extrabold text-indigo-600 tabular-nums dark:text-indigo-400">
            {score} pts
          </div>
          {score >= 800 && (
            <p className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              800+ milestone hit — Quiz Blitz Champion badge unlocked!
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => resetRun(domain, roundLimit, true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Next Round
            </button>
            {onSwitchGame && (
              <button
                type="button"
                onClick={() => onSwitchGame({ mode: 'mastery' })}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-800 hover:border-indigo-500 dark:border-slate-700 dark:text-slate-200"
              >
                Full Mastery Hub
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-mono text-indigo-700 dark:text-indigo-400">
              <BrainCircuit className="h-4 w-4" aria-hidden="true" />
              {current.domain} · {current.difficulty}
            </span>
            <span className="font-mono tabular-nums">
              Question {qIdx + 1} / {deck.length}
            </span>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${Math.round(((qIdx + (chosenIdx !== null ? 1 : 0)) / deck.length) * 100)}%` }}
            />
          </div>

          <h3 className="mt-5 font-display text-lg font-bold leading-snug text-slate-900 dark:text-white sm:text-xl">
            {current.prompt}
          </h3>

          <div className="mt-5 grid gap-3">
            {current.options.map((opt, idx) => {
              const revealed = chosenIdx !== null;
              const isCorrect = idx === current.correctIndex;
              const isPicked = idx === chosenIdx;
              const style = revealed
                ? isCorrect
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100'
                  : isPicked
                    ? 'border-rose-500 bg-rose-50 text-rose-950 dark:bg-rose-950/40 dark:text-rose-100'
                    : 'border-slate-200 bg-slate-50 text-slate-500 opacity-70 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500'
                : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-indigo-400 hover:bg-indigo-50/60 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:border-indigo-500';

              return (
                <button
                  key={`${current.id}-${idx}`}
                  type="button"
                  onClick={() => handleAnswer(idx)}
                  disabled={revealed}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${style}`}
                >
                  <span>{opt}</span>
                  {revealed && isCorrect && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  )}
                  {revealed && isPicked && !isCorrect && (
                    <XCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {chosenIdx !== null && (
            <div className="mt-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                <strong className="text-slate-900 dark:text-white">Verified Explanation: </strong>
                {current.explanation}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {onNavigateContent && current.contentView && (
                    <button
                      type="button"
                      onClick={() =>
                        onNavigateContent({
                          view: current.contentView as Exclude<TopView, 'dsa-games'>,
                          label: current.contentLabel || current.domain,
                          summary: current.explanation,
                          subSection: current.contentSubSection,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      Read Concept
                    </button>
                  )}
                  {onSwitchGame && currentSwitchTarget && (
                    <button
                      type="button"
                      onClick={() => onSwitchGame(currentSwitchTarget)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                    >
                      Switch to {currentSwitchTarget.mode === 'arcade' ? 'Arcade' : currentSwitchTarget.mode === 'sql' ? 'SQL Arena' : 'Crisis Sim'}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  {qIdx >= deck.length - 1 ? 'Finish Round' : 'Next Question'}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
