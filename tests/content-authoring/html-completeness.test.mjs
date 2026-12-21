import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { SENIOR_MASTERY_GUIDE } from '../../src/data/seniorMasteryGuide.ts';
import { CURRICULUM_TOPICS } from '../../src/features/topics/data/curriculumIndex.ts';
import { DSA28_PATTERNS } from '../../src/data/dsa28Patterns.ts';
import { REAL_WORLD_SYSTEM_BLUEPRINTS } from '../../src/data/realWorldSystemBlueprintsData.ts';
import { THIRTY_CASE_STUDIES } from '../../src/data/caseStudies30MasterbookData.ts';
import {
  BLUEPRINT_TO_GUIDE_APP,
  CASE_STUDY_TO_GUIDE_APP,
  CURRICULUM_TO_GUIDE_TOPIC,
  PATTERN28_TO_GUIDE_TOPIC,
  findGuideProblemByTitle,
  getGuideAppForBlueprint,
  getGuideAppForCaseStudy,
  getGuideTopicForCurriculum,
  getGuideTopicForPattern28,
} from '../../src/data/seniorGuideCrossLinks.ts';
import { STUDIO_KNOWLEDGE_PROFILES } from '../../src/data/knowledgeLinkRegistry.ts';

test('Every single DSA Curriculum topic and 28-Pattern entry resolves to a real HTML guide topic', () => {
  assert.equal(CURRICULUM_TOPICS.length, 22);
  for (const t of CURRICULUM_TOPICS) {
    assert.ok(CURRICULUM_TO_GUIDE_TOPIC[t.id], `Unmapped curriculum topic: ${t.id}`);
    assert.ok(getGuideTopicForCurriculum(t.id), `Invalid guide topic for curriculum ${t.id}`);
  }

  assert.equal(DSA28_PATTERNS.length, 28);
  for (const p of DSA28_PATTERNS) {
    assert.ok(PATTERN28_TO_GUIDE_TOPIC[p.id], `Unmapped pattern28: ${p.id}`);
    assert.ok(getGuideTopicForPattern28(p.id), `Invalid guide topic for pattern28 ${p.id}`);
  }
});

test('Overlapping System Design blueprints, case studies, and 28-Pattern problems link to real HTML entries', () => {
  const bpIds = new Set(REAL_WORLD_SYSTEM_BLUEPRINTS.map((b) => b.id));
  for (const bpId of Object.keys(BLUEPRINT_TO_GUIDE_APP)) {
    assert.ok(bpIds.has(bpId), `Unknown blueprint ID in bridge: ${bpId}`);
    assert.ok(getGuideAppForBlueprint(bpId), `Invalid guide app for blueprint: ${bpId}`);
  }

  const csIds = new Set(THIRTY_CASE_STUDIES.map((c) => c.id));
  for (const csId of Object.keys(CASE_STUDY_TO_GUIDE_APP)) {
    assert.ok(csIds.has(csId), `Unknown case study ID in bridge: ${csId}`);
    assert.ok(getGuideAppForCaseStudy(csId), `Invalid guide app for case study: ${csId}`);
  }

  const matched = DSA28_PATTERNS.flatMap((p) => p.problems).filter((p) =>
    findGuideProblemByTitle(p.title)
  );
  assert.ok(matched.length >= 90, `Expected >= 90 Pattern-28 problems matched in 450 bank, got ${matched.length}`);
});

test('All existing target studios mount inline Senior Mastery enhancements or bridges', () => {
  const checks = [
    ['src/features/topics/components/TheoryMentalModelPane.tsx', 'SeniorGuideTopicBanner'],
    ['src/components/Patterns28RoadmapView.tsx', 'SeniorGuideTopicBanner'],
    ['src/components/Patterns28RoadmapView.tsx', 'findGuideProblemByTitle'],
    ['src/components/system-design/RealWorldArchitecturesAndInterviewLab.tsx', 'SeniorGuideSystemAppBanner'],
    ['src/components/SystemDesignStudio.tsx', 'senior-15-apps:'],
    ['src/features/senior-mastery/SystemDesignMasterySection.tsx', 'requestedAppId'],
    ['src/components/database/DatabaseInternalsStudio.tsx', 'db-sql-playbook'],
    ['src/components/languages/LanguagesTutorialStudio.tsx', 'java-toolkit-custom-ds'],
    ['src/components/shared/TopicBridgeBar.tsx', 'targetSubSection'],
  ];
  for (const [file, token] of checks) {
    const src = readFileSync(file, 'utf8');
    assert.ok(src.includes(token), `${file} missing expected inline enhancement token: ${token}`);
  }

  const linkedStudios = Object.values(STUDIO_KNOWLEDGE_PROFILES).filter((profile) =>
    profile.links.some((l) => Boolean(l.targetSubSection))
  );
  assert.ok(linkedStudios.length >= 7, `Expected >= 7 studios with direct senior targetSubSection links`);
});

test('All 211 nested schema keys from source HTML exist in rendered senior-mastery UI', () => {
  const html = readFileSync('public/assets/aistudio/dsa-java-complete-guide__1__4f33b753.html', 'utf8');
  const match = html.match(/<script[^>]*id="artifact-data"[^>]*>([\s\S]*?)<\/script>/i);
  assert.ok(match, 'Source HTML missing #artifact-data script');
  const data = JSON.parse(match[1]);

  const smDir = 'src/features/senior-mastery';
  const smCode = readdirSync(smDir)
    .filter((f) => f.endsWith('.tsx'))
    .map((f) => readFileSync(`${smDir}/${f}`, 'utf8'))
    .join('\n');

  const leaves = new Set();
  const walk = (node) => {
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) {
        leaves.add(k);
        walk(v);
      }
    }
  };
  walk(data);

  for (const leaf of leaves) {
    assert.ok(new RegExp(`\\b${leaf}\\b`).test(smCode), `HTML field not rendered in senior-mastery UI: ${leaf}`);
  }

  assert.equal(SENIOR_MASTERY_GUIDE.problemBank.length, 450);
  assert.ok(readFileSync('docs/HTML_CONTENT_COMPLETENESS.md', 'utf8').includes('695'));
});
