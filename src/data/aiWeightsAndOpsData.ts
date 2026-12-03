import type { ConceptQuizQuestion } from '../components/ui';

export interface WeightDomainCard {
  id: 'ai' | 'ml' | 'dl' | 'nlp' | 'llm';
  acronym: string;
  name: string;
  whatWeightsAre: string;
  scale: string;
  mathForm: string;
  concreteExample: string;
  howLearned: string;
}

export interface KnowledgeCircuitCase {
  id: string;
  prompt: string;
  subject: string;
  relation: string;
  activatedNeuron: string;
  ffnKeyPattern: string;
  ffnValueBoost: { token: string; logitDelta: number }[];
  explanation: string;
}

export interface ResidualLayerStep {
  layer: string;
  phase: string;
  transformation: string;
  topPrediction: string;
  confidencePct: number;
  activeComponents: string;
}

export interface LangStackTool {
  id: 'langchain' | 'langsmith' | 'langfuse' | 'acl';
  name: string;
  role: string;
  hosting: string;
  corePrimitives: string[];
  strengths: string;
  whenToUse: string;
  codeSnippet: string;
}

export interface AclDocumentChunk {
  id: string;
  title: string;
  snippet: string;
  similarity: number;
  allowedRoles: ('engineer' | 'finance' | 'hr' | 'exec')[];
  classification: 'Public' | 'Internal' | 'Confidential' | 'Restricted';
}

export const WEIGHT_DOMAIN_SPECTRUM: WeightDomainCard[] = [
  {
    id: 'ai',
    acronym: 'AI',
    name: 'Symbolic & Heuristic AI',
    whatWeightsAre: 'Hand-tuned importance scores in search heuristics, utility functions, or rule priorities.',
    scale: '5 to 500 hand-authored scalars',
    mathForm: 'f(n) = g(n) + w * h(n)',
    concreteExample: 'Chess engine scoring material: Queen = +9.0, Rook = +5.0, King safety = +1.8.',
    howLearned: 'Engineered by domain experts or tuned via automated grid/evolutionary search.',
  },
  {
    id: 'ml',
    acronym: 'ML',
    name: 'Classical Machine Learning',
    whatWeightsAre: 'Feature coefficients measuring how strongly each tabular column pushes a prediction up or down.',
    scale: '10 to 100K parameters',
    mathForm: 'y_hat = w1*x1 + w2*x2 + ... + wn*xn + b',
    concreteExample: 'House price model: +$210 per sq.ft, -$18,000 per mile from transit, +$12,500 per bedroom.',
    howLearned: 'Closed-form normal equations or convex gradient descent minimizing MSE / Log-Loss.',
  },
  {
    id: 'dl',
    acronym: 'DL',
    name: 'Deep Learning (Neural Networks)',
    whatWeightsAre: 'Layered connection strengths (dense matrices & conv kernels) composing raw pixels/signals into abstract features.',
    scale: '1M to 500M parameters',
    mathForm: 'h^(l) = sigma(W^(l) * h^(l-1) + b^(l))',
    concreteExample: 'Layer 1 filters detect edges -> Layer 3 detects wheels/windows -> Layer 8 classifies "ambulance".',
    howLearned: 'Backpropagation (chain rule) + Adam/SGD over millions of labeled or self-supervised batches.',
  },
  {
    id: 'nlp',
    acronym: 'NLP',
    name: 'Natural Language Processing',
    whatWeightsAre: 'Token importance weights (TF-IDF), dense word vector coordinates (Word2Vec), and sequence gating weights.',
    scale: '10M to 340M parameters (e.g., BERT)',
    mathForm: 'e_word = W_embed[token_id]',
    concreteExample: 'Word embedding matrix places "bank" near both "river" and "loan" until context layers disambiguate it.',
    howLearned: 'Masked Language Modeling (MLM), skip-gram negative sampling, or supervised tagging.',
  },
  {
    id: 'llm',
    acronym: 'LLM',
    name: 'Large Language Models (Transformers)',
    whatWeightsAre: 'Frozen billion-scale projection matrices (W_E, W_Q, W_K, W_V, W_O, W_FFN) encoding syntax, world facts, reasoning circuits, and alignment behavior.',
    scale: '1B to 1T+ parameters (FP16 / FP8 / INT4)',
    mathForm: 'Attn(Q,K,V) = softmax(Q*K^T / sqrt(d_k)) * V',
    concreteExample: 'Attention heads route pronouns to entities while FFN weights recall "Capital of Japan -> Tokyo".',
    howLearned: 'Next-token self-supervised pre-training on trillions of tokens, refined via SFT + RLHF/DPO.',
  },
];

export const KNOWLEDGE_CIRCUIT_CASES: KnowledgeCircuitCase[] = [
  {
    id: 'eiffel',
    prompt: 'The Eiffel Tower is located in the city of',
    subject: 'Eiffel Tower',
    relation: 'located_in',
    activatedNeuron: 'Layer 17 · FFN Neuron #4812 (European Landmarks -> Capital)',
    ffnKeyPattern: 'Matches residual subspace: [landmark=Eiffel_Tower] + [query=location]',
    ffnValueBoost: [
      { token: 'Paris', logitDelta: +8.4 },
      { token: 'France', logitDelta: +4.1 },
      { token: 'Lyon', logitDelta: +1.2 },
      { token: 'London', logitDelta: -2.3 },
    ],
    explanation:
      'Early attention heads aggregate "Eiffel" + "Tower" into a single subject vector. Mid-layer FFN input weights (W_in) match that key and fire the neuron, whose output row (W_out) adds a vector pointing toward "Paris" into the residual stream.',
  },
  {
    id: 'logic-negation',
    prompt: 'If all A are B, and X is not B, then X is',
    subject: 'Modus Tollens',
    relation: 'logical_implication',
    activatedNeuron: 'Layer 24 · Induction + Negation Circuit Head L24H7',
    ffnKeyPattern: 'Matches symbolic binding: [A -> B] AND [not B(X)]',
    ffnValueBoost: [
      { token: 'not', logitDelta: +7.9 },
      { token: 'never', logitDelta: +3.2 },
      { token: 'definitely', logitDelta: +1.6 },
      { token: 'always', logitDelta: -4.8 },
    ],
    explanation:
      'Logic is not stored as an if-else table; instead, attention heads copy variable slots (A, B, X) while MLP weights implement soft boolean/negation gates across overlapping vector subspaces.',
  },
  {
    id: 'code-syntax',
    prompt: 'def binary_search(arr, target):\n    lo, hi = 0,',
    subject: 'Python Binary Search',
    relation: 'boundary_init',
    activatedNeuron: 'Layer 14 · Code Bounds Circuit (Array Index Upper Bound)',
    ffnKeyPattern: 'Matches AST context: [lang=Python] + [fn=binary_search] + [pair=lo,hi]',
    ffnValueBoost: [
      { token: 'len(arr) - 1', logitDelta: +9.1 },
      { token: 'len(arr)', logitDelta: +4.8 },
      { token: 'n - 1', logitDelta: +2.1 },
      { token: '0', logitDelta: -5.0 },
    ],
    explanation:
      'Pre-training over billions of code lines organizes programming idioms into reusable attention induction heads plus FFN templates that complete invariant bounds accurately.',
  },
];

export const RESIDUAL_LAYER_STEPS: ResidualLayerStep[] = [
  {
    layer: 'Layer 0 (Embed)',
    phase: 'Token + Position Lookup',
    transformation: 'Maps each discrete token ID to a dense vector in R^d and injects RoPE positional rotations.',
    topPrediction: 'the',
    confidencePct: 14,
    activeComponents: 'Token Embedding Matrix W_E + Rotary Positional Encoding',
  },
  {
    layer: 'Layers 1 - 8',
    phase: 'Local Syntax & Phrase Merging',
    transformation: 'Detects n-grams, grammar boundaries, brackets, and merges multi-token entities ("San" + "Francisco").',
    topPrediction: 'is',
    confidencePct: 26,
    activeComponents: 'Local Attention Heads + Low-Level FFN Feature Detectors',
  },
  {
    layer: 'Layers 9 - 20',
    phase: 'Factual Recall & Entity Routing',
    transformation: 'Subject-relation FFN key-value memories fire; attention moves facts from earlier context tokens to the final position.',
    topPrediction: 'Paris',
    confidencePct: 68,
    activeComponents: 'Mid-Layer FFN Key-Value Banks + Copy/Induction Heads',
  },
  {
    layer: 'Layers 21 - 28',
    phase: 'Multi-Step Reasoning & Consistency',
    transformation: 'Composes intermediate results (e.g., multi-hop lookup, arithmetic carries, constraint verification, safety checks).',
    topPrediction: 'Paris',
    confidencePct: 89,
    activeComponents: 'Cross-Layer Reasoning Circuits + Alignment Refusal/Formatting Directions',
  },
  {
    layer: 'Layers 29 - 32 (Head)',
    phase: 'Output Formatting & Unembedding',
    transformation: 'RMSNorm stabilizes vector scale; Unembedding matrix W_U projects residual stream onto vocabulary logits + Softmax.',
    topPrediction: 'Paris',
    confidencePct: 96,
    activeComponents: 'Final RMSNorm + W_U (d_model -> V) + Softmax Sampler',
  },
];

export const LANG_STACK_TOOLS: LangStackTool[] = [
  {
    id: 'langchain',
    name: 'LangChain & LangGraph',
    role: 'Application & Agent Orchestration Framework',
    hosting: 'Open-source library (Python / TypeScript)',
    corePrimitives: ['LCEL Runnables (prompt | llm | parser)', 'Retrievers & VectorStore wrappers', 'Tool Calling & Structured Outputs', 'LangGraph cyclic state machines & checkpointing'],
    strengths: 'Standardizes model swapping, RAG pipelines, and stateful multi-step agent loops with human-in-the-loop checkpoints.',
    whenToUse: 'Use when composing multi-step LLM workflows, tool-using agents, or swappable model/retriever pipelines.',
    codeSnippet: `from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

chain = prompt | llm.bind_tools(tools) | StrOutputParser()
# Every runnable emits trace spans automatically when tracing is enabled
result = chain.invoke({"question": user_query}, config={"metadata": {"tenant_id": user.tenant}})`,
  },
  {
    id: 'langsmith',
    name: 'LangSmith',
    role: 'Managed LLM Tracing, Prompt Hub & Evaluation Platform',
    hosting: 'SaaS Cloud / Hybrid Self-Hosted Enterprise',
    corePrimitives: ['Nested Run Trees (Chain -> Retriever -> LLM -> Tool)', 'Golden Datasets & Offline Regression Suites', 'Online LLM-as-a-Judge Evaluators', 'Annotation Queues & Prompt Playground'],
    strengths: 'Zero-boilerplate integration with LangChain/LangGraph; instant diffing of prompt/model experiments across benchmark datasets.',
    whenToUse: 'Use when your team wants turnkey trace debugging, prompt versioning, and CI evaluation gates tightly paired with LangChain.',
    codeSnippet: `# Set LANGSMITH_TRACING=true and LANGSMITH_API_KEY in server env
from langsmith import traceable, Client

@traceable(name="rag_acl_answer", run_type="chain")
def answer_with_acl(query: str, user_roles: list[str]):
    docs = retriever.invoke(query, filter={"allowed_roles": {"$in": user_roles}})
    return chain.invoke({"docs": docs, "query": query})`,
  },
  {
    id: 'langfuse',
    name: 'LangFuse',
    role: 'Open-Source LLM Engineering, Observability & Analytics',
    hosting: 'MIT Open-Source (Self-Host via Docker/K8s) or Cloud',
    corePrimitives: ['OpenTelemetry-native Traces, Spans & Generations', 'Prompt Management with labels (prod / staging)', 'Token, Latency & USD Cost Attribution per Tenant', 'Custom Scores, Datasets & Eval Pipelines'],
    strengths: 'Framework-agnostic (works with raw OpenAI/Gemini SDKs, LlamaIndex, Vercel AI SDK, LangChain) and fully self-hostable for strict data residency.',
    whenToUse: 'Use when you need vendor-neutral, self-hosted observability, cost accounting, and prompt governance without SaaS lock-in.',
    codeSnippet: `from langfuse.callback import CallbackHandler

langfuse_handler = CallbackHandler()
response = chain.invoke(
    {"question": user_query},
    config={"callbacks": [langfuse_handler], "run_name": "support-rag-v4"}
)`,
  },
  {
    id: 'acl',
    name: 'ACL (Access Control Lists for AI & RAG)',
    role: 'Zero-Trust Document & Tool Authorization Layer',
    hosting: 'Enforced in Auth Middleware + Vector DB Metadata Filter + Tool Gateway',
    corePrimitives: ['Pre-Retrieval Vector Metadata Filtering (Security Trimming)', 'Document / Chunk ACL Sync (RBAC, ABAC, ReBAC / Zanzibar)', 'Tool-Call Least-Privilege Scopes', 'Audit Logging of Allowed/Denied Chunks in LangSmith/LangFuse'],
    strengths: 'Prevents Cross-Tenant & Privilege Escalation leaks where an LLM retrieves a confidential salary/HR chunk and summarizes it to an unauthorized user.',
    whenToUse: 'Mandatory in EVERY enterprise RAG or agent system indexing private docs (Confluence, Drive, Slack, Jira, SQL).',
    codeSnippet: `# NEVER rely on system prompts ("don't reveal HR docs") for security!
# ALWAYS enforce ACL inside the vector search filter BEFORE top-K retrieval:
acl_filter = {
    "tenant_id": verified_jwt.tenant_id,
    "allowed_roles": {"$in": verified_jwt.roles}
}
safe_chunks = vector_db.similarity_search(query, k=5, filter=acl_filter)`,
  },
];

export const ACL_DOC_CORPUS: AclDocumentChunk[] = [
  {
    id: 'doc-1',
    title: 'Engineering Architecture: API Gateway Runbook',
    snippet: 'Rate limiter uses Redis token buckets at 500 req/min per API key with circuit breaker fallback.',
    similarity: 0.91,
    allowedRoles: ['engineer', 'exec'],
    classification: 'Internal',
  },
  {
    id: 'doc-2',
    title: 'Q4 Executive M&A Acquisition Target Memo',
    snippet: 'Board-approved valuation range for Project Orion is $145M-$160M pending Q1 due diligence.',
    similarity: 0.94,
    allowedRoles: ['exec'],
    classification: 'Restricted',
  },
  {
    id: 'doc-3',
    title: 'FY26 Compensation Bands & Bonus Pool Sheet',
    snippet: 'Senior Staff bonus multiplier set to 22%; executive equity refresh pool reserved at 1.4%.',
    similarity: 0.89,
    allowedRoles: ['hr', 'finance', 'exec'],
    classification: 'Confidential',
  },
  {
    id: 'doc-4',
    title: 'Customer Support SLA & Escalation Guide',
    snippet: 'P1 incidents require acknowledgment within 15 minutes and status updates every 30 minutes.',
    similarity: 0.86,
    allowedRoles: ['engineer', 'finance', 'hr', 'exec'],
    classification: 'Public',
  },
  {
    id: 'doc-5',
    title: 'Q4 Revenue Recognition & Cloud Cost Ledger',
    snippet: 'Gross margin improved to 78.4% after migrating batch embeddings to quantized FP8 GPUs.',
    similarity: 0.88,
    allowedRoles: ['finance', 'exec'],
    classification: 'Confidential',
  },
];

export const WEIGHTS_OPS_QUIZ: ConceptQuizQuestion[] = [
  {
    id: 'wq-1',
    prompt: 'Why is a non-linear activation function (like ReLU or GELU) required between neural network weight matrices?',
    options: [
      { id: 'a', label: 'Without non-linearity, stacking W2 * (W1 * x) collapses into a single linear matrix W_combined * x and cannot model curved logic.' },
      { id: 'b', label: 'Non-linear activations reduce the number of parameters by 50%.' },
      { id: 'c', label: 'GPUs cannot perform linear matrix multiplication without GELU.' },
      { id: 'd', label: 'It prevents embeddings from having negative values.' },
    ],
    correctOptionId: 'a',
    explanation: 'Matrix multiplication is associative: W2(W1 x) = (W2 W1)x. Only non-linear activations allow multi-layer networks to fold space and represent XOR, conditional logic, and deep hierarchies.',
  },
  {
    id: 'wq-2',
    prompt: 'In Transformer self-attention, why do we divide Q * K^T by sqrt(d_k) before applying softmax?',
    options: [
      { id: 'a', label: 'To convert cosine similarity into Euclidean distance' },
      { id: 'b', label: 'To keep dot-product variance near 1 so softmax does not saturate into near-zero gradients' },
      { id: 'c', label: 'To eliminate the need for positional encodings' },
      { id: 'd', label: 'To compress KV-cache memory by sqrt(d_k)' },
    ],
    correctOptionId: 'b',
    explanation: 'As dimension d_k grows, dot products grow in variance proportional to d_k, pushing softmax into extreme 0/1 saturation regions where gradients vanish.',
  },
  {
    id: 'wq-3',
    prompt: 'How do alignment weights (from SFT, RLHF, or DPO) differ from base pre-training weights?',
    options: [
      { id: 'a', label: 'They delete all pre-trained factual knowledge and replace it with a rules table' },
      { id: 'b', label: 'They make small, targeted shifts in parameter space (often representable as low-rank LoRA deltas) that steer style, instruction-following, and safety refusals' },
      { id: 'c', label: 'They only run on the tokenizer vocabulary before Layer 0' },
      { id: 'd', label: 'They disable self-attention on user prompts' },
    ],
    correctOptionId: 'b',
    explanation: 'Pre-training builds world knowledge and capabilities; alignment applies relatively small weight adjustments (or LoRA delta-W updates) that steer which behaviors and safe refusals get highest probability.',
  },
  {
    id: 'wq-4',
    prompt: 'Where MUST Access Control Lists (ACLs) be enforced in an enterprise RAG pipeline to guarantee zero unauthorized data leakage?',
    options: [
      { id: 'a', label: 'Only in the system prompt ("Do not mention documents the user cannot view")' },
      { id: 'b', label: 'Pre-retrieval inside the vector/hybrid search metadata filter using verified server-side JWT roles/groups' },
      { id: 'c', label: 'In the frontend React component after the LLM finishes streaming' },
      { id: 'd', label: 'Only during nightly model fine-tuning' },
    ],
    correctOptionId: 'b',
    explanation: 'Prompt instructions can be bypassed via prompt injection, and post-retrieval filtering can starve top-K results. Pre-retrieval metadata filtering ensures unauthorized chunks never enter the LLM context window.',
  },
  {
    id: 'wq-5',
    prompt: 'What is the primary architectural difference between LangChain, LangSmith, and LangFuse?',
    options: [
      { id: 'a', label: 'All three are vector databases with different distance metrics' },
      { id: 'b', label: 'LangChain orchestrates chains/agents; LangSmith is a managed tracing/eval platform; LangFuse is an open-source self-hostable observability & prompt-analytics platform' },
      { id: 'c', label: 'LangFuse replaces the LLM weights while LangChain trains them' },
      { id: 'd', label: 'LangSmith only works with local SQLite databases' },
    ],
    correctOptionId: 'b',
    explanation: 'LangChain/LangGraph builds and executes the orchestration workflow, while LangSmith (managed) and LangFuse (open-source/self-hostable) observe traces, costs, prompts, and evaluation scores.',
  },
];
