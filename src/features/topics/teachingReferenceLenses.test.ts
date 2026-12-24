import test from 'node:test';
import assert from 'node:assert/strict';
import { CURRICULUM_TOPICS } from './data/curriculumIndex';
import { SENIOR_MASTERY_GUIDE } from '../../data/seniorMasteryGuide';
import { BOYER_MOORE_PATTERNS, CORE_ARRAY_PATTERNS } from '../../data/coreArrayPatternsGuide';
import {
  DSA_TOPIC_LENS_NOTES,
  DSA_WRITER_LENSES,
  PLAIN_SYSTEM_ACRONYMS,
  SD_TOPIC_LENS_NOTES,
  SD_WRITER_LENSES,
  TEACHING_WRITER_LENSES,
  getDsaTopicLensNote,
  getSystemDesignTopicLensNote,
} from '../../data/teachingReferenceLenses';

test('includes all 9 requested writers and books without duplicates', () => {
  assert.equal(TEACHING_WRITER_LENSES.length, 9);
  assert.equal(DSA_WRITER_LENSES.length, 5);
  assert.equal(SD_WRITER_LENSES.length, 4);

  const ids = new Set(TEACHING_WRITER_LENSES.map((w) => w.id));
  assert.deepEqual(
    [...ids].sort(),
    [
      'alex-xu',
      'bhargava',
      'christian-griffiths',
      'cormen',
      'gaurav-sen',
      'karumanchi',
      'kleppmann',
      'vitillo',
      'wengrow',
    ]
  );
  assert.ok(PLAIN_SYSTEM_ACRONYMS.length >= 10);
});

test('covers all 22 curriculum DSA topics with complete 5-lens plain-English notes', () => {
  for (const topic of CURRICULUM_TOPICS) {
    const note = getDsaTopicLensNote(topic.id);
    assert.ok(note, `Missing DSA lens note for curriculum topic: ${topic.id}`);
    assert.ok(note.visualPicture.trim().length > 20, `visualPicture too short for ${topic.id}`);
    assert.ok(note.practicalTradeoff.trim().length > 20, `practicalTradeoff too short for ${topic.id}`);
    assert.ok(note.stepsAndTraps.trim().length > 20, `stepsAndTraps too short for ${topic.id}`);
    assert.ok(note.realWorldLimit.trim().length > 20, `realWorldLimit too short for ${topic.id}`);
    assert.ok(note.whyItWorks.trim().length > 20, `whyItWorks too short for ${topic.id}`);
  }
  assert.equal(Object.keys(DSA_TOPIC_LENS_NOTES).length, CURRICULUM_TOPICS.length);
});

test('covers all 12 system design core topics with complete 4-lens notes', () => {
  const coreTopics = SENIOR_MASTERY_GUIDE.systemDesign.coreTopics;
  for (const sd of coreTopics) {
    const note = getSystemDesignTopicLensNote(sd.id);
    assert.ok(note, `Missing SD lens note for core topic: ${sd.id}`);
    assert.ok(note.plainTranslation.trim().length > 20);
    assert.ok(note.scopeAndFlow.trim().length > 20);
    assert.ok(note.failureAssumption.trim().length > 20);
    assert.ok(note.dataGuarantee.trim().length > 20);
    assert.ok(note.interviewOrder.trim().length > 20);
  }
  assert.equal(Object.keys(SD_TOPIC_LENS_NOTES).length, coreTopics.length);
});

test('all 13 Boyer-Moore & Core Array patterns include plain why, example, and line-by-line walkthrough', () => {
  const allPatterns = [...BOYER_MOORE_PATTERNS, ...CORE_ARRAY_PATTERNS];
  assert.equal(allPatterns.length, 13);
  for (const item of allPatterns) {
    assert.ok(item.plainWhy && item.plainWhy.trim().length > 15, `Missing plainWhy for ${item.id}`);
    assert.ok(item.example && item.example.trim().length > 15, `Missing example for ${item.id}`);
    assert.ok(
      item.lineByLine && item.lineByLine.length >= 2,
      `Missing lineByLine walkthrough for ${item.id}`
    );
  }
});
