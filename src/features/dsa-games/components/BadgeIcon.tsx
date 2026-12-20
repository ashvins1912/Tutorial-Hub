import {
  Award,
  BrainCircuit,
  Compass,
  Crown,
  Database,
  Feather,
  Flame,
  Globe,
  GraduationCap,
  Layers,
  Server,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import type { BadgeDefinition } from '../types';

export function BadgeIcon({
  iconKey,
  className = 'h-5 w-5',
}: {
  iconKey: BadgeDefinition['iconKey'];
  className?: string;
}) {
  switch (iconKey) {
    case 'trophy':
      return <Trophy className={className} aria-hidden="true" />;
    case 'compass':
      return <Compass className={className} aria-hidden="true" />;
    case 'layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'zap':
      return <Zap className={className} aria-hidden="true" />;
    case 'target':
      return <Target className={className} aria-hidden="true" />;
    case 'feather':
      return <Feather className={className} aria-hidden="true" />;
    case 'flame':
      return <Flame className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'award':
      return <Award className={className} aria-hidden="true" />;
    case 'graduation':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'crown':
      return <Crown className={className} aria-hidden="true" />;
    case 'globe':
      return <Globe className={className} aria-hidden="true" />;
    case 'server':
      return <Server className={className} aria-hidden="true" />;
    case 'database':
      return <Database className={className} aria-hidden="true" />;
    case 'brain':
      return <BrainCircuit className={className} aria-hidden="true" />;
  }
}
