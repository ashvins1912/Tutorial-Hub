import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AI_ENGINEERING_CURRICULUM, getAcademyCounts } from '../../src/features/ai-academy/data/aiEngineeringCurriculum.ts';
import { AI_ACADEMY_QUIZ_ANSWERS } from '../../server/data/aiAcademyQuizAnswers.ts';

const lessons = AI_ENGINEERING_CURRICULUM.flatMap((phase) =>
  phase.modules.flatMap((module) => module.lessons.map((lesson) => ({ ...lesson, phaseId: phase.id, moduleId: module.id })))
);

test('AI Engineering Academy includes thirteen complete learning phases', () => {
  const counts = getAcademyCounts();
  assert.equal(counts.phases, 13);
  assert.ok(counts.modules >= 25, `expected at least 25 modules, received ${counts.modules}`);
  assert.ok(counts.lessons >= 68, `expected at least 68 lessons, received ${counts.lessons}`);
  assert.deepEqual(AI_ENGINEERING_CURRICULUM.map((phase) => phase.id), [
    'foundations', 'classical-ml', 'deep-learning', 'genai', 'mlops', 'rag-systems', 'agentic-systems', 'deep-learning-transformers-nlp', 'advanced-ai-production', 'ai-engineer-systems-practicum', 'offline-railway-tracking', 'llm-fine-tuning-engineering', 'ai-accelerator-architecture',
  ]);
});

test('lesson IDs are unique and every lesson has a complete learning structure', () => {
  const ids = lessons.map((lesson) => lesson.id);
  assert.equal(new Set(ids).size, ids.length, 'lesson IDs must be unique');
  for (const lesson of lessons) {
    assert.ok(lesson.why.length > 20, lesson.id + ' needs a motivation section');
    assert.ok(lesson.analogy.length > 20, lesson.id + ' needs a mental model');
    assert.ok(lesson.explanation.length > 30, lesson.id + ' needs an explanation');
    assert.ok(lesson.keyPoints.length >= 3, lesson.id + ' needs key points');
    assert.ok(lesson.workedExample.length > 30, lesson.id + ' needs a worked example');
    assert.ok(lesson.code.length > 20, lesson.id + ' needs an implementation example');
    assert.ok(lesson.steps.length >= 3, lesson.id + ' needs a visual process');
    for (const step of lesson.steps) {
      assert.ok(step.input.length > 0 && step.output.length > 0 && step.failure.length > 0,
        lesson.id + ' step ' + step.title + ' needs input/output/failure detail');
    }
    assert.equal(lesson.question.options.length, 4, lesson.id + ' needs four quiz options');
    assert.equal('answer' in lesson.question, false, lesson.id + ' must not ship the answer key to the browser');
    assert.ok(lesson.question.explanation.length > 20, lesson.id + ' needs quiz explanation');
    assert.ok(lesson.project.length > 30, lesson.id + ' needs an applied project');
    assert.ok(lesson.pitfalls.length >= 3, lesson.id + ' needs practical pitfalls');
    assert.ok(lesson.next.length > 5, lesson.id + ' needs a next step');
  }
});

test('new deep-dive, RAG and agentic lessons contain extended technical explanations', () => {
  const expanded = lessons.filter((lesson) =>
    lesson.moduleId.includes('deep-dive') ||
    lesson.phaseId === 'rag-systems' ||
    lesson.phaseId === 'agentic-systems' ||
    lesson.id === 'rag-chunking-context-design'
  );
  assert.ok(expanded.length >= 30);
  for (const lesson of expanded) {
    assert.ok(lesson.explanation.length > 100, lesson.id + ' needs extended technical depth');
    assert.ok(lesson.workedExample.length > 80, lesson.id + ' needs a substantial worked example');
    assert.ok(lesson.steps.length >= 4, lesson.id + ' needs a four-stage engineering walkthrough');
  }
});

test('server-side quiz keys exactly cover the published curriculum', () => {
  const curriculumIds = new Set(lessons.map((lesson) => lesson.id));
  const answerIds = new Set(Object.keys(AI_ACADEMY_QUIZ_ANSWERS));
  assert.deepEqual([...answerIds].sort(), [...curriculumIds].sort(),
    'every lesson must have one server-side quiz key and no stale quiz keys may remain');
  for (const [lessonId, answer] of Object.entries(AI_ACADEMY_QUIZ_ANSWERS)) {
    assert.ok(Number.isInteger(answer) && answer >= 0 && answer < 4, lessonId + ' has an invalid answer index');
  }
});

test('Phase 6 and Phase 7 cover the intended advanced systems topics', () => {
  const rag = AI_ENGINEERING_CURRICULUM.find((phase) => phase.id === 'rag-systems');
  const agents = AI_ENGINEERING_CURRICULUM.find((phase) => phase.id === 'agentic-systems');
  assert.ok(rag && rag.modules.flatMap((module) => module.lessons).length >= 9);
  assert.ok(agents && agents.modules.flatMap((module) => module.lessons).length >= 10);
  const agentIds = new Set(agents.modules.flatMap((module) => module.lessons.map((lesson) => lesson.id)));
  for (const required of [
    'agentic-system-fundamentals', 'agent-loop-control', 'agent-tool-contracts',
    'agent-planning-decomposition', 'agent-workflows-state-machines', 'agent-memory-context',
    'multi-agent-coordination', 'agent-human-approval', 'agent-security-prompt-injection',
    'agent-evaluation-tracing', 'agent-production-architecture', 'agent-protocols-interoperability',
    'agentic-capstone',
  ]) {
    assert.ok(agentIds.has(required), 'missing agentic topic ' + required);
  }
});

test('Deep Learning, Transformers and NLP mastery phase covers theory, code and systems engineering', () => {
  const phase = AI_ENGINEERING_CURRICULUM.find((item) => item.id === 'deep-learning-transformers-nlp');
  assert.ok(phase);
  assert.equal(phase.modules.length, 6);
  const phaseLessons = phase.modules.flatMap((module) => module.lessons);
  assert.ok(phaseLessons.length >= 14);
  const required = [
    'dl-tensor-linear-algebra', 'dl-backprop-optimization', 'dl-mlp-residual-normalization',
    'dl-embeddings', 'nlp-subword-tokenizers', 'nlp-language-modeling-objectives',
    'transformer-qkv-attention', 'transformer-position-mha-blocks', 'llm-pretraining-loop',
    'llm-sft-lora-alignment', 'llm-flashattention-io', 'llm-kv-cache-paged-attention',
    'llm-continuous-batching', 'llm-production-serving',
  ];
  const ids = new Set(phaseLessons.map((lesson) => lesson.id));
  for (const id of required) assert.ok(ids.has(id), 'missing deep learning topic ' + id);
  for (const lesson of phaseLessons) {
    assert.ok(lesson.explanation.length > 100, lesson.id + ' needs deep explanation');
    assert.ok(lesson.steps.length >= 3, lesson.id + ' needs implementation stages');
    assert.ok(lesson.code.length > 30, lesson.id + ' needs a code example');
    assert.ok(lesson.project.length > 40, lesson.id + ' needs an engineering project');
  }
});


test('Advanced AI production phase covers the full production LLM lifecycle', () => {
  const phase = AI_ENGINEERING_CURRICULUM.find((item) => item.id === 'advanced-ai-production');
  assert.ok(phase);
  assert.equal(phase.modules.length, 6);
  const phaseLessons = phase.modules.flatMap((module) => module.lessons);
  assert.equal(phaseLessons.length, 12);
  const required = [
    'prod-sft-dataset', 'prod-lora-preference', 'prod-rag-hybrid-search', 'prod-rag-rerank-documents',
    'prod-tool-calling-schemas', 'prod-mcp-state-context', 'prod-quantization',
    'prod-kv-speculative-distributed', 'prod-async-rate-limits', 'prod-backend-resilience',
    'prod-evaluation-rag', 'prod-observability-security',
  ];
  const ids = new Set(phaseLessons.map((lesson) => lesson.id));
  for (const id of required) assert.ok(ids.has(id), 'missing production AI topic ' + id);
  for (const lesson of phaseLessons) {
    assert.ok(lesson.explanation.length > 100, lesson.id + ' needs deep explanation');
    assert.ok(lesson.steps.length === 4, lesson.id + ' needs four engineering stages');
    assert.ok(lesson.code.length > 30, lesson.id + ' needs code');
    assert.ok(lesson.project.length > 50, lesson.id + ' needs a practical project');
  }
});

test('Systems practicum covers measurable engineering competencies and six artifacts', () => {
  const phase = AI_ENGINEERING_CURRICULUM.find((item) => item.id === 'ai-engineer-systems-practicum');
  assert.ok(phase, 'systems practicum phase must be registered');
  assert.equal(phase.modules.length, 6);
  assert.equal(phase.modules.reduce((sum, module) => sum + module.lessons.length, 0), 12);
  const ids = phase.modules.flatMap((module) => module.lessons.map((lesson) => lesson.id));
  for (const id of [
    'sys-attention-equation', 'sys-multihead-attention', 'sys-transformer-block',
    'sys-autograd-gradient-debugging', 'sys-training-pipeline', 'sys-finetune-evaluation',
    'sys-gpu-memory-accounting', 'sys-profile-gpu-bottlenecks', 'sys-prefill-decode-kv',
    'sys-serving-benchmark', 'sys-capacity-design', 'sys-oral-defense',
  ]) assert.ok(ids.includes(id), 'missing systems competency: ' + id);
  const all = phase.modules.flatMap((module) => module.lessons);
  for (const lesson of all) {
    assert.equal(lesson.steps.length, 4, lesson.id + ' must have four implementation gates');
    assert.ok(lesson.explanation.length > 250, lesson.id + ' needs engineering depth');
    assert.ok(lesson.project.length > 80, lesson.id + ' needs a reviewable artifact');
    assert.equal(lesson.question.options.length, 4);
  }
});

test('Systems practicum gallery exposes six distinct portfolio artifacts', () => {
  const gallery = readFileSync(new URL('../../src/features/ai-academy/components/AIAcademySystemsPracticumGallery.tsx', import.meta.url), 'utf8');
  assert.equal((gallery.match(/id:'0[1-6]'/g) || []).length, 6);
  assert.match(gallery, /Attention derivation/);
  assert.match(gallery, /GPU memory forensic report/);
  assert.match(gallery, /Architecture defense dossier/);
});


test('Offline railway tracking phase covers end-to-end systems engineering', () => {
  const phase = AI_ENGINEERING_CURRICULUM.find((item) => item.id === 'offline-railway-tracking');
  assert.ok(phase);
  assert.equal(phase.modules.length, 6);
  const phaseLessons = phase.modules.flatMap((module) => module.lessons);
  assert.equal(phaseLessons.length, 12);
  for (const lesson of phaseLessons) {
    assert.ok(lesson.explanation.length > 100, lesson.id + ' needs engineering depth');
    assert.ok(lesson.code.length > 30, lesson.id + ' needs a code example');
    assert.ok(lesson.steps.length >= 3, lesson.id + ' needs implementation steps');
    assert.ok(lesson.project.length > 50, lesson.id + ' needs a practical project');
  }
});

test('Offline railway gallery exposes six engineering deliverables', () => {
  const gallery = readFileSync(new URL('../../src/features/ai-academy/components/AIAcademyOfflineRailwayGallery.tsx', import.meta.url), 'utf8');
  assert.equal((gallery.match(/'0[1-6]'/g) || []).length, 6);
  assert.match(gallery, /Probabilistic offline locator/);
  assert.match(gallery, /Production operations dossier/);
});


test('AI hardware and accelerator architecture phase provides complete engineering lessons', () => {
  const phase = AI_ENGINEERING_CURRICULUM.find((item) => item.id === 'ai-accelerator-architecture');
  assert.ok(phase, 'processor architecture phase must be registered');
  assert.equal(phase.modules.length, 4);
  const all = phase.modules.flatMap((module) => module.lessons);
  assert.equal(all.length, 7);
  for (const lesson of all) {
    assert.ok(lesson.explanation.length > 250, lesson.id + ' needs engineering depth');
    assert.equal(lesson.steps.length, 4, lesson.id + ' must have four implementation gates');
    assert.ok(lesson.project.length > 80, lesson.id + ' needs a reviewable project');
    assert.equal(lesson.question.options.length, 4);
  }
  const ids = new Set(all.map((lesson) => lesson.id));
  for (const id of ['hw-processor-taxonomy','hw-cpu-gpu-memory','hw-tpu-systolic','hw-npu-edge-quantization','hw-lpu-low-latency','hw-dpu-smartnic','hw-architecture-selection']) {
    assert.ok(ids.has(id), 'missing processor engineering lesson ' + id);
  }
});


test('AI accelerator phase exposes a complete system architecture, DFD and component contracts', () => {
  const phase = AI_ENGINEERING_CURRICULUM.find((item) => item.id === 'ai-accelerator-architecture');
  assert.ok(phase?.architecture, 'phase must expose architecture blueprint');
  assert.match(phase.architecture.systemDiagram, /API Gateway/);
  assert.match(phase.architecture.systemDiagram, /GPU or TPU-class accelerator/);
  assert.match(phase.architecture.systemDiagram, /DPU \/ SmartNIC/);
  assert.match(phase.architecture.dfd, /External entities/);
  assert.match(phase.architecture.dfd, /D1 Request and policy store/);
  assert.equal(phase.architecture.components.length, 8);
  assert.equal(phase.architecture.flowSteps.length, 7);
  for (const component of phase.architecture.components) {
    assert.ok(component.responsibility.length > 50, component.id + ' needs a detailed responsibility');
    assert.ok(component.inputs.length > 0 && component.outputs.length > 0, component.id + ' needs I/O contracts');
    assert.ok(component.interactions.length > 0 && component.failureModes.length > 0, component.id + ' needs integrations and failure modes');
  }
  for (const step of phase.architecture.flowSteps) {
    assert.ok(step.detail.length > 50 && step.dataFlow.length > 20, step.title + ' needs data-flow detail');
    assert.ok(step.controlFlow.length > 20 && step.validation.length > 20, step.title + ' needs control and validation detail');
  }
});
