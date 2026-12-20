import { SYSTEM_CRISIS_SCENARIOS } from './systemDesignScenarios';
import { SYSTEM_CRISIS_EXTRA_SCENARIOS } from './systemDesignExtraScenarios';
import { FDE_CRISIS_SCENARIOS } from './fdeCrisisScenarios';
import type { SystemCrisisScenario } from '../types';

/**
 * Combined deck of 16 real-time System Design & FDE live-ops incident scenarios
 * covering ticket drops, payments, GPS ingestion, chat WebSockets, video CDNs,
 * rate limiting, LLM GPU serving, Postgres pooling, cache penetration, and
 * Forward Deployed Engineering customer escalations.
 */
export const ALL_SYSTEM_CRISIS_SCENARIOS: SystemCrisisScenario[] = [
  ...SYSTEM_CRISIS_SCENARIOS,
  ...SYSTEM_CRISIS_EXTRA_SCENARIOS,
  ...FDE_CRISIS_SCENARIOS,
];
