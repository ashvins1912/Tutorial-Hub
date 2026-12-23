import test from 'node:test';
import assert from 'node:assert/strict';
import { CURRICULUM_TOPICS } from './data/curriculumIndex';
import {
  UNIFIED_DSA_CHAPTER_MAP,
  getCurriculumTopicIdForGuideTopic,
  resolveUnifiedDsaChapter,
} from '../../data/dsaUnifiedChapterRegistry';
import { GUIDE_TOPICS, SENIOR_MASTERY_GUIDE } from '../../data/seniorMasteryGuide';
import { BOYER_MOORE_PATTERNS, CORE_ARRAY_PATTERNS } from '../../data/coreArrayPatternsGuide';
import { DSA_COMPLETE_LESSONS } from '../../data/dsaCompleteLessons';

test('unified DSA chapter registry covers 100% of curriculum, guide, course, custom DS, and core patterns', () => {
  const validGuideIds = new Set(GUIDE_TOPICS.map((t) => t.id));
  const validLessonIds = new Set(DSA_COMPLETE_LESSONS.map((l) => l.id));
  const validCustomDsIds = new Set(SENIOR_MASTERY_GUIDE.customDataStructures.map((c) => c.id));
  const validCoreIds = new Set([
    ...BOYER_MOORE_PATTERNS.map((p) => p.id),
    ...CORE_ARRAY_PATTERNS.map((p) => p.id),
  ]);

  const seenGuide = new Set<string>();
  const seenLessons = new Set<string>();
  const seenCustomDs = new Set<string>();
  const seenCore = new Set<string>();

  assert.equal(CURRICULUM_TOPICS.length, 22);
  for (const topic of CURRICULUM_TOPICS) {
    const entry = UNIFIED_DSA_CHAPTER_MAP[topic.id];
    assert.ok(entry, `Missing unified chapter mapping for curriculum topic: ${topic.id}`);

    for (const id of entry.guideTopicIds) {
      assert.ok(validGuideIds.has(id), `Invalid guideTopicId ${id} in ${topic.id}`);
      seenGuide.add(id);
    }
    for (const id of entry.completeLessonIds) {
      assert.ok(validLessonIds.has(id), `Invalid completeLessonId ${id} in ${topic.id}`);
      seenLessons.add(id);
    }
    for (const id of entry.customDsIds) {
      assert.ok(validCustomDsIds.has(id), `Invalid customDsId ${id} in ${topic.id}`);
      seenCustomDs.add(id);
    }
    for (const id of entry.corePatternIds) {
      assert.ok(validCoreIds.has(id), `Invalid corePatternId ${id} in ${topic.id}`);
      seenCore.add(id);
    }

    const resolved = resolveUnifiedDsaChapter(topic.id);
    assert.ok(resolved.guideTopics.length >= 1, `${topic.id} should resolve at least 1 guide topic`);
  }

  // Zero orphans anywhere across all 5 scattered collections
  assert.deepEqual([...validGuideIds].filter((id) => !seenGuide.has(id)), [], 'Orphaned guide topics');
  assert.deepEqual([...validLessonIds].filter((id) => !seenLessons.has(id)), [], 'Orphaned complete course lessons');
  assert.deepEqual([...validCustomDsIds].filter((id) => !seenCustomDs.has(id)), [], 'Orphaned custom data structures');
  assert.deepEqual([...validCoreIds].filter((id) => !seenCore.has(id)), [], 'Orphaned core array/Boyer-Moore templates');
});

test('every Senior Guide topic resolves back to a real Curriculum topic', () => {
  const currIds = new Set(CURRICULUM_TOPICS.map((t) => t.id));
  for (const g of GUIDE_TOPICS) {
    const target = getCurriculumTopicIdForGuideTopic(g.id);
    assert.ok(currIds.has(target), `Guide topic ${g.id} mapped to invalid curriculum topic ${target}`);
  }
});
