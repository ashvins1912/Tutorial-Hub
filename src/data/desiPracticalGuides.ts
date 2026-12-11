import {
  DESI_PRACTICAL_GUIDES_PART_1,
  type DesiPracticalGuide,
} from './desiPracticalGuidesPart1';
import { DESI_PRACTICAL_GUIDES_PART_2 } from './desiPracticalGuidesPart2';

export type { DesiPracticalGuide };

/**
 * 100% coverage of practical, plain-English guides for all 60 core Desi Mental Model topics
 * plus all 6 Operating Systems bespoke module models (66 total).
 */
export const DESI_PRACTICAL_GUIDES: Record<string, DesiPracticalGuide> = {
  ...DESI_PRACTICAL_GUIDES_PART_1,
  ...DESI_PRACTICAL_GUIDES_PART_2,
};

export function getDesiPracticalGuide(topicId: string): DesiPracticalGuide | null {
  return DESI_PRACTICAL_GUIDES[topicId] ?? null;
}
