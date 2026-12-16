import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { lessons, studyPaths } from '../src/features/start/lessons.ts';
import { studyUnit } from '../src/features/start/adapter.ts';
import { books } from '../src/features/start/books.ts';
import { activities } from '../src/features/start/studioActivities.ts';
import { scenarios } from '../server/data/workshopChecks.ts';
import { workshops } from '../src/features/start/workshops.ts';
import { DSA28_PATTERNS } from '../src/data/dsa28Patterns.ts';
import { exercises } from '../src/features/start/patterns.ts';
import { dsaGuides, aiGuides } from '../src/features/start/guides.ts';
import { evaluateLearningProgress } from '../shared/learningStageEngine.ts';
import { interviewHints } from '../shared/interviewHints.ts';
import { MASTER_INTERVIEW_PROBLEM_ADDITIONS } from '../shared/masterInterviewInventory.ts';
import { PATTERN_FORGE_TOPICS } from '../shared/patternForgeCurriculum.ts';
import { readChecks } from '../server/data/startChecks.ts';

const registry = JSON.parse(readFileSync('docs/learning-surface-registry.json', 'utf8'));
const ledger = JSON.parse(readFileSync('docs/100_PERCENT_AUDIT_LEDGER.json', 'utf8'));
const quality = JSON.parse(readFileSync('docs/learning-content-quality-audit.json', 'utf8'));
const sources = new Set(ledger.paths.map((row) => row.path));
const data = readdirSync('src', { recursive: true })
  .filter((path) => /(^|\/)data\/.*\.tsx?$/.test(path))
  .map((path) => 'src/' + path);
assert.deepEqual(
  data.filter((path) => !sources.has(path)),
  [],
  'Register the curriculum data files before release.',
);
const assets = readdirSync('public/assets/aistudio').filter((name) => name.endsWith('.pdf'));
assert.deepEqual(new Set(books.map((b) => b.file)), new Set(assets));
const reviewCandidates = ['src', 'shared', 'server']
  .flatMap((folder) =>
    readdirSync(folder, { recursive: true })
      .filter((name) => /\.tsx?$/.test(name))
      .map((name) => folder + '/' + name),
  )
  .filter((name) => !sources.has(name))
  .sort();
const units = lessons.map(studyUnit);
for (const unit of units) {
  const status = evaluateLearningProgress(unit, []);
  assert.equal(status.contractValid, true, JSON.stringify(status.contractIssues));
  assert.equal(status.allStagesComplete, false);
}
const { programs, aliases } = JSON.parse(readFileSync('src/features/start/interviewPrograms.json', 'utf8'));
const traces = JSON.parse(readFileSync('src/features/start/interviewTraces.json', 'utf8'));
const allSlugs = MASTER_INTERVIEW_PROBLEM_ADDITIONS.map((p) => p.slug);
assert.deepEqual([...Object.keys(programs), ...Object.keys(aliases)].sort(), [...allSlugs].sort());
for (const slug of allSlugs) {
  const id = aliases[slug] ?? slug;
  assert.ok(programs[id]?.cases.length >= 2 && traces[id]?.length, slug);
}
const workshopRows = DSA28_PATTERNS.map(({ id, problems }) => {
  const w = workshops[id];
  assert.ok(w && dsaGuides[w.reading] && exercises[id], id);
  return {
    id,
    scoredPractice: Object.hasOwn(scenarios, id),
    concepts: w.concepts.length,
    walkthroughs: [exercises[id].trace, ...w.traces].length,
    comparisons: w.comparisons.length,
    linkedProblems: new Set(problems.map((p) => p.url)).size,
    boundaries: w.edges.length,
    debugging: Boolean(w.debug[1]),
    combined: Boolean(w.mixed[1]),
    transferWithFeedback: Boolean(exercises[id].transfer && w.reflection),
  };
});
assert.deepEqual(
  Object.keys(activities).sort(),
  registry.surfaces
    .map((s) => s.id)
    .filter((id) => id !== 'start')
    .sort(),
);
assert.deepEqual(Object.keys(scenarios).sort(), workshopRows.map((w) => w.id).sort());
const report = {
  inventory: ledger.baseline,
  dataFiles: data.length,
  pagesWithStudyNotes: books.reduce((total, b) => total + b.pages.length, 0),
  beginnerUnits: units.length,
  learningPaths: studyPaths.length,
  formativeQuestions: lessons.reduce((n, l) => n + readChecks(l.id).length, 0),
  modulesWithGuidedReading: Object.keys(dsaGuides).length,
  aiPhasesWithGuidedReading: Object.keys(aiGuides).length,
  patternExamples: Object.keys(exercises).length,
  studioExercises: Object.keys(activities).length,
  guidedWorkshops: workshopRows.length,
  scoredWorkshops: Object.keys(scenarios).length,
  scoredInputVariants: new Set(
    Object.values(scenarios).flatMap((generate) => [4, 5, 6, 7, 8, 9].map((n) => generate(n)[0])),
  ).size,
  guidedWalkthroughs: workshopRows.reduce((total, row) => total + row.walkthroughs, 0),
  patternPilots: PATTERN_FORGE_TOPICS.filter((t) => t.isPilotReference).length,
  interviewPracticeEntries: allSlugs.length,
  distinctPythonPrograms: Object.keys(programs).length,
  distinctProgramCases: Object.values(programs).reduce((n, p) => n + p.cases.length, 0),
  recordedTraces: Object.keys(traces).length,
  interviewHints: Object.keys(interviewHints).length,
  interviewSeedDrafts: MASTER_INTERVIEW_PROBLEM_ADDITIONS.filter((p) => p.contentStatus === 'in-progress')
    .length,
  reviewedPaths: ledger.counts.reviewedPaths,
  verifiedUnitsInLedger: ledger.counts.verifiedUnits,
  surfacesWithLearnerValidation: quality.surfaces.filter((s) => s.verificationStatus === 'learning_validated')
    .length,
  unclassifiedSources: reviewCandidates.length,
  limitations:
    'Counts describe static material. UI variants, external content and live database records require separate review.',
};
if (process.argv.includes('--details')) {
  report.unclassifiedPaths = reviewCandidates;
  report.surfaces = registry.surfaces.map((s) => ({
    view: s.id,
    firstExercise: activities[s.id]?.[0],
    exerciseReference: activities[s.id]?.[6],
    data: s.dataSources.length,
    components: s.componentPaths.length,
    status: quality.surfaces.find((v) => v.surfaceId === s.id)?.contentStatus,
  }));
  report.units = units;
  report.workshops = workshopRows;
  report.interview = MASTER_INTERVIEW_PROBLEM_ADDITIONS.map((p) => ({
    slug: p.slug,
    topic: p.topicId,
    practiceProgram: aliases[p.slug] ?? p.slug,
    practiceCases: programs[aliases[p.slug] ?? p.slug].cases.length,
    hasHint: !!interviewHints[p.slug],
    status: p.contentStatus,
  }));
}
console.log(JSON.stringify(report, null, 2));
