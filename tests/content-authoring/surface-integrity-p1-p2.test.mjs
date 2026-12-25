import test from 'node:test';
import assert from 'node:assert/strict';

import {
  AI_ENGINEERING_PHASES,
  TOTAL_AI_PHASES,
} from '../../src/data/aiEngineeringData.ts';
import {
  FRONTIER_LLM_PLATFORMS,
  LLM_INTERNAL_ALGORITHMS,
} from '../../src/data/llmFrontierArchitectureData.ts';
import {
  DEVOPS_CLOUD_MAPPING_MATRIX,
  SDLC_PIPELINE_MODULES,
  DEPLOYMENT_STRATEGIES,
  CLI_OUTAGE_SCENARIOS,
} from '../../src/data/devopsCloudCurriculumData.ts';
import {
  DOMAIN_TEMPLATES,
  INFRA_NODE_CATALOG,
  FEATURE_MODULES,
  buildPresetTopology,
  validateTopology,
  generateTopologyMermaid,
} from '../../src/data/flightSimulatorData.ts';
import {
  BACKEND_FRAMEWORKS,
  RUNTIME_VM_SPECS,
  STORYBOARD_FRAMES,
} from '../../src/data/fullStackArchitectureData.ts';
import { SYSTEM_INTERNAL_BLUEPRINTS } from '../../src/data/runtimeAndInfraInternalsData.ts';
import { NGRAM_STAGES, NGRAM_ALGORITHMS } from '../../src/data/ngramTaxonomy.ts';
import {
  LANGUAGE_CONCEPTS,
  LANGUAGE_COMPARISON_PAIRS,
  LANGUAGE_MASTERY_QUIZ,
} from '../../src/data/languagesTutorialData.ts';
import { phases as MICROSERVICES_PHASES } from '../../src/features/library/microservicesCurriculum.ts';
import { OOPS_AND_SOLID_CONCEPTS } from '../../src/data/ood/oopsAndSolidData.ts';
import { PATTERNS_AND_OOD_CONCEPTS } from '../../src/data/ood/patternsAndOodData.ts';
import { EXTENDED_GOF_PATTERNS } from '../../src/data/ood/extendedPatternsData.ts';
import {
  OS_DEFINITION_LENSES,
  PROCESS_STATES_7,
  OS_MASTERY_QUIZ,
} from '../../src/data/operatingSystemsData.ts';
import * as osDesiModels from '../../src/data/osDesiMentalModelsData.ts';
import { TOPIC_RESOURCES, GOLDEN_PATTERN_TEMPLATES } from '../../src/data/academyResources.ts';
import { CORE_ARRAY_PATTERNS } from '../../src/data/coreArrayPatternsGuide.ts';
import { MONGOOSE_SCHEMAS_SOURCE } from '../../src/data/mongooseSchemas.ts';
import { COMPLETE_DSA_ROADMAP, DSA_LEVELS } from '../../src/data/completeDsaRoadmap.ts';
import { CURRICULUM_TIERS, CURRICULUM_PATTERNS } from '../../src/data/curriculum.ts';
import { buildStaticSystemProblemCatalog } from '../../src/features/solver-studio/systemProblemsAdapter.ts';
import { PROBLEMS } from '../../src/data/problems.ts';
import { BIG_TECH_TOPICS, BIG_TECH_36_PROBLEMS } from '../../server/seed/bigTechTopicSeed.ts';
import { HIGH_ROI_45_PROBLEMS } from '../../src/data/highRoi45.ts';
import { activities as STUDIO_ACTIVITIES } from '../../src/features/start/studioActivities.ts';

test('ai-engineering, devops-cloud, and full-stack datasets are populated and valid', () => {
  assert.equal(AI_ENGINEERING_PHASES.length, TOTAL_AI_PHASES);
  assert.ok(FRONTIER_LLM_PLATFORMS.length >= 3);
  assert.ok(LLM_INTERNAL_ALGORITHMS.length >= 3);

  assert.ok(DEVOPS_CLOUD_MAPPING_MATRIX.length >= 3);
  assert.ok(SDLC_PIPELINE_MODULES.length >= 3);
  assert.ok(DEPLOYMENT_STRATEGIES.length >= 3);
  assert.ok(CLI_OUTAGE_SCENARIOS.length >= 3);

  assert.ok(BACKEND_FRAMEWORKS.length >= 3);
  assert.ok(RUNTIME_VM_SPECS.length >= 2);
  assert.ok(STORYBOARD_FRAMES.length >= 3);
  assert.ok(SYSTEM_INTERNAL_BLUEPRINTS.length >= 3);
});

test('flight-simulator topology builder, validator, and Mermaid generator work end-to-end', () => {
  assert.ok(DOMAIN_TEMPLATES.length >= 3);
  assert.ok(Object.keys(INFRA_NODE_CATALOG).length >= 5);
  assert.ok(FEATURE_MODULES.length >= 3);
  const preset = buildPresetTopology(DOMAIN_TEMPLATES[0].id);
  assert.ok(preset.nodes.length > 0);
  const issues = validateTopology(preset.nodes, preset.edges, 100_000, 100, ['feat-auth']);
  assert.ok(Array.isArray(issues) && issues.length >= 1);
  const mermaid = generateTopologyMermaid(preset.nodes, preset.edges);
  assert.ok(mermaid.includes('graph') || mermaid.includes('flowchart'));
});

test('fuzzy-search, languages, microservices, ood, and os-internals datasets are valid', () => {
  assert.ok(NGRAM_STAGES.length >= 3);
  assert.ok(NGRAM_ALGORITHMS.length >= 5);

  assert.ok(LANGUAGE_CONCEPTS.length >= 5);
  assert.ok(LANGUAGE_COMPARISON_PAIRS.length >= 3);
  assert.ok(LANGUAGE_MASTERY_QUIZ.length >= 5);

  assert.equal(MICROSERVICES_PHASES.length, 5);

  assert.ok(OOPS_AND_SOLID_CONCEPTS.length >= 5);
  assert.ok(PATTERNS_AND_OOD_CONCEPTS.length >= 5);
  assert.ok(EXTENDED_GOF_PATTERNS.length >= 5);

  assert.ok(OS_DEFINITION_LENSES.length >= 2);
  assert.ok(PROCESS_STATES_7.length >= 5);
  assert.ok(OS_MASTERY_QUIZ.length >= 5);
  assert.equal(Object.keys(osDesiModels.OS_MODULE_DESI_MODELS).length, 6);
  for (const [key, model] of Object.entries(osDesiModels.OS_MODULE_DESI_MODELS)) {
    assert.ok(model && typeof model === 'object', `OS_MODULE_DESI_MODELS.${key} invalid`);
  }
});

test('revision, schemas, skill-tree, solver, sprint, and community datasets are valid', () => {
  assert.ok(TOPIC_RESOURCES.length >= 11);
  assert.ok(GOLDEN_PATTERN_TEMPLATES.length >= 5);
  assert.ok(CORE_ARRAY_PATTERNS.length >= 10);

  assert.ok(typeof MONGOOSE_SCHEMAS_SOURCE === 'string' && MONGOOSE_SCHEMAS_SOURCE.length > 200);

  assert.ok(COMPLETE_DSA_ROADMAP.length >= 5);
  assert.ok(DSA_LEVELS.length >= 3);
  assert.ok(CURRICULUM_TIERS.length >= 3);
  assert.ok(CURRICULUM_PATTERNS.length >= 5);

  const staticCatalog = buildStaticSystemProblemCatalog();
  assert.ok(staticCatalog.length >= PROBLEMS.length);
  assert.ok(PROBLEMS.length >= 23);

  assert.ok(BIG_TECH_TOPICS.length >= 5);
  assert.ok(BIG_TECH_36_PROBLEMS.length >= 36);
  assert.ok(HIGH_ROI_45_PROBLEMS.length >= 45);

  assert.ok(Object.keys(STUDIO_ACTIVITIES).length >= 20);
});
