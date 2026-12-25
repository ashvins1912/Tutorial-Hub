import { studyHref } from './features/start/version';
import { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useLibrary } from './features/library/useLibrary';
import { hrefFor, studios, bankModes, searchDestination } from './features/library/navigation';
import { StudioIntroduction } from './features/start/StudioActivity';
import { usePatternForgeStore, type TopView } from './store/usePatternForgeStore';
import { useSprintStore } from './store/useSprintStore';
import { useContentBootstrapStore } from './store/useContentBootstrapStore';
import { useAuth } from './auth/AuthContext';
import { apiFetch } from './lib/apiFetch';
import { useAsyncCatalog } from './hooks/useAsyncCatalog';
import { useAccountState } from './hooks/useAccountState';
import type { CustomPattern28Problem } from './data/dsa28Patterns';
import { SegmentedTabBar } from './components/ui';
import { GlobalFixedSearch } from './components/shared/GlobalFixedSearch';
import { CanonicalRedirectCard } from './components/shared/CanonicalRedirectCard';
import {
  consumePendingGlobalSearchTarget,
  GLOBAL_SEARCH_NAVIGATE_EVENT,
  setPendingGlobalSearchTarget,
  type GlobalSearchDocument,
} from './utils/globalSearchEngine';
import { PracticeInGameBar } from './features/dsa-games/components/PracticeInGameBar';
import type { ContentLinkTarget } from './features/dsa-games/data/contentGameLinks';
import {
  AppHeader,
  AppSidebar,
  MicroFrontends,
  MobileBottomNav,
  useDbStateSync,
  type HubSubTab,
} from './shell';
import { WorkspaceOverlays } from './shell/WorkspaceOverlays';

interface ExternalSolverProblem {
  id: string;
  title: string;
  statement: string;
  sourcePlatform?: 'LeetCode' | 'GeeksforGeeks' | 'Custom';
  sourceUrl?: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  examples?: string[];
  constraints?: string[];
  topics?: string[];
}

const HUB_TAB_TO_VIEW: Record<HubSubTab, TopView> = {
  'system-design': 'system-design',
  notes: 'revision',
  'skill-tree': 'skill-tree',
  schemas: 'schemas',
};

const HUB_VIEW_TO_TAB: Record<'system-design' | 'revision' | 'skill-tree' | 'schemas', HubSubTab> = {
  'system-design': 'system-design',
  revision: 'notes',
  'skill-tree': 'skill-tree',
  schemas: 'schemas',
};

export default function App() {
  const { user, signOut } = useAuth();
  const activeView = usePatternForgeStore((s) => s.activeView);
  const setActiveView = usePatternForgeStore((s) => s.setActiveView);
  const library = useLibrary(activeView, setActiveView);
  const destination = library.location;
  const theme = usePatternForgeStore((s) => s.theme);
  const toggleTheme = usePatternForgeStore((s) => s.toggleTheme);
  const selectProblem = usePatternForgeStore((s) => s.selectProblem);
  const brainProfile = usePatternForgeStore((s) => s.brainProfile);
  const fetchBrainProfile = usePatternForgeStore((s) => s.fetchBrainProfile);
  const setInterviewDrawerOpen = usePatternForgeStore((s) => s.setInterviewDrawerOpen);
  const promotionToast = usePatternForgeStore((s) => s.promotionToast);
  const clearPromotionToast = usePatternForgeStore((s) => s.clearPromotionToast);
  const openAlgorithm = usePatternForgeStore((s) => s.openAlgorithm);
  const openNGramAlgorithm = usePatternForgeStore((s) => s.openNGramAlgorithm);
  const pendingGameLaunch = usePatternForgeStore((s) => s.pendingGameLaunch);
  const openGame = usePatternForgeStore((s) => s.openGame);
  const clearPendingGameLaunch = usePatternForgeStore((s) => s.clearPendingGameLaunch);
  const bootstrapOnStartup = useContentBootstrapStore((s) => s.bootstrapOnStartup);

  const fetchActiveSprint = useSprintStore((s) => s.fetchActiveSprint);
  const fetchMasteredSlugs = useSprintStore((s) => s.fetchMasteredSlugs);
  const activeTrainerSlug = useSprintStore((s) => s.activeTrainerSlug);

  const [startTarget, setStartTarget] = useState<{ id?: string; key: number }>({ key: 0 });
  const [workspaceMode, setWorkspaceMode] = useState<'curriculum' | 'classic-lab'>('curriculum');
  const [isPrimaryNavCollapsed, setIsPrimaryNavCollapsed] = useState(library.enabled);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [jumpTopicId, setJumpTopicId] = useState<string | null>(null);
  const consumeExternalTopic = useCallback(() => setJumpTopicId(null), []);

  // Overlay states (lazy-loaded on demand in WorkspaceOverlays)
  const [drillModalOpen, setDrillModalOpen] = useState(false);
  const [academyOpen, setAcademyOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [scratchpadOpen, setScratchpadOpen] = useState(false);
  const [srtbotOpen, setSrtbotOpen] = useState(false);
  const [matcherOpen, setMatcherOpen] = useState(false);
  const [addCustomProblemOpen, setAddCustomProblemOpen] = useState(false);
  const [addCustomDefaultPatternId, setAddCustomDefaultPatternId] = useState<string | undefined>(
    undefined
  );

  const [focusPatternId, setFocusPatternId] = useState<string | null>(null);
  const [customAddedNotice, setCustomAddedNotice] = useState<string | null>(null);
  const [customProblems, setCustomProblems] = useAccountState<CustomPattern28Problem[]>(
    'dsa-28-custom-problems',
    [],
    'patternforge_dsa28_custom_v1'
  );
  const [solverExternalProblem, setSolverExternalProblem] =
    useState<ExternalSolverProblem | null>(null);
  const [bankSubTab, setBankSubTab] = useState<
    'explorer' | 'patterns28' | 'product-master' | 'bigtech48' | 'highroi45' | 'skilltree' | 'senior-guide'
  >('explorer');
  const [seniorGuideTopicId, setSeniorGuideTopicId] = useState<string | null>(null);
  const [hubSubTab, setHubSubTab] = useState<HubSubTab>('notes');

  const { data: problems } = useAsyncCatalog('interactive-problems');

  // Sync Library V2 URL routing into active studio state
  useEffect(() => {
    if (!library.enabled) return;
    setIsMobileNavOpen(false);
    const { view, item, mode, shelf } = destination;
    if (view === 'workspace' && shelf === 'curriculum-topics') {
      setWorkspaceMode('curriculum');
      setJumpTopicId(item ?? null);
    }
    if (view === 'workspace' && mode === 'classic-lab' && item && problems.some((p) => p.id === item)) {
      selectProblem(item);
      setWorkspaceMode('classic-lab');
    }
    if (view === 'pattern-forge' && shelf === 'dsa-28-patterns.patterns') {
      setJumpTopicId(item ?? null);
    }
    if (view === 'algorithms' && shelf === 'algorithms-catalog' && item) openAlgorithm(item);
    if (view === 'fuzzy-search' && shelf === 'ngram-fuzzy-catalog.algorithms' && item) {
      openNGramAlgorithm(item);
    }
    if (view === 'roadmap' && mode && Object.hasOwn(bankModes, mode)) {
      setBankSubTab(mode as keyof typeof bankModes);
    }
  }, [library.enabled, destination, openAlgorithm, openNGramAlgorithm, selectProblem, problems]);

  useEffect(() => {
    const applyRoadmapPending = () => {
      const pending = consumePendingGlobalSearchTarget('roadmap');
      if (!pending?.subSection) return;
      if (pending.subSection.startsWith('senior-guide:')) {
        setSeniorGuideTopicId(pending.subSection.slice('senior-guide:'.length));
        setBankSubTab('senior-guide');
        return;
      }
      if (Object.hasOwn(bankModes, pending.subSection)) {
        setBankSubTab(pending.subSection as keyof typeof bankModes);
      }
    };
    applyRoadmapPending();
    window.addEventListener(GLOBAL_SEARCH_NAVIGATE_EVENT, applyRoadmapPending);
    return () => window.removeEventListener(GLOBAL_SEARCH_NAVIGATE_EVENT, applyRoadmapPending);
  }, []);

  useEffect(() => {
    fetchBrainProfile();
    fetchActiveSprint();
    fetchMasteredSlugs();
    void bootstrapOnStartup();
  }, [fetchBrainProfile, fetchActiveSprint, fetchMasteredSlugs, bootstrapOnStartup]);

  // Deep-link hydration for shared pulled problems (?sharedProblem=<publicId>)
  useEffect(() => {
    const sharedId = new URLSearchParams(window.location.search).get('sharedProblem');
    if (!sharedId) return;
    let active = true;
    void apiFetch(`/api/solver/shared-problems/${encodeURIComponent(sharedId)}`)
      .then(async (res) => {
        if (!res.ok || !active) return;
        const data = await res.json();
        const item = data?.problem ?? data?.item;
        if (!item || !active) return;
        setSolverExternalProblem({
          id: `shared-${item.publicId || sharedId}`,
          title: item.title,
          statement: item.statement,
          sourcePlatform: item.sourcePlatform,
          sourceUrl: item.sourceUrl,
          difficulty: item.difficulty,
          examples: Array.isArray(item.examples) ? item.examples : [],
          constraints: Array.isArray(item.constraints) ? item.constraints : [],
          topics: Array.isArray(item.topics) ? item.topics : [],
        });
        setActiveView('solver');
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [setActiveView]);

  // Debounced DB persistence via reusable useDbStateSync hook
  useDbStateSync({
    stateKey: 'problem-progress',
    debounceMs: 500,
    select: (s) => s.problemProgress,
    onHydrate: (value) => {
      if (value && typeof value === 'object') {
        usePatternForgeStore.setState({ problemProgress: value as never });
      }
    },
  });

  useDbStateSync({
    stateKey: 'ui-preferences',
    debounceMs: 300,
    allowWriteAfterLoadFailure: true,
    select: (s) => ({
      theme: s.theme,
      activeLanguage: s.activeLanguage,
      compareAllLanguages: s.compareAllLanguages,
    }),
    isEqual: (a, b) =>
      a.theme === b.theme &&
      a.activeLanguage === b.activeLanguage &&
      a.compareAllLanguages === b.compareAllLanguages,
    onHydrate: (value) => {
      if (!value || typeof value !== 'object') return;
      const prefs = value as {
        theme?: 'light' | 'dark';
        activeLanguage?: 'python' | 'js' | 'java';
        compareAllLanguages?: boolean;
      };
      const patch: Partial<{
        theme: 'light' | 'dark';
        activeLanguage: 'python' | 'js' | 'java';
        compareAllLanguages: boolean;
      }> = {};
      if (prefs.theme === 'light' || prefs.theme === 'dark') {
        patch.theme = prefs.theme;
        if (typeof document !== 'undefined') {
          document.documentElement.classList.toggle('dark', prefs.theme === 'dark');
        }
      }
      if (
        prefs.activeLanguage === 'python' ||
        prefs.activeLanguage === 'js' ||
        prefs.activeLanguage === 'java'
      ) {
        patch.activeLanguage = prefs.activeLanguage;
      }
      if (typeof prefs.compareAllLanguages === 'boolean') {
        patch.compareAllLanguages = prefs.compareAllLanguages;
      }
      if (Object.keys(patch).length > 0) {
        usePatternForgeStore.setState(patch);
      }
    },
  });

  const isHubView =
    activeView === 'revision' ||
    activeView === 'system-design' ||
    activeView === 'skill-tree' ||
    activeView === 'schemas';

  const currentHubTab: HubSubTab =
    activeView === 'system-design' ||
    activeView === 'revision' ||
    activeView === 'skill-tree' ||
    activeView === 'schemas'
      ? HUB_VIEW_TO_TAB[activeView]
      : hubSubTab;

  const handleOpenCurriculumTopic = useCallback(
    (topicId: string) => {
      setJumpTopicId(topicId);
      setWorkspaceMode('curriculum');
      setActiveView('workspace');
    },
    [setActiveView]
  );

  const handleSelectNav = useCallback(
    (id: TopView) => {
      if (id === 'start') {
        setStartTarget((t) => ({ key: t.key }));
        if (library.enabled) library.visit({ view: 'start' });
      }
      if (id === 'workspace') {
        setWorkspaceMode('curriculum');
      } else if (id === 'system-design') {
        setHubSubTab('system-design');
      }
      setActiveView(id);
      setIsMobileNavOpen(false);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [library.enabled, library.visit, setActiveView]
  );

  const handleGlobalSearchNavigate = useCallback(
    (doc: GlobalSearchDocument) => {
      const action = doc.action;
      setIsMobileNavOpen(false);
      const reading = library.enabled && searchDestination(doc);
      if (reading) {
        library.visit(reading);
        return;
      }
      switch (action.type) {
        case 'algorithm':
          openAlgorithm(action.algorithmId, 'mental');
          break;
        case 'ngram':
          openNGramAlgorithm(action.ngramId, 'taxonomy');
          break;
        case 'curriculum-topic':
          handleOpenCurriculumTopic(action.topicId);
          break;
        case 'classic-problem':
          selectProblem(action.problemId);
          setWorkspaceMode('classic-lab');
          setActiveView('workspace');
          break;
        case 'pattern28':
          setFocusPatternId(action.patternId);
          setBankSubTab('patterns28');
          setActiveView('roadmap');
          break;
        case 'roadmap-tab':
          setBankSubTab(action.tab);
          setActiveView('roadmap');
          break;
        case 'hub-tab':
          if (action.subSection) {
            setPendingGlobalSearchTarget({
              view: action.view,
              subSection: action.subSection,
              docId: doc.id,
              title: doc.title,
            });
          }
          setHubSubTab(HUB_VIEW_TO_TAB[action.view]);
          setActiveView(action.view);
          break;
        case 'solver-problem':
          setSolverExternalProblem({
            id: doc.id,
            title: action.title,
            statement: action.statement,
            difficulty: action.difficulty,
            topics: action.topics,
          });
          setActiveView('solver');
          break;
        case 'game':
          openGame(action.target);
          break;
        case 'view':
          if (action.view === 'start') {
            if (library.enabled) library.visit({ view: 'start', item: action.subSection });
            setStartTarget((t) => ({ id: action.subSection, key: t.key + 1 }));
            setActiveView('start');
            break;
          }
          setPendingGlobalSearchTarget({
            view: action.view,
            subSection: action.subSection,
            docId: doc.id,
            title: doc.title,
          });
          if (action.view === 'workspace') setWorkspaceMode('curriculum');
          else if (action.view === 'system-design') setHubSubTab('system-design');
          else if (action.view === 'roadmap' && action.subSection) {
            if (action.subSection.startsWith('senior-guide:')) {
              setSeniorGuideTopicId(action.subSection.slice('senior-guide:'.length));
              setBankSubTab('senior-guide');
            } else if (Object.hasOwn(bankModes, action.subSection)) {
              setBankSubTab(action.subSection as keyof typeof bankModes);
            }
          }
          setActiveView(action.view);
          break;
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent(GLOBAL_SEARCH_NAVIGATE_EVENT, {
            detail: { docId: doc.id, title: doc.title, action },
          })
        );
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [
      handleOpenCurriculumTopic,
      library.enabled,
      library.visit,
      openAlgorithm,
      openGame,
      openNGramAlgorithm,
      selectProblem,
      setActiveView,
    ]
  );

  const handleGameNavigateContent = useCallback(
    (target: ContentLinkTarget) => {
      if (target.view === 'roadmap' && target.patternId) {
        setFocusPatternId(target.patternId);
        setBankSubTab('patterns28');
        setActiveView('roadmap');
      } else if (target.view === 'algorithms' && target.algorithmId) {
        openAlgorithm(target.algorithmId, 'mental');
      } else if (target.view === 'workspace' && target.topicId) {
        handleOpenCurriculumTopic(target.topicId);
      } else if (
        target.view === 'system-design' ||
        target.view === 'revision' ||
        target.view === 'skill-tree' ||
        target.view === 'schemas'
      ) {
        if (target.subSection) {
          setPendingGlobalSearchTarget({
            view: target.view,
            subSection: target.subSection,
            docId: `game-link:${target.view}:${target.subSection}`,
            title: target.label,
          });
        }
        setHubSubTab(HUB_VIEW_TO_TAB[target.view]);
        setActiveView(target.view);
      } else {
        if (target.subSection) {
          setPendingGlobalSearchTarget({
            view: target.view,
            subSection: target.subSection,
            docId: `game-link:${target.view}:${target.subSection}`,
            title: target.label,
          });
        }
        setActiveView(target.view);
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [handleOpenCurriculumTopic, openAlgorithm, setActiveView]
  );

  const handleProblemAdded = useCallback(
    (problem: CustomPattern28Problem, { openInSolver }: { openInSolver: boolean }) => {
      setCustomProblems((prev) => [problem, ...prev]);
      setCustomAddedNotice(`Added "${problem.title}" to your custom problems list.`);
      if (openInSolver) {
        setSolverExternalProblem({
          id: problem.id,
          title: problem.title,
          statement: problem.statement || problem.keyIdea,
          sourcePlatform: problem.sourcePlatform,
          sourceUrl: problem.url,
          difficulty: problem.difficulty,
          examples: problem.examples,
          constraints: problem.constraints,
          topics: problem.topics,
        });
        setActiveView('solver');
      } else {
        setFocusPatternId(problem.patternId);
        setBankSubTab('patterns28');
        setActiveView('roadmap');
      }
    },
    [setActiveView, setCustomProblems]
  );

  const isCurriculumFullBleed = activeView === 'workspace' && workspaceMode === 'curriculum';
  const publishedLessonId = new URLSearchParams(window.location.search).get('lesson');

  if (publishedLessonId) {
    return <MicroFrontends.PublishedLessonView lessonId={publishedLessonId} />;
  }

  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Profile';

  return (
    <div
      onClick={library.follow}
      className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col transition-colors pb-20 lg:pb-0"
    >
      <AppHeader
        libraryEnabled={library.enabled}
        libraryHome={library.home}
        activeView={activeView}
        theme={theme}
        userName={userName}
        currentTier={brainProfile.currentTier}
        isMobileNavOpen={isMobileNavOpen}
        isPrimaryNavCollapsed={isPrimaryNavCollapsed}
        onBrandClick={() => (library.enabled ? library.visit({}) : handleSelectNav('pattern-forge'))}
        onToggleMobileNav={() => setIsMobileNavOpen((open) => !open)}
        onToggleDesktopNav={() => setIsPrimaryNavCollapsed((collapsed) => !collapsed)}
        onOpenProfile={() => handleSelectNav('profile')}
        onSignOut={() => void signOut()}
        onToggleTheme={toggleTheme}
        onOpenAddCustomProblem={() => {
          setAddCustomDefaultPatternId(undefined);
          setAddCustomProblemOpen(true);
        }}
        onOpenDrillModal={() => setDrillModalOpen(true)}
      />

      <nav aria-label="Mobile version navigation" className="flex flex-wrap justify-center gap-4 p-2 text-sm font-semibold text-indigo-800 dark:text-indigo-200 md:hidden">
        {library.enabled ? (
          <>
            <a data-library href={studyHref}>Library</a>
            <a data-library href={hrefFor({ view: 'start' })}>Guided study</a>
            <a href={window.location.pathname}>Current app</a>
          </>
        ) : (
          <a href={studyHref} target="_blank" rel="noopener noreferrer">New version</a>
        )}
      </nav>

      <GlobalFixedSearch
        inlineLauncher={library.enabled || activeView === 'start'}
        customProblems={customProblems}
        onNavigate={handleGlobalSearchNavigate}
      />

      <div
        className={`mx-auto grid w-full max-w-[1920px] flex-1 items-start gap-4 px-3 py-4 sm:px-6 ${
          isPrimaryNavCollapsed
            ? 'lg:grid-cols-[4.25rem_minmax(0,1fr)]'
            : 'lg:grid-cols-[17rem_minmax(0,1fr)]'
        }`}
      >
        <AppSidebar
          activeView={activeView}
          isHubView={isHubView}
          libraryHome={library.home}
          isPrimaryNavCollapsed={isPrimaryNavCollapsed}
          isMobileNavOpen={isMobileNavOpen}
          onSelectNav={handleSelectNav}
          onCloseMobileNav={() => setIsMobileNavOpen(false)}
          onSignOut={() => void signOut()}
        />

        <div className="min-w-0">
          {library.enabled && activeView !== 'start' && (
            <nav
              aria-label="Studio path"
              className="mb-3 text-sm font-semibold text-teal-800 dark:text-teal-300"
            >
              <a data-library className="underline" href={hrefFor({ subject: studios[activeView][0] })}>
                ← {studios[activeView][0] === 'dsa' ? 'DSA' : 'Subject library'}
              </a>
              {destination.shelf && destination.item && (
                <a
                  className="ml-4 underline"
                  data-library
                  href={hrefFor({ shelf: destination.shelf, item: destination.item })}
                >
                  Return to reading
                </a>
              )}
            </nav>
          )}
          {activeView !== 'start' && <StudioIntroduction key={activeView} studio={activeView} />}
          {activeView !== 'dsa-games' && !library.home && (
            <PracticeInGameBar
              view={activeView}
              onLaunchGame={(target) => {
                openGame(target);
                if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="mb-4"
            />
          )}
          {promotionToast && (
            <div className="mb-4">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
                <span>{promotionToast}</span>
                <button
                  type="button"
                  onClick={clearPromotionToast}
                  aria-label="Dismiss notification"
                  className="rounded p-1 hover:bg-emerald-100 dark:hover:bg-emerald-900"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {activeView === 'pattern-forge' ? (
            <main className="flex-1 w-full">
              <MicroFrontends.UnifiedPatternForgeWorkspace
                externalTopicId={jumpTopicId}
                onConsumeExternalTopic={consumeExternalTopic}
              />
            </main>
          ) : activeView === 'solver' ? (
            <main className="flex-1 w-full">
              <MicroFrontends.UniversalSolverStudio
                externalProblem={solverExternalProblem}
                onConsumeExternalProblem={() => setSolverExternalProblem(null)}
                onOpenAlgorithm={(algoId, tab = 'mental') => openAlgorithm(algoId, tab)}
                onOpenCurriculumTopic={handleOpenCurriculumTopic}
                onOpenLabProblem={(problemId) => {
                  selectProblem(problemId);
                  setWorkspaceMode('classic-lab');
                }}
              />
            </main>
          ) : isCurriculumFullBleed ? (
            <main className="flex-1 w-full">
              <MicroFrontends.CurriculumWorkbench
                externalTopicId={jumpTopicId}
                onConsumeExternalTopic={consumeExternalTopic}
                onOpenAlgorithmMatcher={() => setMatcherOpen(true)}
                onOpenClassicLab={() => setWorkspaceMode('classic-lab')}
              />
            </main>
          ) : (
            <main className="flex-1 max-w-[1440px] w-full mx-auto px-1 sm:px-4 py-4 sm:py-6 space-y-5">
              {activeView === 'workspace' && workspaceMode === 'classic-lab' && (
                <MicroFrontends.ClassicLabView
                  onBackToCurriculum={() => setWorkspaceMode('curriculum')}
                  onOpenMatcher={() => setMatcherOpen(true)}
                  onOpenAcademy={() => setAcademyOpen(true)}
                  onOpenTemplates={() => setTemplatesOpen(true)}
                  onOpenScratchpad={() => setScratchpadOpen(true)}
                  onOpenTwists={() => setInterviewDrawerOpen(true)}
                  onOpenSrtbot={() => setSrtbotOpen(true)}
                />
              )}

              {library.home && <MicroFrontends.Library location={destination} visit={library.visit} />}
              {activeView === 'start' && !library.home && (
                <MicroFrontends.StartHere
                  key={`${user?.id}-${startTarget.key}`}
                  initial={library.enabled ? destination.item : startTarget.id}
                  userId={user?.id ?? 'local'}
                  navigate={handleSelectNav}
                />
              )}
              {activeView === 'algorithms' && (
                <MicroFrontends.AlgorithmsStudio onOpenCurriculumTopic={handleOpenCurriculumTopic} />
              )}
              {activeView === 'dsa-games' && (
                <MicroFrontends.DsaGamesStudio
                  key={user?.id ?? "guest"}
                  accountId={user?.id}
                  launchTarget={pendingGameLaunch}
                  onConsumeLaunchTarget={clearPendingGameLaunch}
                  onNavigateContent={handleGameNavigateContent}
                />
              )}
              {activeView === 'knowledge-engine' && (
                <MicroFrontends.IntelligentEngineStudio
                  onNavigateAction={(action, title, nodeId) =>
                    handleGlobalSearchNavigate({
                      id: nodeId,
                      title,
                      summary: '',
                      studioLabel: 'Concept Engine',
                      category: 'studios',
                      keywords: [],
                      action,
                    })
                  }
                />
              )}
              {activeView === 'ai-academy' && (
                <MicroFrontends.AIEngineeringAcademy initialLesson={destination.item} />
              )}
              {activeView === 'microservices' && (
                <MicroFrontends.MicroservicesEngineeringAcademy initialLesson={destination.item} />
              )}
              {activeView === 'fde-academy' && (
                <MicroFrontends.FdeEngineeringAcademy initialLesson={destination.item} />
              )}
              {activeView === 'fuzzy-search' && <MicroFrontends.NGramFuzzyStudio />}
              {activeView === 'ood' && <MicroFrontends.OodPrinciplesStudio />}
              {activeView === 'ai-engineering' && (
                <MicroFrontends.AiEngineeringStudio
                  initialMode={destination.mode}
                  initialItem={destination.item}
                />
              )}
              {activeView === 'os-internals' && <MicroFrontends.OperatingSystemsStudio />}
              {activeView === 'db-internals' && <MicroFrontends.DatabaseInternalsStudio />}
              {activeView === 'devops-cloud' && <MicroFrontends.DevOpsCloudStudio />}
              {activeView === 'flight-simulator' && <MicroFrontends.FlightSimulatorStudio />}
              {activeView === 'languages' && <MicroFrontends.LanguagesTutorialStudio />}
              {activeView === 'full-stack' && <MicroFrontends.FullStackSystemsStudio />}
              {activeView === 'profile' && <MicroFrontends.ProfileStatsView />}
              {activeView === 'community' && (
                <MicroFrontends.CommunityHubView
                  onOpenProblem={(problemId) => {
                    selectProblem(problemId);
                    setWorkspaceMode('classic-lab');
                  }}
                />
              )}
              {activeView === 'sprint' && (
                <div className="space-y-5">
                  <SegmentedTabBar
                    ariaLabel="Sprint workspace navigation"
                    activeTab="sprint"
                    onChange={(id) => {
                      if (id === 'revision') {
                        setHubSubTab('notes');
                        setActiveView('revision');
                      } else {
                        setActiveView('sprint');
                      }
                    }}
                    tabs={[
                      { id: 'sprint', label: '14-Day War Room' },
                      { id: 'revision', label: 'System Design & Notes' },
                    ]}
                  />
                  <MicroFrontends.SprintWarRoomDashboard />
                </div>
              )}

              {activeView === 'roadmap' && (
                <div className="space-y-5">
                  {activeTrainerSlug ? (
                    <MicroFrontends.BigTechTrainerView
                      slug={activeTrainerSlug}
                      onExitToSprint={() => setActiveView('sprint')}
                    />
                  ) : (
                    <>
                      <SegmentedTabBar
                        ariaLabel="Topic Bank sheets"
                        activeTab={
                          bankSubTab === 'explorer' || bankSubTab === 'patterns28' || bankSubTab === 'senior-guide'
                            ? bankSubTab
                            : null
                        }
                        onChange={setBankSubTab}
                        tabs={[
                          { id: 'explorer', label: 'Unified Explorer (557)', shortLabel: 'Explorer' },
                          { id: 'patterns28', label: '28-Pattern Roadmap', shortLabel: '28 Patterns' },
                          { id: 'senior-guide', label: 'Mastery Guide (20+450)', shortLabel: 'Guide 450' },
                        ]}
                      />
                      {(bankSubTab === 'product-master' ||
                        bankSubTab === 'bigtech48' ||
                        bankSubTab === 'highroi45') && (
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-indigo-200 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/40 px-3 py-2 text-xs text-indigo-800 dark:text-indigo-200">
                          <span>
                            Viewing classic sheet:{' '}
                            <strong>
                              {bankSubTab === 'product-master'
                                ? 'Product 44 & Master 92'
                                : bankSubTab === 'bigtech48'
                                  ? 'Topic & Company (48)'
                                  : 'High-ROI 50 Sheet'}
                            </strong>
                            . All problems are deduplicated inside the Unified Explorer.
                          </span>
                          <button
                            type="button"
                            onClick={() => setBankSubTab('explorer')}
                            className="font-semibold underline hover:text-indigo-950 dark:hover:text-white"
                          >
                            ← Back to Unified Explorer
                          </button>
                        </div>
                      )}
                      {bankSubTab === 'explorer' && (
                        <MicroFrontends.UnifiedProblemExplorer
                          onOpenLabProblem={(labId) => {
                            selectProblem(labId);
                            setWorkspaceMode('classic-lab');
                            setActiveView('workspace');
                          }}
                          onOpenCurriculumTopic={handleOpenCurriculumTopic}
                          onAnalyzeInSolver={(prob) => {
                            setSolverExternalProblem(prob);
                            setActiveView('solver');
                          }}
                          onSwitchSheetView={(tab) => setBankSubTab(tab)}
                        />
                      )}
                      {bankSubTab === 'patterns28' && (
                        <MicroFrontends.Patterns28RoadmapView
                          customProblems={customProblems}
                          onOpenAddCustomProblem={(patternId) => {
                            setAddCustomDefaultPatternId(patternId);
                            setAddCustomProblemOpen(true);
                          }}
                          onRemoveCustomProblem={(id) => {
                            const target = customProblems.find((item) => item.id === id);
                            setCustomProblems((prev) => prev.filter((item) => item.id !== id));
                            if (target?.savedRecordId) {
                              void apiFetch(
                                `/api/solver/saved-problems/${encodeURIComponent(target.savedRecordId)}`,
                                { method: 'DELETE' }
                              ).catch(() => {});
                            }
                          }}
                          focusPatternId={focusPatternId}
                          lastAddedNotice={customAddedNotice}
                          onDismissNotice={() => setCustomAddedNotice(null)}
                          onAnalyzeInSolver={(prob) => {
                            setSolverExternalProblem(prob);
                            setActiveView('solver');
                          }}
                        />
                      )}
                      {bankSubTab === 'product-master' && (
                        <MicroFrontends.ProductCompanyMasterBankView
                          onAnalyzeInSolver={(prob) => {
                            setSolverExternalProblem(prob);
                            setActiveView('solver');
                          }}
                          onOpenCurriculumTopic={handleOpenCurriculumTopic}
                        />
                      )}
                      {bankSubTab === 'bigtech48' && <MicroFrontends.TopicPatternExplorer />}
                      {bankSubTab === 'highroi45' && <MicroFrontends.ProblemBank45View />}
                      {bankSubTab === 'skilltree' && (
                        <CanonicalRedirectCard
                          title="Noob-to-Pro Skill Tree"
                          canonicalLabel="Skill Tree Hub"
                          description="Track your complete engineering skill progression in the dedicated Skill Tree view."
                          targetView="skill-tree"
                          ctaLabel="Open Skill Tree"
                          onNavigate={() => {
                            setHubSubTab('skill-tree');
                            setActiveView('skill-tree');
                          }}
                        />
                      )}
                      {bankSubTab === 'senior-guide' && (
                        <MicroFrontends.SeniorMasteryStudySuite
                          embedded
                          requestedTopicId={seniorGuideTopicId}
                        />
                      )}
                    </>
                  )}
                </div>
              )}

              {isHubView && (
                <div className="space-y-5">
                  <SegmentedTabBar
                    ariaLabel="System Design and Revision Hub"
                    activeTab={currentHubTab}
                    onChange={(id) => {
                      setHubSubTab(id);
                      setActiveView(HUB_TAB_TO_VIEW[id]);
                    }}
                    tabs={[
                      { id: 'system-design', label: 'System Design Studio' },
                      { id: 'notes', label: 'Quick Revision Notes' },
                      { id: 'skill-tree', label: 'Noob-to-Pro Skill Tree' },
                      { id: 'schemas', label: 'DB & API Schemas' },
                    ]}
                  />
                  {currentHubTab === 'system-design' && (
                    <MicroFrontends.SystemDesignStudio
                      initialMode={destination.mode}
                      initialItem={destination.item}
                      onOpenLabProblem={(problemId) => {
                        selectProblem(problemId);
                        setWorkspaceMode('classic-lab');
                        setActiveView('workspace');
                      }}
                    />
                  )}
                  {currentHubTab === 'notes' && <MicroFrontends.QuickRevisionHub />}
                  {currentHubTab === 'skill-tree' && <MicroFrontends.NoobToProSkillTree />}
                  {currentHubTab === 'schemas' && <MicroFrontends.SchemasReferenceView />}
                </div>
              )}
            </main>
          )}
        </div>
      </div>

      <MobileBottomNav
        activeView={activeView}
        onSelectNav={handleSelectNav}
        onOpenStudios={() => {
          setIsMobileNavOpen(true);
          if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenSearch={() => {
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('patternforge:open-global-search'));
          }
        }}
      />

      <WorkspaceOverlays
        drillModalOpen={drillModalOpen}
        onCloseDrill={() => setDrillModalOpen(false)}
        academyOpen={academyOpen}
        onCloseAcademy={() => setAcademyOpen(false)}
        templatesOpen={templatesOpen}
        onCloseTemplates={() => setTemplatesOpen(false)}
        scratchpadOpen={scratchpadOpen}
        onCloseScratchpad={() => setScratchpadOpen(false)}
        srtbotOpen={srtbotOpen}
        onCloseSrtbot={() => setSrtbotOpen(false)}
        matcherOpen={matcherOpen}
        onCloseMatcher={() => setMatcherOpen(false)}
        addCustomProblemOpen={addCustomProblemOpen}
        onCloseAddCustom={() => setAddCustomProblemOpen(false)}
        addCustomDefaultPatternId={addCustomDefaultPatternId}
        customProblems={customProblems}
        onOpenCurriculumTopic={handleOpenCurriculumTopic}
        onProblemAdded={handleProblemAdded}
      />
    </div>
  );
}
