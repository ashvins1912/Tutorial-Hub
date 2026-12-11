import { useCallback, useState } from 'react';
import { CheckSquare, Cpu, Layers, Shield } from 'lucide-react';
import { WEIGHTS_OPS_QUIZ } from '../../data/aiWeightsAndOpsData';
import { useAccountState } from '../../hooks/useAccountState';
import { withStudioBoundary } from '../hoc';
import { ConceptQuizPanel, SegmentedTabBar } from '../ui';
import { AiWeightsFoundationsLab } from './AiWeightsFoundationsLab';
import { AiEmbeddingsAlignmentLab } from './AiEmbeddingsAlignmentLab';
import { AiLangOpsAclLab } from './AiLangOpsAclLab';
import { InlineDesiMentalModelBanner } from '../shared/InlineDesiMentalModelBanner';

type WeightsOpsSubTab = 'weights-logic' | 'embeddings-alignment' | 'langops-acl' | 'quiz';

const BoundedAiWeightsFoundationsLab = withStudioBoundary(AiWeightsFoundationsLab, {
  studioName: 'AI/ML/DL/NLP/LLM Weights & Knowledge Lab',
});
const BoundedAiEmbeddingsAlignmentLab = withStudioBoundary(AiEmbeddingsAlignmentLab, {
  studioName: 'Embeddings, Attention, Alignment & Reasoning Lab',
});
const BoundedAiLangOpsAclLab = withStudioBoundary(AiLangOpsAclLab, {
  studioName: 'LangChain, LangSmith, LangFuse & ACL Lab',
});

export function AiWeightsAndOpsHub() {
  const [subTab, setSubTab] = useState<WeightsOpsSubTab>('weights-logic');
  const [quizAnswers, setQuizAnswers] = useAccountState<Record<string, string>>(
    'ai-weights-ops-quiz',
    {},
    'patternforge_ai_weights_ops_quiz_v1'
  );

  const safeAnswers =
    quizAnswers && typeof quizAnswers === 'object' ? quizAnswers : {};
  const correctCount = WEIGHTS_OPS_QUIZ.filter(
    (q) => safeAnswers[q.id] === q.correctOptionId
  ).length;

  const handleSelectAnswer = useCallback(
    (questionId: string, optionId: string) => {
      setQuizAnswers((prev) => ({ ...(prev ?? {}), [questionId]: optionId }));
    },
    [setQuizAnswers]
  );

  const activeTabMeta: Record<WeightsOpsSubTab, { label: string; hint: string }> = {
    'weights-logic': {
      label: 'AI Weights, Gradient Descent & Knowledge Circuits',
      hint: 'llm weights neural network backpropagation gradient descent parameters',
    },
    'embeddings-alignment': {
      label: 'Embeddings, Self-Attention, RLHF Alignment & Reasoning',
      hint: 'embeddings vector transformer self attention alignment reasoning',
    },
    'langops-acl': {
      label: 'LangChain, LangSmith, LangFuse & Enterprise RAG ACL',
      hint: 'rag langchain observability tracing acl guardrails production ai',
    },
    quiz: {
      label: 'Neural Internals & Production AI Ops Mastery Quiz',
      hint: 'llm transformer attention rag weights observability',
    },
  };

  return (
    <div className="space-y-6">
      <InlineDesiMentalModelBanner
        domain="ai-llm"
        subjectLabel={activeTabMeta[subTab].label}
        contextHint={activeTabMeta[subTab].hint}
        variant="compact"
      />
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Deep Neural Internals &amp; Production AI Ops · Interactive Simulators
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Weights, Embeddings, Attention, Alignment &amp; LangOps / ACL Lab
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Trace what weights mean from symbolic AI to frontier LLMs, transform inputs live with gradient steps, inspect FFN knowledge circuits, self-attention, alignment deltas, multi-layer reasoning, and test LangChain, LangSmith, LangFuse, and enterprise RAG ACLs.
            </p>
          </div>

          <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
            Knowledge Check: <strong className="text-sky-700 dark:text-sky-400">{correctCount}/{WEIGHTS_OPS_QUIZ.length}</strong>
          </div>
        </div>

        <SegmentedTabBar
          ariaLabel="Weights, Attention, Alignment and LangOps labs"
          activeTab={subTab}
          onChange={setSubTab}
          wrap
          tabs={[
            {
              id: 'weights-logic',
              label: '1. Weights, Inputs & Knowledge Storage',
              shortLabel: 'Weights & Logic',
              icon: Cpu,
            },
            {
              id: 'embeddings-alignment',
              label: '2. Embeddings, Attention, Alignment & Reasoning',
              shortLabel: 'Attn & Align',
              icon: Layers,
            },
            {
              id: 'langops-acl',
              label: '3. LangChain · LangSmith · LangFuse · ACL',
              shortLabel: 'LangOps & ACL',
              icon: Shield,
            },
            {
              id: 'quiz',
              label: 'Mastery Quiz',
              shortLabel: 'Quiz',
              icon: CheckSquare,
              count: WEIGHTS_OPS_QUIZ.length,
            },
          ]}
        />
      </div>

      {subTab === 'weights-logic' && <BoundedAiWeightsFoundationsLab />}
      {subTab === 'embeddings-alignment' && <BoundedAiEmbeddingsAlignmentLab />}
      {subTab === 'langops-acl' && <BoundedAiLangOpsAclLab />}
      {subTab === 'quiz' && (
        <ConceptQuizPanel
          heading="Weights, Attention, Alignment & LangOps / ACL Knowledge Check"
          questions={WEIGHTS_OPS_QUIZ}
          answers={safeAnswers}
          onSelectAnswer={handleSelectAnswer}
        />
      )}
    </div>
  );
}
