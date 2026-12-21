import {starter,type Language} from '../engine/languageJudge';
import { BrainDrill } from './BrainDrill';
import { InterviewGames } from './InterviewGames';
import { SQL_GAME_CHALLENGES } from '../data/sqlChallenges';
import { AdvancedLab } from './AdvancedLab';
import { Coach } from './Coach';
import {quizTopic,destination,missions,observe,parseProfile,profileKey,type Evidence} from '../engine/coach';
import { ReasoningLab } from './ReasoningLab';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Box,
  BrainCircuit,
  CheckCircle2,
  Code2,
  Database,
  Flame,
  Gamepad2,
  Globe,
  Layers,
  Play,
  Puzzle,
  RotateCcw,
  Server,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DSA_GAME_CHALLENGES } from '../data/challenges';
import { BADGES_CATALOG, evaluateUnlockedBadges } from '../data/badges';
import { ALL_SYSTEM_CRISIS_SCENARIOS } from '../data/allSystemDesignScenarios';
import { buildFullAppQuizDeck } from '../engine/fullContentGameBuilder';
import {
  getContentLinkForChallenge,
  type ContentLinkTarget,
  type GameLaunchTarget,
} from '../data/contentGameLinks';
import type {
  DsaGameChallenge,
  DsaGamesPersistedState,
  GameModeId,
  GameShellState,
  GameTier,
  QuizDomain,
  ScoreBreakdown,
  StageId,
  SubmissionResult,
} from '../types';
import {
  applyChallengeCompletion,
  getLevelFromXp,
  loadGameState,
  saveGameState,
} from '../engine/scoring';
import { gameSfx } from '../engine/soundEffects';
import { FoundationPuzzleStage } from './FoundationPuzzleStage';
import { PatternPipelineStage } from './PatternPipelineStage';
import { CodeJudgeStage } from './CodeJudgeStage';
import { BadgesGalleryView } from './BadgesGalleryView';
import { BadgeIcon } from './BadgeIcon';
import { AlgoVisualizer2D3D } from './AlgoVisualizer2D3D';
import { ImportProblemModal } from './ImportProblemModal';
import { SystemDesignCrisisGame } from './SystemDesignCrisisGame';
import { SqlArenaGame } from './SqlArenaGame';
import { QuizBlitzMode } from './QuizBlitzMode';
import { MasteryMatrixView } from './MasteryMatrixView';

const MODE_TABS: Array<{ id: GameModeId; label: string; icon: typeof Gamepad2 }> = [
  { id: 'arcade', label: 'DSA Arcade', icon: Gamepad2 },
  { id: 'brain', label: 'Brain Drill', icon: BrainCircuit },
  { id: 'coach',label:'Learning Coach',icon:BrainCircuit },
  { id: 'interview-games', label: 'Interview Games', icon: Puzzle },
  {id:'advanced',label:'Advanced Lab',icon:Code2},
  { id: 'reasoning', label: 'Reasoning Lab', icon: Puzzle },
  { id: 'system-design', label: `System Design Crisis (${ALL_SYSTEM_CRISIS_SCENARIOS.length})`, icon: Server },
  { id: 'sql', label: 'SQL Arena (6)', icon: Database },
  { id: 'quiz', label: `Quiz Blitz (${buildFullAppQuizDeck().length})`, icon: BrainCircuit },
  { id: 'mastery', label: 'Full App Mastery', icon: Layers },
];

const TIER_FILTERS: Array<{ id: 'all' | GameTier | 'custom'; label: string }> = [
  { id: 'all', label: 'All Missions' },
  { id: 'foundations', label: 'Foundations' },
  { id: 'patterns', label: 'Core Patterns' },
  { id: 'mastery', label: 'Mastery' },
  { id: 'custom', label: 'Web Imported' },
];

const STAGE_ORDER: Array<{ id: StageId; label: string; icon: typeof Puzzle }> = [
  { id: 'foundation', label: '1. Foundation', icon: Puzzle },
  { id: 'pipeline', label: '2. Pipeline', icon: Layers },
  { id: 'code', label: '3. Code Judge', icon: Code2 },
];

function gradeBadgeClass(grade: string): string {
  switch (grade) {
    case 'S':
      return 'bg-amber-500 text-slate-950';
    case 'A':
      return 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950';
    case 'B':
      return 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950';
    default:
      return 'bg-slate-600 text-white dark:bg-slate-700';
  }
}

export function DsaGamesStudio({
  onNavigateContent,
  launchTarget,
  onConsumeLaunchTarget,
  accountId,
  standaloneMode = false,
}: {
  onNavigateContent?: (target: ContentLinkTarget) => void;
  launchTarget?: GameLaunchTarget | null;
  onConsumeLaunchTarget?: () => void;
  accountId?: string;
  standaloneMode?: boolean;
} = {}) {
  const [gameState, setGameState] = useState<DsaGamesPersistedState>(() =>
    loadGameState(typeof window !== 'undefined' ? window.localStorage : null),
  );
  const coachKey = accountId ? profileKey + ':' + accountId : profileKey;
  const [profile,setProfile]=useState(()=>{
    try{return parseProfile(localStorage.getItem(coachKey))}catch{return {}}
  })
  const [temporary,setTemporary]=useState(false)
  useEffect(()=>{
    try{localStorage.setItem(coachKey,JSON.stringify(profile))}catch{setTemporary(true)}
  },[profile,coachKey])
  const [guided,setGuided]=useState<{id:string;mission?:string}>()
  const [coachId,setCoachId]=useState<string>()
  function record(id:string,scores:Evidence){
    const now=Date.now()
    setProfile(prev=>observe(prev,id,scores,now))
  }
  function recordMission(mission:string,scores:Evidence,passed:boolean){
    const linked=guided?.mission===mission
    record(linked?guided.id:missions[mission],scores)
    if(linked&&passed)finishGuided()
  }
  function finishGuided(){
    setCoachId(guided?.id)
    setGuided(undefined)
    setActiveMode('coach')
    setShellState('title')
  }
  function launch(id:string,n:number){
    const target=destination(id,n)
    applyLaunchTarget(target)
    setGuided({id,mission:target.challengeId||target.sqlId||target.scenarioId})
    if(target.mode==='arcade'){
      setFoundationCleared(false)
      setPipelineCleared(false)
      setShowStageViz(true)
    }
  }
  const [reasoningId, setReasoningId] = useState<string>();
  const [activeMode, setActiveMode] = useState<GameModeId>('arcade');
  const [linkedScenarioId, setLinkedScenarioId] = useState<string | undefined>(undefined);
  const [linkedSqlId, setLinkedSqlId] = useState<string | undefined>(undefined);
  const [focusId,setFocusId]=useState<string>();
  const [linkedQuizDomain, setLinkedQuizDomain] = useState<'ALL' | QuizDomain | undefined>(undefined);
  const [importOpen, setImportOpen] = useState(false);
  const [showStageViz, setShowStageViz] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [shellState, setShellState] = useState<GameShellState>('title');
  const [showBadges, setShowBadges] = useState(false);
  const [search,setSearch]=useState('');
  const [limit,setLimit]=useState(18);
  const [language,setLanguage]=useState<Language>('javascript');
  const draftKey=(id:string,lang:Language)=>coachKey+'.draft.'+id+'.'+lang;
  function readDraft(challenge:DsaGameChallenge,lang:Language){
    const fallback=lang==='javascript'?gameState.records[challenge.id]?.savedCode||challenge.starterCode:starter(challenge,lang);
    try{return localStorage.getItem(draftKey(challenge.id,lang))??fallback}catch{return fallback}
  }
  const [tierFilter, setTierFilter] = useState<'all' | GameTier | 'custom'>('all');
  const [activeChallengeId, setActiveChallengeId] = useState<string>(DSA_GAME_CHALLENGES[0].id);
  const [stage, setStage] = useState<StageId>('foundation');

  // Active session progress for the currently open challenge
  const [foundationCleared, setFoundationCleared] = useState(false);
  const [foundationMistakes, setFoundationMistakes] = useState(0);
  const [pipelineCleared, setPipelineCleared] = useState(false);
  const [pipelineMistakes, setPipelineMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [editorCode, setEditorCode] = useState(DSA_GAME_CHALLENGES[0].starterCode);
  const [lastSubmission, setLastSubmission] = useState<SubmissionResult | null>(null);
  const [lastBreakdown, setLastBreakdown] = useState<ScoreBreakdown | null>(null);
  const [newBadgeIds, setNewBadgeIds] = useState<string[]>([]);

  const allChallenges: DsaGameChallenge[] = useMemo(
    () => [...DSA_GAME_CHALLENGES, ...(gameState.customChallenges ?? [])],
    [gameState.customChallenges],
  );

  const activeChallenge: DsaGameChallenge = useMemo(
    () => allChallenges.find((c) => c.id === activeChallengeId) ?? DSA_GAME_CHALLENGES[0],
    [allChallenges, activeChallengeId],
  );

  const pushToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 4200);
  }, []);

  // Sync game state machine to body dataset for testability and clear focus hygiene
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.body.dataset.state = shellState;
    }
    return () => {
      if (typeof document !== 'undefined') {
        delete document.body.dataset.state;
      }
    };
  }, [shellState]);

  // Persist single-player progress in localStorage
  useEffect(() => {
    saveGameState(typeof window !== 'undefined' ? window.localStorage : null, gameState);
  }, [gameState]);

  const startChallenge = useCallback(
    (challenge: DsaGameChallenge, initialStage: StageId = 'foundation') => {
      const existing = gameState.records[challenge.id];
      setActiveChallengeId(challenge.id);
      setStage(initialStage);
      setFoundationCleared(Boolean(existing?.foundationCleared));
      setFoundationMistakes(0);
      setPipelineCleared(Boolean(existing?.pipelineCleared));
      setPipelineMistakes(0);
      setHintsUsed(0);
      setLanguage('javascript');
      setEditorCode(readDraft(challenge,'javascript'));
      setLastSubmission(null);
      setLastBreakdown(null);
      setNewBadgeIds([]);
      setShowBadges(false);
      setShellState('playing');
      if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    },
    [gameState.records],
  );

  const handleContentLink = useCallback(
    (target: ContentLinkTarget) => {
      if (onNavigateContent) {
        onNavigateContent(target);
        return;
      }
      if (standaloneMode) {
        pushToast(`Sign in to open "${target.label}" in the full study workspace.`);
      }
    },
    [onNavigateContent, standaloneMode, pushToast],
  );

  const applyLaunchTarget = useCallback(
    (target: GameLaunchTarget) => {
      const invalid =
        (target.mode === 'arcade' && target.challengeId && !allChallenges.some(c=>c.id===target.challengeId)) ||
        (target.mode === 'sql' && target.sqlId && !SQL_GAME_CHALLENGES.some(c=>c.id===target.sqlId)) ||
        (target.mode === 'system-design' && target.scenarioId && !ALL_SYSTEM_CRISIS_SCENARIOS.some(c=>c.id===target.scenarioId)) ||
        (target.mode === 'quiz' && target.quizDomain && target.quizDomain!=='ALL' && !buildFullAppQuizDeck().some(q=>q.domain===target.quizDomain));
      if(invalid){
        pushToast('This practice link is unavailable. Choose a topic in Full App Mastery.');
        return;
      }
      setShowBadges(false);
      setGuided(undefined);
      setFocusId(target.focusId);
      setActiveMode(target.mode);
      if (target.mode === 'system-design') {
        setLinkedScenarioId(target.scenarioId);
        setShellState('title');
      } else if (target.mode === 'sql') {
        setLinkedSqlId(target.sqlId);
        setShellState('title');
      } else if (target.mode === 'quiz') {
        setLinkedQuizDomain(target.quizDomain);
        setShellState('title');
      } else if (target.challengeId) {
        const found = allChallenges.find((c) => c.id === target.challengeId);
        if (found) {
          startChallenge(found, target.stage ?? 'foundation');
        }
      } else {
        setShellState('title');
      }
    },
    [allChallenges, startChallenge, pushToast],
  );

  // Consume deep-link launch targets triggered from content pages or Global Search
  useEffect(() => {
    if (!launchTarget) return;
    applyLaunchTarget(launchTarget);
    onConsumeLaunchTarget?.();
  }, [launchTarget, applyLaunchTarget, onConsumeLaunchTarget]);

  // Support URL query deep-links (?mode=...&challenge=...&stage=...&scenario=...&sql=...&quiz=...&autostart=1)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const modeParam = params.get('mode');
    const challengeParam = params.get('challenge');
    const stageParam = params.get('stage');
    const scenarioParam = params.get('scenario');
    const sqlParam = params.get('sql');
    const quizParam = params.get('quiz');
    if (
      modeParam === 'system-design' ||
      modeParam === 'sql' ||
      modeParam === 'quiz' ||
      modeParam === 'arcade' ||
      modeParam === 'interview-games' ||
      modeParam === 'brain' ||
      modeParam === 'advanced' ||
      modeParam === 'mastery'
    ) {
      applyLaunchTarget({
        mode: modeParam,
        challengeId: challengeParam || undefined,
        stage:
          stageParam === 'foundation' || stageParam === 'pipeline' || stageParam === 'code'
            ? stageParam
            : undefined,
        scenarioId: scenarioParam || undefined,
        sqlId: sqlParam || undefined,
        quizDomain: quizParam ? (quizParam as 'ALL' | QuizDomain) : undefined,
      });
      return;
    }
    if (challengeParam) {
      applyLaunchTarget({
        mode: 'arcade',
        challengeId: challengeParam,
        stage:
          stageParam === 'foundation' || stageParam === 'pipeline' || stageParam === 'code'
            ? stageParam
            : 'foundation',
      });
      return;
    }
    if (params.get('autostart') === '1') {
      const nextUnsolved =
        DSA_GAME_CHALLENGES.find((c) => !gameState.records[c.id]?.completed) ??
        DSA_GAME_CHALLENGES[0];
      startChallenge(nextUnsolved, 'foundation');
    }
    // Intentionally run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Enter/Space shortcut on Title screen launches next unsolved challenge
  useEffect(() => {
    if (shellState !== 'title' || showBadges || activeMode !== 'arcade') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Enter') {
        const nextUnsolved =
          DSA_GAME_CHALLENGES.find((c) => !gameState.records[c.id]?.completed) ??
          DSA_GAME_CHALLENGES[0];
        startChallenge(nextUnsolved, 'foundation');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shellState, showBadges, activeMode, gameState.records, startChallenge]);

  const builtinCompletedCount = useMemo(
    () => DSA_GAME_CHALLENGES.filter((c) => gameState.records[c.id]?.completed).length,
    [gameState.records],
  );
  const completedCount = useMemo(
    () => allChallenges.filter((c) => gameState.records[c.id]?.completed).length,
    [allChallenges, gameState.records],
  );
  const activeContentLink = useMemo(
    () => getContentLinkForChallenge(activeChallenge),
    [activeChallenge],
  );

  const levelInfo = useMemo(() => getLevelFromXp(gameState.xp), [gameState.xp]);

  const filteredChallenges = useMemo(() => {
    const q=search.trim().toLowerCase();
    return allChallenges.filter(c=>(tierFilter==='all'||(tierFilter==='custom'?!!c.sourceMeta:c.tier===tierFilter))&&
      (!q||String(c.number)===q||[c.title,c.pattern,c.topic,c.difficulty].join(' ').toLowerCase().includes(q)));
  }, [allChallenges, search, tierFilter]);

  const nextUnsolvedChallenge = useMemo(
    () =>
      allChallenges.find((c) => !gameState.records[c.id]?.completed) ??
      DSA_GAME_CHALLENGES[0],
    [allChallenges, gameState.records],
  );

  const handleJudgedSubmission = (result: SubmissionResult, codeSnapshot: string,sampleOnly:boolean) => {
    setLastSubmission(result);
    if (sampleOnly || result.totalCount < activeChallenge.testCases.length) {
      // Sample run only: save draft without overwriting mission score/streak
      setGameState((prev) => {
        const cur = prev.records[activeChallenge.id];
        return {
          ...prev,
          records: {
            ...prev.records,
            [activeChallenge.id]: {
              challengeId: activeChallenge.id,
              completed: Boolean(cur?.completed),
              bestScore: cur?.bestScore ?? 0,
              bestGrade: cur?.bestGrade ?? 'C',
              foundationCleared: Boolean(cur?.foundationCleared || foundationCleared),
              foundationMistakes: cur?.foundationMistakes ?? foundationMistakes,
              pipelineCleared: Boolean(cur?.pipelineCleared || pipelineCleared),
              pipelineMistakes: cur?.pipelineMistakes ?? pipelineMistakes,
              codePassed: Boolean(cur?.codePassed),
              bestTimeComplexity: cur?.bestTimeComplexity ?? null,
              bestSpaceComplexity: cur?.bestSpaceComplexity ?? null,
              hintsUsed: cur?.hintsUsed ?? hintsUsed,
              attempts: cur?.attempts ?? 0,
              savedCode: language==='javascript'?codeSnapshot:readDraft(activeChallenge,'javascript'),
              lastPlayedAt: new Date().toISOString(),
            },
          },
        };
      });
      return;
    }

    recordMission(activeChallenge.id,{
       Code:Math.round(100*result.passedCount/Math.max(1,result.totalCount)),
       ...(result.ok&&!result.complexity.unmeasured?{Efficiency:50*(Number(result.complexity.timeOptimal)+Number(result.complexity.spaceOptimal))}:{})
    },result.ok)
    const { nextState, breakdown, newlyUnlockedBadgeIds } = applyChallengeCompletion({
      state: gameState,
      challenge: activeChallenge,
      challenges: DSA_GAME_CHALLENGES,
      foundationCleared,
      foundationMistakes,
      pipelineCleared,
      pipelineMistakes,
      codePassed: result.ok,
      passedCount: result.passedCount,
      totalCount: result.totalCount,
      complexity: result.complexity,
      hintsUsed,
      savedCode: language==='javascript'?codeSnapshot:readDraft(activeChallenge,'javascript'),
    });

    setGameState(nextState);
    setLastBreakdown(breakdown);
    setNewBadgeIds(newlyUnlockedBadgeIds);

    if (newlyUnlockedBadgeIds.length > 0) {
      gameSfx.badge(gameState.muted);
    }
    if (result.ok && !guided) {
      setShellState('gameover');
    }
  };

  const handleToggleMute = () => {
    setGameState((prev) => ({ ...prev, muted: !prev.muted }));
  };

  const handleNextMission = () => {
    const idx = allChallenges.findIndex((c) => c.id === activeChallenge.id);
    const next = allChallenges[(idx + 1) % allChallenges.length];
    startChallenge(next, 'foundation');
  };

  const applyBonusStateUpdate = useCallback(
    (updater: (prev: DsaGamesPersistedState) => DsaGamesPersistedState, label: string) => {
      setGameState((prev) => {
        const updated = updater(prev);
        const allBadges = evaluateUnlockedBadges(updated, DSA_GAME_CHALLENGES);
        const prevSet = new Set(prev.unlockedBadgeIds);
        const newly = allBadges.filter((id) => !prevSet.has(id));
        if (newly.length > 0) {
          gameSfx.badge(prev.muted);
          const firstTitle = BADGES_CATALOG.find((b) => b.id === newly[0])?.title ?? newly[0];
          pushToast(`${label} · Unlocked Badge: ${firstTitle}!`);
        } else {
          pushToast(label);
        }
        return { ...updated, unlockedBadgeIds: allBadges };
      });
    },
    [pushToast],
  );

  const handleImportedProblem = (imported: DsaGameChallenge) => {
    const numbered: DsaGameChallenge = {
      ...imported,
      number: DSA_GAME_CHALLENGES.length + (gameState.customChallenges?.length ?? 0) + 1,
    };
    applyBonusStateUpdate(
      (prev) => ({
        ...prev,
        xp: prev.xp + 120,
        customChallenges: [...(prev.customChallenges ?? []), numbered],
      }),
      `Imported "${numbered.title}" (+120 XP)`,
    );
    setGuided(undefined);
    setActiveMode('arcade');
    startChallenge(numbered, 'foundation');
  };

  const handleDeleteCustom = (id: string) => {
    setGameState((prev) => ({
      ...prev,
      customChallenges: (prev.customChallenges ?? []).filter((c) => c.id !== id),
    }));
  };

  const handleSdCleared = (scenarioId: string, score: number) => {
    applyBonusStateUpdate((prev) => {
      const existing = prev.sdClearedIds ?? [];
      const firstTime = !existing.includes(scenarioId);
      return {
        ...prev,
        sdClearedIds: firstTime ? [...existing, scenarioId] : existing,
        totalScore: prev.totalScore + (firstTime ? score : 0),
        xp: prev.xp + (firstTime ? 220 : 40),
      };
    }, `System crisis stabilized (+${score} pts)`);
  };

  const handleSqlCleared = (challengeId: string, score: number) => {
    applyBonusStateUpdate((prev) => {
      const existing = prev.sqlClearedIds ?? [];
      const firstTime = !existing.includes(challengeId);
      return {
        ...prev,
        sqlClearedIds: firstTime ? [...existing, challengeId] : existing,
        totalScore: prev.totalScore + (firstTime ? score : 0),
        xp: prev.xp + (firstTime ? 160 : 30),
      };
    }, `SQLite fixture checks passed`);
  };

  const handleQuizFinish = (score: number, clearedRefIds: string[], domain: 'ALL' | QuizDomain) => {
    applyBonusStateUpdate(
      (prev) => {

        const prevDomains = new Set(prev.quizDomainsCleared ?? []);
        if (!focusId && clearedRefIds.length > 0 && domain !== 'ALL') {
          prevDomains.add(domain);
        }
        return {
          ...prev,
          quizBestScore: Math.max(prev.quizBestScore ?? 0, score),
          quizDomainsCleared: Array.from(prevDomains),
          totalScore: prev.totalScore + (score > (prev.quizBestScore ?? 0) ? score - (prev.quizBestScore ?? 0) : 0),
          xp: prev.xp + Math.round(score * 0.2),
        };
      },
      `Quiz Blitz finished (${score} pts · ${clearedRefIds.length} answers correct)`,
    );
  };

  const handleToggleMastered = (topicId: string) => {
    applyBonusStateUpdate(
      (prev) => {
        const cur = new Set(prev.masteredTopicIds ?? []);
        if (cur.has(topicId)) cur.delete(topicId);
        else cur.add(topicId);
        return { ...prev, masteredTopicIds: Array.from(cur) };
      },
      'Updated mastery progress',
    );
  };

  const handleSharedSfx = (kind: 'place' | 'error' | 'clear' | 'submit') => {
    if (kind === 'error') gameSfx.trap(gameState.muted);
    else if (kind === 'clear') gameSfx.stageClear(gameState.muted);
    else gameSfx.correct(gameState.muted);
  };

  if (showBadges) {
    return (
      <BadgesGalleryView
        unlockedBadgeIds={gameState.unlockedBadgeIds}
        onBack={() => setShowBadges(false)}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Unified Compact HUD / Stats Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3 min-w-0">
          {shellState !== 'title' ? (
            <button
              type="button"
              onClick={() => {setGuided(undefined);setShellState('title')}}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:border-sky-500 hover:text-slate-950 dark:border-slate-700 dark:text-slate-200 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Arcade
            </button>
          ) : (
            <svg
              viewBox="0 0 36 36"
              className="h-9 w-9 shrink-0"
              aria-hidden="true"
            >
              <rect width="36" height="36" rx="9" fill="#0F172A" />
              <path
                d="M10 22l5-10 5 10M12 19h6"
                stroke="#38BDF8"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <circle cx="25.5" cy="14" r="3" fill="#10B981" />
              <path
                d="M23 23h5"
                stroke="#F59E0B"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          )}
          <div className="min-w-0">
            <h1 className="font-display text-lg font-bold leading-tight text-slate-900 dark:text-slate-100 truncate">
              {shellState === 'title' ? 'AlgoForge Arcade' : `#${activeChallenge.number} ${activeChallenge.title}`}
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
              {shellState === 'title'
                ? `Level ${levelInfo.level} ${levelInfo.title} · ${builtinCompletedCount}/${DSA_GAME_CHALLENGES.length} Core Missions Cleared`
                : `${activeChallenge.pattern} · Target ${activeChallenge.targetTime} time / ${activeChallenge.targetSpace} space`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Score
              </div>
              <div className="font-display text-lg font-bold leading-none tabular-nums text-slate-900 dark:text-slate-100">
                {gameState.totalScore.toLocaleString()}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Streak
              </div>
              <div className="inline-flex items-center gap-1 font-display text-lg font-bold leading-none tabular-nums text-amber-600 dark:text-amber-400">
                <Flame className="h-4 w-4" aria-hidden="true" />
                {gameState.currentStreak}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowBadges(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 text-xs font-bold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200 whitespace-nowrap shrink-0"
            >
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              Badges {gameState.unlockedBadgeIds.length}/{BADGES_CATALOG.length}
            </button>
          </div>
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={gameState.muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:text-white"
          >
            {gameState.muted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Multi-Mode Engine Switcher */}
      <nav
        aria-label="Game Engine Modes"
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap gap-1.5">
          {MODE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setGuided(undefined);setCoachId(undefined);
                  setFocusId(undefined);setLinkedQuizDomain(undefined);
                  setActiveMode(tab.id);
                  if (tab.id === 'reasoning') setReasoningId(undefined);
                  if (tab.id !== 'arcade') setShellState('title');
                }}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition whitespace-nowrap ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setImportOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-indigo-300 bg-indigo-50 px-3 text-xs font-bold text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200 whitespace-nowrap"
        >
          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
          Import Problem from Web
        </button>
      </nav>

      {toastMsg && (
        <div
          role="status"
          className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
        >
          {toastMsg}
        </div>
      )}

      {temporary&&<p role="status">Coach scores are available for this session only.</p>}
      {guided&&<button className="rounded-lg border p-2 text-sm" onClick={finishGuided}>Return to coach</button>}
      {activeMode === 'brain' && (
        <BrainDrill accountId={accountId} profile={profile} record={record}
          review={(id) => {setCoachId(id);setActiveMode('coach')}} />
      )}
      {activeMode==='coach'&&<Coach initial={coachId} profile={profile} record={record} launch={launch}/>}
      {activeMode === 'interview-games' && (
        <InterviewGames profile={profile} record={record} review={(id) => {setCoachId(id);setActiveMode('coach')}} />
      )}
      {activeMode==='advanced'&&<AdvancedLab review={id=>{setCoachId(id);setActiveMode('coach')}}/>}
      {/* NON-ARCADE MODES */}
      {activeMode === 'system-design' && (
        <SystemDesignCrisisGame
          clearedIds={gameState.sdClearedIds ?? []}
          initialScenarioId={linkedScenarioId}
          onAttempt={(id,ok)=>recordMission(id,{Architecture:ok?100:0},ok)}
          onScenarioCleared={handleSdCleared}
          onNavigateContent={handleContentLink}
          onPlaySfx={handleSharedSfx}
        />
      )}

      {activeMode === 'sql' && (
        <SqlArenaGame
          clearedIds={gameState.sqlClearedIds ?? []}
          initialChallengeId={linkedSqlId}
          onAttempt={(id,ok)=>recordMission(id,{SQL:ok?100:0},ok)}
          onChallengeCleared={handleSqlCleared}
          onNavigateContent={handleContentLink}
          onPlaySfx={handleSharedSfx}
        />
      )}

      {activeMode === 'quiz' && (
        <QuizBlitzMode
          bestScore={gameState.quizBestScore ?? 0}
          initialDomain={linkedQuizDomain}
          key={focusId||'domain'}
          focusId={focusId}
          onAttempt={(id,ok)=>record(quizTopic(id),{Quiz:ok?100:0})}
          onFinishRun={(...args)=>{handleQuizFinish(...args);if(guided)finishGuided()}}
          onNavigateContent={handleContentLink}
          onSwitchGame={applyLaunchTarget}
          onPlaySfx={handleSharedSfx}
        />
      )}

      {activeMode === 'reasoning' && <ReasoningLab onResult={record} initialId={reasoningId} />}
      {activeMode === 'mastery' && (
        <MasteryMatrixView
          onPractice={(id)=>launch(id,0)}
          onCoach={(id) => {setCoachId(id);setActiveMode('coach')}}
          onReason={(id) => { setReasoningId(id); setActiveMode('reasoning'); }}
          masteredTopicIds={gameState.masteredTopicIds ?? []}
          sdClearedIds={gameState.sdClearedIds ?? []}
          sqlClearedIds={gameState.sqlClearedIds ?? []}
          onSwitchGame={applyLaunchTarget}
          onNavigateContent={handleContentLink}
          onToggleMastered={handleToggleMastered}
        />
      )}

      {/* TITLE / MISSION SELECT ARCADE VIEW */}
      {activeMode === 'arcade' && shellState === 'title' && (
        <div className="space-y-5">
          {/* Focused Hero Stage Card */}
          <section className="grid gap-6 overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-[1.35fr_0.65fr] lg:items-center">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
                  Solve DSA like a game. Ship optimal code.
                </h2>
                <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Clear Foundation matching, dodge bug traps inside the Algorithm Pipeline builder, then solve the mission in JavaScript, Python or Java. Run samples before submitting all tests.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  data-start="true"
                  onClick={() => startChallenge(nextUnsolvedChallenge, 'foundation')}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-sky-600 px-5 text-sm font-bold text-white hover:bg-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  {completedCount === 0
                    ? `Start Mission 1: ${nextUnsolvedChallenge.title}`
                    : `Play Next: ${nextUnsolvedChallenge.title}`}
                </button>
                <button
                  type="button"
                  onClick={() => setShowBadges(true)}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:border-sky-500 hover:text-slate-950 dark:border-slate-700 dark:text-slate-200 dark:hover:text-white whitespace-nowrap"
                >
                  <Award className="h-4 w-4 text-amber-500" aria-hidden="true" />
                  View Trophy Shelf
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Drag-and-drop or click-to-place · Press Enter to launch · Progress auto-saved locally
              </p>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                <span>Level {levelInfo.level} · {levelInfo.title}</span>
                <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                  {levelInfo.currentLevelXp}/{levelInfo.nextLevelXp} XP
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-sky-500 transition-all duration-300"
                  style={{ width: `${levelInfo.progressPct}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div className="rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
                  <div className="font-display text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                    {completedCount}/{allChallenges.length}
                  </div>
                  <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    Cleared
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
                  <div className="font-display text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                    {gameState.bestStreak}
                  </div>
                  <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    Best Streak
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
                  <div className="font-display text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                    {gameState.unlockedBadgeIds.length}/{BADGES_CATALOG.length}
                  </div>
                  <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    Badges
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Tier Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter missions by tier">
              {TIER_FILTERS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tierFilter === t.id}
                  onClick={() => {setTierFilter(t.id);setLimit(18)}}
                  className={`h-9 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                    tierFilter === t.id
                      ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-500 dark:bg-sky-500 dark:text-slate-950'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input aria-label="Search core missions" placeholder="Search by mission, topic or number" className="min-w-0 flex-1 rounded-lg border p-3 text-sm dark:bg-slate-900" value={search} onChange={e=>{setSearch(e.target.value);setLimit(18)}}/>
            <span role="status" className="text-sm">{filteredChallenges.length} matching missions</span>
          </div>
          {/* Challenge Mission Grid */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredChallenges.slice(0,limit).map((ch) => {
              const rec = gameState.records[ch.id];
              return (
                <article
                  key={ch.id}
                  className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors ${
                    rec?.completed
                      ? 'border-emerald-300 bg-emerald-50/35 dark:border-emerald-900 dark:bg-emerald-950/20'
                      : 'border-slate-200 bg-white hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-600'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          {ch.sourceMeta ? `${ch.sourceMeta.platform} · Imported` : `Mission ${ch.number}`} · {ch.difficulty}
                        </div>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                          {ch.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {ch.sourceMeta && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCustom(ch.id)}
                            aria-label={`Remove imported problem ${ch.title}`}
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                        {rec?.completed ? (
                          <span
                            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-display text-sm font-bold ${gradeBadgeClass(rec.bestGrade)}`}
                            title={`Best grade ${rec.bestGrade}`}
                          >
                            {rec.bestGrade}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                      {ch.pattern}
                    </div>
                    <div className="flex items-center gap-3 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                      <span>Time: {ch.targetTime}</span>
                      <span>Space: {ch.targetSpace}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 pt-3 dark:border-slate-800">
                    <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400 tabular-nums">
                      {rec?.completed ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-semibold">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Best {rec.bestScore} pts
                        </span>
                      ) : (
                        <span>3 stages · Code Judge</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleContentLink(getContentLinkForChallenge(ch))}
                        title={getContentLinkForChallenge(ch).summary}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 text-[11px] font-semibold text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200 whitespace-nowrap"
                      >
                        <BookOpen className="h-3 w-3" aria-hidden="true" />
                        Learn
                      </button>
                      <button
                        type="button"
                        onClick={() => startChallenge(ch, 'foundation')}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-slate-900 px-3 text-xs font-bold text-white hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap"
                      >
                        {rec?.completed ? 'Replay' : 'Play'}
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {limit<filteredChallenges.length&&<button className="rounded-lg border p-3" onClick={()=>setLimit(limit+18)}>Show more missions</button>}
        </div>
      )}

      {/* ACTIVE PLAYING ARENA */}
      {activeMode === 'arcade' && shellState === 'playing' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleContentLink(activeContentLink)}
              title={activeContentLink.summary}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 text-xs font-semibold text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200 whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Read Concept: {activeContentLink.label}
            </button>
            <button
              type="button"
              onClick={() => setShowStageViz((v) => !v)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition whitespace-nowrap ${
                showStageViz
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200'
              }`}
            >
              <Box className="h-3.5 w-3.5" aria-hidden="true" />
              {showStageViz ? 'Hide 2D/3D Visualizer' : 'Open 2D/3D Visualizer'}
            </button>
          </div>
          {showStageViz && <AlgoVisualizer2D3D challenge={activeChallenge} />}
          {/* 3-Stage Stepper Bar */}
          <nav
            aria-label="Mission stages"
            className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900"
          >
            {STAGE_ORDER.map((st) => {
              const Icon = st.icon;
              const isActive = stage === st.id;
              const isDone =
                (st.id === 'foundation' && foundationCleared) ||
                (st.id === 'pipeline' && pipelineCleared) ||
                (st.id === 'code' && Boolean(lastSubmission?.ok && lastSubmission.totalCount === activeChallenge.testCases.length));

              return (
                <button
                  key={st.id}
                  type="button"
                  disabled={!!guided && st.id!==stage}
                  onClick={() => setStage(st.id)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`flex h-10 items-center justify-center gap-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                      : isDone
                        ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {isDone && !isActive ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">{st.label}</span>
                </button>
              );
            })}
          </nav>

          {stage === 'foundation' && (
            <FoundationPuzzleStage
              key={`${activeChallenge.id}-foundation`}
              challenge={activeChallenge}
              initialCleared={foundationCleared}
              mistakes={foundationMistakes}
              muted={gameState.muted}
              onMistake={() => setFoundationMistakes((m) => m + 1)}
              onComplete={() => {
                setFoundationCleared(true)
                recordMission(activeChallenge.id,{Foundation:Math.max(0,100-20*foundationMistakes)},false)
                if(guided)setStage('pipeline')
              }}
              onAdvance={() => setStage('pipeline')}
            />
          )}

          {stage === 'pipeline' && (
            <PatternPipelineStage
              key={`${activeChallenge.id}-pipeline`}
              challenge={activeChallenge}
              initialCleared={pipelineCleared}
              mistakes={pipelineMistakes}
              muted={gameState.muted}
              onMistake={() => setPipelineMistakes((m) => m + 1)}
              onUseHint={() => setHintsUsed((h) => h + 1)}
              onComplete={() => {
                setPipelineCleared(true)
                recordMission(activeChallenge.id,{Pipeline:Math.max(0,100-20*pipelineMistakes)},false)
                if(guided)setStage('code')
              }}
              onAdvance={() => setStage('code')}
            />
          )}

          {stage === 'code' && (
            <CodeJudgeStage
              key={activeChallenge.id}
              challenge={activeChallenge}
              language={language}
              onLanguage={lang=>{setLanguage(lang);setEditorCode(readDraft(activeChallenge,lang));setLastSubmission(null);setLastBreakdown(null)}}
              code={editorCode}
              muted={gameState.muted}
              hintsUsedForChallenge={hintsUsed}
              lastSubmission={lastSubmission}
              onChangeCode={value=>{
                setEditorCode(value);setLastSubmission(null);setLastBreakdown(null);
                try{localStorage.setItem(draftKey(activeChallenge.id,language),value)}catch{setTemporary(true)}
              }}
              onUseHint={() => setHintsUsed((h) => h + 1)}
              onJudgedSubmission={handleJudgedSubmission}
              onOpenSummary={() => setShellState('gameover')}
            />
          )}
        </div>
      )}

      {/* VICTORY / MISSION SUMMARY MODAL CARD */}
      {activeMode === 'arcade' && shellState === 'gameover' && lastBreakdown && lastSubmission && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="Mission Clear Summary"
          className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-emerald-300 bg-white p-6 shadow-sm dark:border-emerald-800 dark:bg-slate-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                {foundationCleared&&pipelineCleared?'Mission Cleared':'Code accepted · finish both puzzles'} · #{activeChallenge.number} {activeChallenge.title}
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
                Total Score: {lastBreakdown.totalPoints.toLocaleString()} pts
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {lastSubmission.complexity.unmeasured?'Correctness graded · complexity unmeasured':<>Time: <strong className="font-mono">{lastSubmission.complexity.detectedTime}</strong> (Target {activeChallenge.targetTime}) · Space:{' '}
                <strong className="font-mono">{lastSubmission.complexity.detectedSpace}</strong> (Target {activeChallenge.targetSpace})</>}
              </p>
            </div>
            <div
              className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl font-display ${gradeBadgeClass(lastBreakdown.grade)}`}
            >
              <span className="text-[10px] font-bold uppercase leading-none opacity-90">Rank</span>
              <span className="text-3xl font-extrabold leading-tight">{lastBreakdown.grade}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {[
              { label: 'Foundation Match', val: `+${lastBreakdown.foundationPoints}` },
              { label: 'Pattern Pipeline', val: `+${lastBreakdown.pipelinePoints}` },
              { label: 'Code Tests', val: `+${lastBreakdown.correctnessPoints}` },
              { label: 'Time Complexity', val: `+${lastBreakdown.timePoints}` },
              { label: 'Space Complexity', val: `+${lastBreakdown.spacePoints}` },
              {
                label:
                  lastBreakdown.streakMultiplier > 1
                    ? `Bonus (${lastBreakdown.streakMultiplier}x streak)`
                    : 'Clean & No-Hint Bonus',
                val: `+${lastBreakdown.bonusPoints}`,
              },
            ].map((row) => (
              <div
                key={row.label}
                className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950"
              >
                <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  {row.label}
                </div>
                <div className="font-mono text-base font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {row.val}
                </div>
              </div>
            ))}
          </div>

          {newBadgeIds.length > 0 && (
            <div className="space-y-2 rounded-xl border border-amber-300 bg-amber-50/70 p-4 dark:border-amber-800 dark:bg-amber-950/35">
              <div className="text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                New Badges Unlocked ({newBadgeIds.length})
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {newBadgeIds.map((id) => {
                  const badge = BADGES_CATALOG.find((b) => b.id === id);
                  if (!badge) return null;
                  return (
                    <div
                      key={id}
                      className="flex items-center gap-2.5 rounded-lg border border-amber-200 bg-white p-2.5 dark:border-amber-700 dark:bg-slate-900"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-slate-950">
                        <BadgeIcon iconKey={badge.iconKey} className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                          {badge.title}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                          {badge.ruleText}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => handleContentLink(activeContentLink)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-4 text-xs font-bold text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Deep-Dive Guide
            </button>
            <button
              type="button"
              onClick={() => {setGuided(undefined);setShellState('title')}}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-4 text-xs font-bold text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:text-slate-200"
            >
              Mission Select
            </button>
            <button
              type="button"
              onClick={() => startChallenge(activeChallenge, 'code')}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-4 text-xs font-bold text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Optimize Code
            </button>
            <button
              type="button"
              data-start="true"
              onClick={handleNextMission}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-5 text-xs font-bold text-white hover:bg-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              Next Mission
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      <ImportProblemModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={handleImportedProblem}
      />
    </div>
  );
}
