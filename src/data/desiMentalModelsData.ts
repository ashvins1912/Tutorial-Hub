import { DESI_MODELS_PART_1 } from './desiMentalModelsPart1';
import { DESI_MODELS_PART_2 } from './desiMentalModelsPart2';
import { DESI_MODELS_PART_3 } from './desiMentalModelsPart3';
import { DESI_MODELS_PART_4_DSA_DEVOPS } from './desiMentalModelsPart4DsaDevops';
import { DESI_MODELS_PART_5_OS_DB } from './desiMentalModelsPart5OsDb';
import { DESI_MODELS_PART_6_OOD_MICRO } from './desiMentalModelsPart6OodMicro';
import { DESI_MODELS_PART_7_CLOUD_AI_NET } from './desiMentalModelsPart7CloudAiNet';
import type { DesiDomainId, DesiMentalModelTopic } from './desiMentalModelsTypes';

export * from './desiMentalModelsTypes';

export const DESI_MENTAL_MODEL_TOPICS: DesiMentalModelTopic[] = [
  ...DESI_MODELS_PART_1.filter((t) => t.domain === 'dsa'),
  ...DESI_MODELS_PART_4_DSA_DEVOPS.filter((t) => t.domain === 'dsa'),
  ...DESI_MODELS_PART_5_OS_DB,
  ...DESI_MODELS_PART_6_OOD_MICRO,
  ...DESI_MODELS_PART_1.filter((t) => t.domain === 'devops'),
  ...DESI_MODELS_PART_4_DSA_DEVOPS.filter((t) => t.domain === 'devops'),
  ...DESI_MODELS_PART_2.filter((t) => t.domain === 'cloud-system-design'),
  ...DESI_MODELS_PART_7_CLOUD_AI_NET.filter((t) => t.domain === 'cloud-system-design'),
  ...DESI_MODELS_PART_2.filter((t) => t.domain === 'ai-llm'),
  ...DESI_MODELS_PART_7_CLOUD_AI_NET.filter((t) => t.domain === 'ai-llm'),
  ...DESI_MODELS_PART_3,
  ...DESI_MODELS_PART_7_CLOUD_AI_NET.filter((t) => t.domain === 'fullstack-network'),
];

export interface DesiDomainMeta {
  id: DesiDomainId;
  label: string;
  shortLabel: string;
  tagline: string;
}

export const DESI_DOMAINS: DesiDomainMeta[] = [
  {
    id: 'dsa',
    label: 'Data Structures & Algorithms',
    shortLabel: 'DSA',
    tagline: 'Rajdhani coaches, temple tokens, AIIMS triage, Bhool Bhulaiyaa maze & Rummy cards',
  },
  {
    id: 'os-db-core',
    label: 'OS, Databases & Core CS',
    shortLabel: 'OS & DB',
    tagline: 'Shared kitchens, hostel study tables, passbook MVCC, state RTO shards & punch-card Bloom filters',
  },
  {
    id: 'ood-microservices',
    label: 'OOP, Design Patterns & Microservices',
    shortLabel: 'OOP & Micro',
    tagline: '3-pin wall sockets, MCB circuit breakers, mall food courts, Goa trip sagas & chai-wala event loops',
  },
  {
    id: 'devops',
    label: 'DevOps, K8s & SRE',
    shortLabel: 'DevOps & SRE',
    tagline: 'Mumbai Dabbawala tiffins, Haldiram factory, franchise GitOps, PG cgroups & Metro fire drills',
  },
  {
    id: 'cloud-system-design',
    label: 'Cloud, System Design & FinTech',
    shortLabel: 'Cloud & HLD',
    tagline: 'Wedding buffet hash rings, UPI double-tap guard, Sabzi Mandi matching engine & Bahi-Khata ledgers',
  },
  {
    id: 'ai-llm',
    label: 'AI, LLMs & Spring AI 2.x',
    shortLabel: 'AI & Spring AI',
    tagline: 'UPSC prep, NCERT open-book RAG, rough-work KV cache, MBBS LoRA & wedding-committee agents',
  },
  {
    id: 'fullstack-network',
    label: 'Full-Stack, Networking & Security',
    shortLabel: 'Full-Stack & Net',
    tagline: 'India Post PIN codes, "Hello-Sunai De Raha Hai" TCP, radio SSE, tracing-paper Fiber & gate-pass security',
  },
];
