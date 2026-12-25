import type { ComponentType } from 'react';
import {
  BookOpen,
  Bot,
  Box,
  BrainCircuit,
  Briefcase,
  Cloud,
  Database,
  Gamepad2,
  GitBranch,
  GraduationCap,
  HardDrive,
  Languages,
  Layers,
  Lightbulb,
  Network,
  Plane,
  Search,
  Shapes,
  Timer,
  Users,
} from 'lucide-react';
import { withLazyStudio } from '../components/hoc';
import type { TopView } from '../store/usePatternForgeStore';

export type HubSubTab = 'notes' | 'system-design' | 'skill-tree' | 'schemas';

/**
 * Isolated Micro-Frontend (MFE) Studio Registry.
 * Every studio is loaded on demand with automatic retry, stale-chunk recovery,
 * scoped ErrorBoundary isolation, and hover/focus `.preload()` chunk prefetching.
 */
export const MicroFrontends = {
  UnifiedPatternForgeWorkspace: withLazyStudio(
    () =>
      import('../features/pattern-forge-unified/UnifiedPatternForgeWorkspace').then((m) => ({
        default: m.UnifiedPatternForgeWorkspace,
      })),
    { studioName: 'Pattern Forge Unified Learning Experience' }
  ),
  AlgorithmsStudio: withLazyStudio(
    () =>
      import('../components/algorithms/AlgorithmsStudio').then((m) => ({
        default: m.AlgorithmsStudio,
      })),
    { studioName: 'Algorithms Studio' }
  ),
  NGramFuzzyStudio: withLazyStudio(
    () =>
      import('../components/fuzzy/NGramFuzzyStudio').then((m) => ({
        default: m.NGramFuzzyStudio,
      })),
    { studioName: 'N-Gram Fuzzy Search Lab' }
  ),
  NoobToProSkillTree: withLazyStudio(
    () =>
      import('../components/cognitive/NoobToProSkillTree').then((m) => ({
        default: m.NoobToProSkillTree,
      })),
    { studioName: 'Noob-to-Pro Skill Tree' }
  ),
  ProblemBank45View: withLazyStudio(
    () =>
      import('../components/ProblemBank45View').then((m) => ({
        default: m.ProblemBank45View,
      })),
    { studioName: '45 High-ROI Problem Bank' }
  ),
  SchemasReferenceView: withLazyStudio(
    () =>
      import('../components/SchemasReferenceView').then((m) => ({
        default: m.SchemasReferenceView,
      })),
    { studioName: 'DB & API Schemas Reference' }
  ),
  SystemDesignStudio: withLazyStudio(
    () =>
      import('../components/SystemDesignStudio').then((m) => ({
        default: m.SystemDesignStudio,
      })),
    { studioName: 'System Design Studio' }
  ),
  QuickRevisionHub: withLazyStudio(
    () =>
      import('../components/QuickRevisionHub').then((m) => ({
        default: m.QuickRevisionHub,
      })),
    { studioName: 'Quick Revision Hub' }
  ),
  TopicPatternExplorer: withLazyStudio(
    () =>
      import('../components/interview/TopicPatternExplorer').then((m) => ({
        default: m.TopicPatternExplorer,
      })),
    { studioName: 'Topic & Company Pattern Bank' }
  ),
  UnifiedProblemExplorer: withLazyStudio(
    () =>
      import('../components/interview/UnifiedProblemExplorer').then((m) => ({
        default: m.UnifiedProblemExplorer,
      })),
    { studioName: 'Unified Problem Bank Explorer' }
  ),
  SprintWarRoomDashboard: withLazyStudio(
    () =>
      import('../components/sprint/SprintWarRoomDashboard').then((m) => ({
        default: m.SprintWarRoomDashboard,
      })),
    { studioName: '14-Day Sprint War Room' }
  ),
  CurriculumWorkbench: withLazyStudio(
    () =>
      import('../features/topics/components/CurriculumWorkbench').then((m) => ({
        default: m.CurriculumWorkbench,
      })),
    { studioName: 'DSA Curriculum Workbench' }
  ),
  UniversalSolverStudio: withLazyStudio(
    () =>
      import('../features/solver-studio/UniversalSolverStudio').then((m) => ({
        default: m.UniversalSolverStudio,
      })),
    { studioName: 'Universal Logic Solver' }
  ),
  ProductCompanyMasterBankView: withLazyStudio(
    () =>
      import('../components/interview/ProductCompanyMasterBankView').then((m) => ({
        default: m.ProductCompanyMasterBankView,
      })),
    { studioName: 'Product Company Master Bank' }
  ),
  Patterns28RoadmapView: withLazyStudio(
    () =>
      import('../components/Patterns28RoadmapView').then((m) => ({
        default: m.Patterns28RoadmapView,
      })),
    { studioName: '28-Pattern DSA Roadmap' }
  ),
  SeniorMasteryStudySuite: withLazyStudio(
    () =>
      import('../features/senior-mastery/SeniorMasteryStudySuite').then((m) => ({
        default: m.SeniorMasteryStudySuite,
      })),
    { studioName: 'Senior Mastery Study Guide' }
  ),
  IntelligentEngineStudio: withLazyStudio(
    () =>
      import('../features/intelligent-engine/components/IntelligentEngineStudio').then((m) => ({
        default: m.IntelligentEngineStudio,
      })),
    { studioName: 'Concept Knowledge Engine' }
  ),
  ProfileStatsView: withLazyStudio(
    () =>
      import('../components/ProfileStatsView').then((m) => ({
        default: m.ProfileStatsView,
      })),
    { studioName: 'Profile & Statistics' }
  ),
  CommunityHubView: withLazyStudio(
    () =>
      import('../components/CommunityHubView').then((m) => ({
        default: m.CommunityHubView,
      })),
    { studioName: 'Community Hub' }
  ),
  OodPrinciplesStudio: withLazyStudio(
    () =>
      import('../components/OodPrinciplesStudio').then((m) => ({
        default: m.OodPrinciplesStudio,
      })),
    { studioName: 'OOPs & OOD Studio' }
  ),
  AiEngineeringStudio: withLazyStudio(
    () =>
      import('../components/AiEngineeringStudio').then((m) => ({
        default: m.AiEngineeringStudio,
      })),
    { studioName: 'AI Engineering Studio' }
  ),
  AIEngineeringAcademy: withLazyStudio(
    () =>
      import('../features/ai-academy/components/AIEngineeringAcademy').then((m) => ({
        default: m.AIEngineeringAcademy,
      })),
    { studioName: 'AI Engineering Academy' }
  ),
  MicroservicesEngineeringAcademy: withLazyStudio(
    () =>
      import('../components/MicroservicesEngineeringAcademy').then((m) => ({
        default: m.MicroservicesEngineeringAcademy,
      })),
    { studioName: 'Microservices Engineering Academy' }
  ),
  FdeEngineeringAcademy: withLazyStudio(
    () =>
      import('../features/fde-academy/FdeEngineeringAcademy').then((m) => ({
        default: m.FdeEngineeringAcademy,
      })),
    { studioName: 'Forward Deployed Engineer (FDE) Academy' }
  ),
  PublishedLessonView: withLazyStudio(
    () =>
      import('../features/intelligent-engine/components/PublishedLessonView').then((m) => ({
        default: m.PublishedLessonView,
      })),
    { studioName: 'Published Lesson' }
  ),
  OperatingSystemsStudio: withLazyStudio(
    () =>
      import('../components/os/OperatingSystemsStudio').then((m) => ({
        default: m.OperatingSystemsStudio,
      })),
    { studioName: 'Operating Systems Mastery Studio' }
  ),
  DatabaseInternalsStudio: withLazyStudio(
    () =>
      import('../components/database/DatabaseInternalsStudio').then((m) => ({
        default: m.DatabaseInternalsStudio,
      })),
    { studioName: 'Database Internals Studio' }
  ),
  LanguagesTutorialStudio: withLazyStudio(
    () =>
      import('../components/languages/LanguagesTutorialStudio').then((m) => ({
        default: m.LanguagesTutorialStudio,
      })),
    { studioName: 'Python 3.13+ & Java 21+ Languages Studio' }
  ),
  FullStackSystemsStudio: withLazyStudio(
    () =>
      import('../components/fullstack/FullStackSystemsStudio').then((m) => ({
        default: m.FullStackSystemsStudio,
      })),
    { studioName: 'Full-Stack Systems & AI Architecture Lab' }
  ),
  DsaGamesStudio: withLazyStudio(
    () =>
      import('../features/dsa-games/components/DsaGamesStudio').then((m) => ({
        default: m.DsaGamesStudio,
      })),
    { studioName: 'AlgoForge Games Arcade' }
  ),
  DevOpsCloudStudio: withLazyStudio(
    () =>
      import('../components/devops/DevOpsCloudStudio').then((m) => ({
        default: m.DevOpsCloudStudio,
      })),
    { studioName: 'DevOps & Cloud Engineering Studio' }
  ),
  Library: withLazyStudio(() => import('../features/library/Library'), {
    studioName: 'Learning library',
  }),
  StartHere: withLazyStudio(
    () =>
      import('../features/start/StartHere').then((m) => ({
        default: m.StartHere,
      })),
    { studioName: 'Start here' }
  ),
  FlightSimulatorStudio: withLazyStudio(
    () =>
      import('../components/flight/FlightSimulatorStudio').then((m) => ({
        default: m.FlightSimulatorStudio,
      })),
    { studioName: 'SDLC & System Architecture Flight Simulator' }
  ),
  ClassicLabView: withLazyStudio(
    () => import('./ClassicLabView').then((m) => ({ default: m.ClassicLabView })),
    { studioName: '5-Stage Interactive Lab' }
  ),
  BigTechTrainerView: withLazyStudio(
    () => import('./BigTechTrainerView').then((m) => ({ default: m.BigTechTrainerView })),
    { studioName: 'Big Tech Pattern Trainer' }
  ),
} as const;

export interface NavStudioItem {
  id: TopView;
  label: string;
  group: 'Core' | 'DSA & Logic' | 'Systems & Cloud' | 'Engineering' | 'Practice';
  icon: ComponentType<{ className?: string }>;
  preload?: () => Promise<void>;
}

export const PRIMARY_NAV_MANIFEST: readonly NavStudioItem[] = [
  { id: 'start', label: 'Start here', group: 'Core', icon: GraduationCap, preload: MicroFrontends.StartHere.preload },
  { id: 'pattern-forge', label: 'Pattern Forge', group: 'Core', icon: BookOpen, preload: MicroFrontends.UnifiedPatternForgeWorkspace.preload },
  { id: 'workspace', label: 'Curriculum', group: 'DSA & Logic', icon: Layers, preload: MicroFrontends.CurriculumWorkbench.preload },
  { id: 'algorithms', label: 'Algorithms', group: 'DSA & Logic', icon: GitBranch, preload: MicroFrontends.AlgorithmsStudio.preload },
  { id: 'solver', label: 'Logic Solver', group: 'DSA & Logic', icon: BrainCircuit, preload: MicroFrontends.UniversalSolverStudio.preload },
  { id: 'fuzzy-search', label: 'N-Gram Lab', group: 'DSA & Logic', icon: Search, preload: MicroFrontends.NGramFuzzyStudio.preload },
  { id: 'roadmap', label: 'Topic Bank', group: 'Practice', icon: BookOpen, preload: MicroFrontends.Patterns28RoadmapView.preload },
  { id: 'dsa-games', label: 'Games Arcade', group: 'Practice', icon: Gamepad2, preload: MicroFrontends.DsaGamesStudio.preload },
  { id: 'sprint', label: 'Sprint', group: 'Practice', icon: Timer, preload: MicroFrontends.SprintWarRoomDashboard.preload },
  { id: 'community', label: 'Community', group: 'Practice', icon: Users, preload: MicroFrontends.CommunityHubView.preload },
  { id: 'system-design', label: 'System Design', group: 'Systems & Cloud', icon: Network, preload: MicroFrontends.SystemDesignStudio.preload },
  { id: 'db-internals', label: 'DB Internals', group: 'Systems & Cloud', icon: Database, preload: MicroFrontends.DatabaseInternalsStudio.preload },
  { id: 'os-internals', label: 'Operating Systems', group: 'Systems & Cloud', icon: HardDrive, preload: MicroFrontends.OperatingSystemsStudio.preload },
  { id: 'microservices', label: 'Microservices', group: 'Systems & Cloud', icon: Network, preload: MicroFrontends.MicroservicesEngineeringAcademy.preload },
  { id: 'devops-cloud', label: 'DevOps & Cloud', group: 'Systems & Cloud', icon: Cloud, preload: MicroFrontends.DevOpsCloudStudio.preload },
  { id: 'flight-simulator', label: 'Flight Sim', group: 'Systems & Cloud', icon: Plane, preload: MicroFrontends.FlightSimulatorStudio.preload },
  { id: 'ood', label: 'OOPs & OOD', group: 'Engineering', icon: Box, preload: MicroFrontends.OodPrinciplesStudio.preload },
  { id: 'languages', label: 'Languages', group: 'Engineering', icon: Languages, preload: MicroFrontends.LanguagesTutorialStudio.preload },
  { id: 'full-stack', label: 'Full-Stack Lab', group: 'Engineering', icon: Shapes, preload: MicroFrontends.FullStackSystemsStudio.preload },
  { id: 'knowledge-engine', label: 'Concept Engine', group: 'Engineering', icon: Lightbulb, preload: MicroFrontends.IntelligentEngineStudio.preload },
  { id: 'ai-academy', label: 'AI Academy', group: 'Engineering', icon: GraduationCap, preload: MicroFrontends.AIEngineeringAcademy.preload },
  { id: 'ai-engineering', label: 'AI Engineer', group: 'Engineering', icon: Bot, preload: MicroFrontends.AiEngineeringStudio.preload },
  { id: 'fde-academy', label: 'FDE Academy', group: 'Engineering', icon: Briefcase, preload: MicroFrontends.FdeEngineeringAcademy.preload },
] as const;

const PRELOAD_BY_VIEW: Partial<Record<TopView, () => Promise<void>>> = {
  ...Object.fromEntries(PRIMARY_NAV_MANIFEST.map((item) => [item.id, item.preload])),
  revision: MicroFrontends.QuickRevisionHub.preload,
  'skill-tree': MicroFrontends.NoobToProSkillTree.preload,
  schemas: MicroFrontends.SchemasReferenceView.preload,
  profile: MicroFrontends.ProfileStatsView.preload,
};

/** Pre-warms the lazy chunk for a view on hover, focus, or intent signal. */
export function prefetchMicroFrontend(view: TopView): void {
  PRELOAD_BY_VIEW[view]?.();
}
