import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Flame,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { QUIZ_BLITZ_QUESTIONS } from '../data/quizQuestions';
import { QUIZ_DOMAIN_CONTENT_LINKS, type ContentLinkTarget } from '../data/contentGameLinks';
import type { QuizDomain } from '../types';

interface QuizBlitzModeProps {
  bestScore: number;
  initialDomain?: 'ALL' | QuizDomain;
  onFinishRun: (score: number) => void;
  onNavigateContent?: (target: ContentLinkTarget) => void;
  onPlaySfx?: (kind: 'place' | 'error' | 'clear') => void;
}

const DOMAINS: Array<'ALL' | QuizDomain> = ['ALL', 'DSA', 'System Design', 'SQL & DB'];

export function QuizBlitzMode({
  bestScore,
  initialDomain,
  onFinishRun,
  onNavigateContent,
  onPlaySfx,
}: QuizBlitzModeProps) {
  const [domain, setDomain] = useState<'ALL' | QuizDomain>(initialDomain ?? 'ALL');
  const [qIdx, setQIdx] = useState(0);
  const [chosenIdx, setChosenIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const deck = useMemo(
    () => (domain === 'ALL' ? QUIZ_BLITZ_QUESTIONS : QUIZ_BLITZ_QUESTIONS.filter((q) => q.domain === domain)),
    [domain],
  );

  const current = deck[Math.min(qIdx, deck.length - 1)];

  const resetRun = (nextDomain: 'ALL' | QuizDomain = domain) => {
    setDomain(nextDomain);
    setQIdx(0);
    setChosenIdx(null);
    setScore(0);
    setStreak(0);
    setCorrectCount(0);
    setFinished(false);
  };

  useEffect(() => {
    if (initialDomain) {
      resetRun(initialDomain);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDomain]);

  const activeContentLink = QUIZ_DOMAIN_CONTENT_LINKS[domain];

  const handleAnswer = (idx: number) => {
    if (chosenIdx !== null || finished) return;
    setChosenIdx(idx);
    const isCorrect = idx === current.correctIndex;
    if (isCorrect) {
      const nextStreak = streak + 1;
      const gain = 100 + Math.min(80, (nextStreak - 1) * 20);
      setStreak(nextStreak);
      setScore((s) => s + gain);
      setCorrectCount((c) => c + 1);
      onPlaySfx?.('clear');
    } else {
      setStreak(0);
      onPlaySfx?.('error');
    }
  };

  const handleNext = () => {
    if (qIdx >= deck.length - 1) {
      setFinished(true);
      onFinishRun(score);
      return;
    }
    setQIdx((i) => i + 1);
    setChosenIdx(null);
  };

  return (
    <div className="space-y-5">
      {/* Header / Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {DOMAINS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => resetRun(d)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                domain === d
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs font-bold tabular-nums">
          {onNavigateContent && (
            <button
              type="button"
              onClick={() => onNavigateContent(activeContentLink)}
              title={activeContentLink.summary}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1.5 font-sans text-xs font-semibold text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200 whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Read {domain === 'ALL' ? 'Notes' : `${domain} Guide`}
            </button>
          )}
          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
            <Flame className="h-4 w-4" aria-hidden="true" />
            Streak {streak}
          </span>
          <span className="text-slate-900 dark:text-white">Score {score}</span>
          <span className="text-slate-500 dark:text-slate-400">Best {bestScore}</span>
        </div>
      </div>

      {finished ? (
        <div className="mx-auto max-w-xl rounded-2xl border border-emerald-300 bg-white p-8 text-center shadow-sm dark:border-emerald-800 dark:bg-slate-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
            <Trophy className="h-7 w-7" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Quiz Blitz Complete!
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {correctCount} of {deck.length} correct in {domain} mode
          </p>
          <div className="mt-5 font-mono text-4xl font-extrabold text-indigo-600 tabular-nums dark:text-indigo-400">
            {score} pts
          </div>
          {score >= 800 && (
            <p className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              800+ milestone hit — Quiz Blitz Champion badge unlocked!
            </p>
          )}
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => resetRun(domain)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Play Again
            </button>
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

          <h3 className="mt-5 font-display text-xl font-bold leading-snug text-slate-900 dark:text-white">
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
                  key={opt}
                  type="button"
                  onClick={() => handleAnswer(idx)}
                  disabled={revealed}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition ${style}`}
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
            <div className="mt-5 flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/70 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                <strong className="text-slate-900 dark:text-white">
                  {chosenIdx === current.correctIndex ? 'Correct! ' : 'Not quite. '}
                </strong>
                {current.explanation}
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                {qIdx >= deck.length - 1 ? 'Finish Run' : 'Next Question'}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
