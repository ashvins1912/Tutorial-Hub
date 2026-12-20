import { SYSTEM_CRISIS_SCENARIOS } from './systemDesignScenarios';
import { SYSTEM_CRISIS_EXTRA_SCENARIOS } from './systemDesignExtraScenarios';
import type { SystemCrisisScenario } from '../types';

/**
 * Combined deck of 12 real-time System Design live-ops incident scenarios
 * covering ticket drops, payments, GPS ingestion, chat WebSockets, video CDNs,
 * rate limiting, LLM GPU serving, Postgres pooling, and cache penetration.
 */
export const ALL_SYSTEM_CRISIS_SCENARIOS: SystemCrisisScenario[] = [
  ...SYSTEM_CRISIS_SCENARIOS,
  ...SYSTEM_CRISIS_EXTRA_SCENARIOS,
];
