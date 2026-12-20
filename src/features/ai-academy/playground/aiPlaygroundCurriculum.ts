// Complete 5-Phase AI Engineering Roadmap + Model Weights vs Term Weights Curriculum
// Structured around the 30% Theory / 70% Pure Python Building routine.

export type PlaygroundPhaseId =
  | 'phase-1-tensors'
  | 'phase-2-transformers'
  | 'phase-3-knowledge'
  | 'phase-4-optimization'
  | 'phase-5-agents-mcp'
  | 'weights-deep-dive'
  | 'hybrid-rag-rrf';

export interface PlaygroundBuildStep {
  id: string;
  label: string;
  detail: string;
}

export interface PlaygroundQuiz {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PlaygroundTheoryCard {
  heading: string;
  formula?: string;
  body: string;
  invariant: string;
}

export interface PlaygroundModule {
  id: PlaygroundPhaseId;
  shortLabel: string;
  weeks: string;
  title: string;
  subtitle: string;
  milestone: string;
  coreConcepts: string[];
  theoryOverview: string;
  mentalModel: string;
  theoryCards: PlaygroundTheoryCard[];
  failureModes: string[];
  pythonFileLabel: string;
  pythonCode: string;
  buildSteps: PlaygroundBuildStep[];
  quiz: PlaygroundQuiz;
  linkedLessonId: string;
  linkedGameDomain: 'AI Engineering' | 'System Design';
}

export const PLAYGROUND_MODULES: PlaygroundModule[] = [
  {
    id: 'phase-1-tensors',
    shortLabel: '1. Tensors & PyTorch',
    weeks: 'Weeks 1–2',
    title: 'Tensors, Math & PyTorch',
    subtitle: 'Matrix multiplication, dot products, cosine similarity, gradient descent, and autograd from scratch.',
    milestone: 'Train a classification model on a tabular or text dataset without high-level wrappers.',
    coreConcepts: ['Tensors & Shapes', 'MatMul & Dot Products', 'Cosine Similarity', 'Gradient Descent', 'PyTorch Autograd', 'Feedforward MLP'],
    theoryOverview:
      'Every modern neural network reduces to chains of typed tensor transformations plus scalar loss minimization. Before touching transformers or agent frameworks, master tensor shapes, why inner dimensions contract in matrix multiplication, and how reverse-mode autograd computes parameter gradients with the chain rule.',
    mentalModel:
      'Imagine a blindfolded hiker on a parabolic bowl: the derivative gives the exact slope beneath your boots, and learning rate controls stride length. Too tiny takes hours; too wide flings you up the opposite cliff.',
    theoryCards: [
      {
        heading: 'Matrix Multiplication Contract',
        formula: 'Y = X @ W + b   |   [B, D_in] @ [D_in, D_out] → [B, D_out]',
        body: 'Batch size B flows untouched across rows while feature width D_in contracts into D_out learned projections. Always assert shapes after each layer.',
        invariant: 'Inner dimensions must match exactly; bias [D_out] broadcasts across B rows.',
      },
      {
        heading: 'Dot Product vs Cosine Similarity',
        formula: 'cos(θ) = (a · b) / (‖a‖ · ‖b‖)',
        body: 'Dot product grows with vector magnitude; cosine divides out lengths so only semantic direction counts when ranking document embeddings.',
        invariant: 'Returns 1.0 for identical direction, 0.0 for orthogonal, -1.0 for opposite.',
      },
      {
        heading: 'Gradient Descent Stability',
        formula: 'w ← w − η · ∂L/∂w   (for L = (w − t)², η < 1.0)',
        body: 'Reverse-mode autograd accumulates ∂L/∂w into w.grad. In PyTorch, gradients add across backward calls, so zero_grad() prevents stale momentum bugs.',
        invariant: 'Call optimizer.zero_grad() before loss.backward() on every training step.',
      },
    ],
    failureModes: [
      'Forgetting optimizer.zero_grad() causes silent gradient accumulation across batches.',
      'Mixing element-wise multiplication (*) with matrix multiplication (@) corrupts activations.',
      'Unscaled features create elongated loss valleys that force tiny learning rates.',
      'Implicit CPU-to-GPU transfers inside the training loop throttle throughput.',
    ],
    pythonFileLabel: 'phase1_mlp_from_scratch.py',
    pythonCode: `import torch
import torch.nn.functional as F

# 1. Deterministic dataset: 2D spiral/cluster binary classification
torch.manual_seed(42)
N = 400
x0 = torch.randn(N // 2, 2) * 0.6 + torch.tensor([-1.5, -1.0])
x1 = torch.randn(N // 2, 2) * 0.6 + torch.tensor([+1.5, +1.0])
X = torch.cat([x0, x1], dim=0)
y = torch.cat([torch.zeros(N // 2), torch.ones(N // 2)]).unsqueeze(1)

# 2. Pure tensor weights (no nn.Linear wrapper — see every matrix!)
W1 = (torch.randn(2, 16) * 0.5).requires_grad_(True)
b1 = torch.zeros(16, requires_grad=True)
W2 = (torch.randn(16, 1) * 0.5).requires_grad_(True)
b2 = torch.zeros(1, requires_grad=True)

lr = 0.08
for epoch in range(200):
    # Forward pass with explicit shape invariants
    h = torch.relu(X @ W1 + b1)       # [N, 16]
    logits = h @ W2 + b2              # [N, 1]
    loss = F.binary_cross_entropy_with_logits(logits, y)

    # Reverse-mode autograd
    loss.backward()

    # Manual SGD update (no optimizer wrapper needed)
    with torch.no_grad():
        for p in (W1, b1, W2, b2):
            p -= lr * p.grad
            p.grad.zero_()            # CRITICAL: clear accumulated grad

    if epoch % 40 == 0 or epoch == 199:
        acc = ((torch.sigmoid(logits) >= 0.5).float() == y).float().mean()
        print(f"epoch {epoch:3d} | loss {loss.item():.4f} | acc {acc.item():.3f}")`,
    buildSteps: [
      { id: 'p1-b1', label: 'Verify tensor shapes by hand', detail: 'Print X.shape, W1.shape, h.shape, and logits.shape before adding loss.' },
      { id: 'p1-b2', label: 'Compare manual grad vs autograd', detail: 'Compute finite-difference slope (L(w+eps)-L(w-eps))/(2*eps) and match w.grad.' },
      { id: 'p1-b3', label: 'Test learning-rate regimes', detail: 'Run lr=0.01, 0.08, 0.85, and 1.1 to observe slow crawl, convergence, oscillation, and NaN divergence.' },
      { id: 'p1-b4', label: 'Hold out a validation split', detail: 'Split 80/20 train/val and log both losses to confirm no memorization.' },
    ],
    quiz: {
      prompt: 'Why must you call p.grad.zero_() (or optimizer.zero_grad()) on each training iteration in PyTorch?',
      options: [
        'To reset learned model weights back to random noise',
        'Because PyTorch accumulates gradients into .grad by default on every backward() call',
        'To move tensors from GPU memory back to CPU RAM',
        'To convert logits into calibrated probabilities',
      ],
      correctIndex: 1,
      explanation: 'PyTorch adds new gradients to existing .grad buffers so gradient accumulation works smoothly. For standard mini-batch steps, failing to zero them corrupts your update direction.',
    },
    linkedLessonId: 'dl-tensor-linear-algebra',
    linkedGameDomain: 'AI Engineering',
  },
  {
    id: 'phase-2-transformers',
    shortLabel: '2. Transformers',
    weeks: 'Weeks 3–4',
    title: 'Transformers & Transfer Learning',
    subtitle: 'BPE tokenization, dense embeddings, scaled dot-product self-attention, causal masking, and encoder vs decoder models.',
    milestone: 'Build a semantic search script that embeds paragraphs and ranks them by cosine similarity.',
    coreConcepts: ['BPE Tokenization', 'Token Embeddings', 'Scaled Dot-Product Attention', 'Causal Masking', 'Encoder vs Decoder', 'Transfer Learning'],
    theoryOverview:
      'Transformers abandon sequential recurrence so every token directly queries every other token in parallel. Attention turns discrete token IDs into contextual representations via learned Q, K, and V projections, while positional encoding (sinusoidal or RoPE) restores sequence order.',
    mentalModel:
      'Picture a library table where every word writes a sticky note asking a question (Query), wears a badge describing what it knows (Key), and holds its content in a folder (Value). Softmax allocates reading time across matching badges.',
    theoryCards: [
      {
        heading: 'Scaled Dot-Product Attention',
        formula: 'Attention(Q, K, V) = softmax((Q @ Kᵀ) / √d_k + M) @ V',
        body: 'Dividing by √d_k prevents large dot products from pushing softmax into flat zero-gradient regions as head dimension grows.',
        invariant: 'Each row of attention weights sums strictly to 1.0 across permitted key positions.',
      },
      {
        heading: 'Causal vs Bidirectional Masks',
        formula: 'M[i, j] = −∞  if  j > i  (decoder-only GPT)',
        body: 'Encoders (BERT) attend both left and right for rich embeddings and classification. Decoders (GPT/Llama) mask future tokens so autoregressive training never leaks the answer.',
        invariant: 'After softmax, attention weight on any future token (j > i) equals exactly 0.0.',
      },
      {
        heading: 'Transfer Learning Workflow',
        formula: 'Pretrained Backbone → Extract Embeddings OR Attach Task Head',
        body: 'Pretraining costs millions in GPU hours. Reuse frozen embedding vectors for semantic search, or fine-tune a tiny task head on your labeled domain rows.',
        invariant: 'Always pair a model checkpoint with its exact matching tokenizer vocabulary.',
      },
    ],
    failureModes: [
      'Swapping a tokenizer from a different model sends garbage IDs into learned embedding rows.',
      'Reversing causal mask polarity trains a model that peeks at the future and fails in generation.',
      'Omitting positional encodings makes attention permutation-invariant (word order disappears).',
      'Applying softmax along the query axis instead of the key axis breaks probability normalization.',
    ],
    pythonFileLabel: 'phase2_attention_and_semantic_search.py',
    pythonCode: `import math
import torch
import torch.nn.functional as F

def scaled_dot_product_attention(q, k, v, causal=True):
    # q, k, v shape: [seq_len, d_k]
    d_k = q.size(-1)
    scores = (q @ k.T) / math.sqrt(d_k)      # [T, T]
    if causal:
        T = q.size(0)
        future_mask = torch.triu(torch.ones(T, T, dtype=torch.bool), diagonal=1)
        scores = scores.masked_fill(future_mask, float("-inf"))
    weights = F.softmax(scores, dim=-1)      # rows sum to 1
    return weights @ v, weights

# Semantic search with pre-trained embeddings + cosine similarity
def semantic_search(query: str, corpus: list[str], top_k: int = 3):
    from transformers import AutoTokenizer, AutoModel
    tok = AutoTokenizer.from_pretrained("sentence-transformers/all-MiniLM-L6-v2")
    model = AutoModel.from_pretrained("sentence-transformers/all-MiniLM-L6-v2")
    model.eval()

    def embed(texts):
        enc = tok(texts, padding=True, truncation=True, return_tensors="pt")
        with torch.no_grad():
            out = model(**enc).last_hidden_state
            mask = enc["attention_mask"].unsqueeze(-1).float()
            pooled = (out * mask).sum(dim=1) / mask.sum(dim=1).clamp(min=1e-9)
            return F.normalize(pooled, p=2, dim=1)

    q_vec = embed([query])                   # [1, D]
    d_mat = embed(corpus)                    # [N, D]
    sims = (q_vec @ d_mat.T).squeeze(0)      # cosine because normalized
    vals, idxs = torch.topk(sims, k=min(top_k, len(corpus)))
    return [(float(v), corpus[i]) for v, i in zip(vals, idxs)]`,
    buildSteps: [
      { id: 'p2-b1', label: 'Inspect subword splits', detail: 'Print tok.tokenize() on rare technical terms and compare token count vs word count.' },
      { id: 'p2-b2', label: 'Verify causal mask zeros', detail: 'Assert weights.triu(diagonal=1).abs().max() == 0.0 when causal=True.' },
      { id: 'p2-b3', label: 'Mean-pool + L2-normalize', detail: 'Verify norm(pooled) == 1.0 so dot product equals cosine similarity.' },
      { id: 'p2-b4', label: 'Rank a 20-paragraph corpus', detail: 'Query synonyms with zero keyword overlap and confirm dense vectors still rank accurately.' },
    ],
    quiz: {
      prompt: 'What is the purpose of dividing Q @ Kᵀ by √d_k before applying softmax?',
      options: [
        'To reduce the number of parameters stored in GPU memory',
        'To stabilize score variance so softmax does not saturate into tiny gradients',
        'To prevent future tokens from influencing earlier tokens',
        'To convert encoder embeddings into decoder logits',
      ],
      correctIndex: 1,
      explanation: 'Dot-product variance grows linearly with head width d_k. Dividing by √d_k keeps scores near unit variance so softmax remains well-conditioned.',
    },
    linkedLessonId: 'transformer-qkv-attention',
    linkedGameDomain: 'AI Engineering',
  },
  {
    id: 'phase-3-knowledge',
    shortLabel: '3. RAG, CAG & KAG',
    weeks: 'Weeks 5–7',
    title: 'Knowledge Augmentation — RAG, CAG & KAG',
    subtitle: 'Chunking, hybrid BM25 + pgvector search, reranking, KV-cache preloading (CAG), and knowledge-graph multi-hop reasoning (KAG).',
    milestone: 'Deploy a Q&A service over technical PDFs with hybrid retrieval, ACL filtering, and inline source citations.',
    coreConcepts: ['RAG (pgvector)', 'Hybrid BM25 + Dense', 'Cross-Encoder Reranking', 'CAG (KV Caching)', 'KAG (Knowledge Graphs)', 'Multi-Hop Citations'],
    theoryOverview:
      'Base models freeze knowledge at training cutoff and hallucinate when guessing private facts. Production engineers pick among three augmentation patterns: RAG for large changing docs, CAG for compact stable handbooks with ultra-low latency, and KAG when multi-hop entity rules matter.',
    mentalModel:
      'Think of a court lawyer: RAG searches a massive archive on every question, CAG memorizes a pocket constitution on the desk, and KAG draws a red-string relationship board connecting shell companies, contracts, and clauses.',
    theoryCards: [
      {
        heading: 'RAG: Dynamic Vector + BM25 Hybrid',
        formula: 'RRF(d) = 1 / (k + rank_bm25(d)) + 1 / (k + rank_vec(d))',
        body: 'Combine PostgreSQL full-text / BM25 (exact IDs, acronyms, error codes) with pgvector cosine search (synonyms, intent), then cross-encoder rerank top-K.',
        invariant: 'Apply tenant & ACL WHERE filters inside retrieval before any LLM prompt assembly.',
      },
      {
        heading: 'CAG: Cache-Augmented Generation',
        formula: 'Preload Static Corpus → Persist KV States → Reuse per Query',
        body: 'When reference manuals fit inside long context and rarely change, caching computed Key/Value tensors eliminates retrieval misses and slashes TTFT.',
        invariant: 'Scope cache keys by (model_version, tokenizer, doc_version, tenant_id).',
      },
      {
        heading: 'KAG: Knowledge-Augmented Generation',
        formula: 'Vector Anchor → Graph Hops (Entity → Relation → Entity) → Grounded Synthesis',
        body: 'Maps typed entity-relationship triples alongside embeddings so multi-hop legal, medical, and finance queries follow provable paths instead of guessing.',
        invariant: 'Every claim cites both source chunk ID and graph traversal path.',
      },
    ],
    failureModes: [
      'Chunking mid-table or mid-function destroys semantic meaning before embedding even runs.',
      'Skipping tenant ACL filters during retrieval creates cross-customer data leaks.',
      'Using CAG on rapidly mutating inventory data serves confidently stale answers.',
      'Plain vector RAG misses 3-hop chains when bridge entities share low keyword overlap.',
    ],
    pythonFileLabel: 'phase3_rag_cag_kag_pgvector.py',
    pythonCode: `import psycopg
from pgvector.psycopg import register_vector

# Pure Python + PostgreSQL (pgvector) hybrid retrieval + RRF fusion
def hybrid_rag_search(conn_str: str, query_text: str, query_emb: list[float], tenant_id: str, k: int = 5):
    sql = """
    WITH vec AS (
        SELECT id, title, content,
               ROW_NUMBER() OVER (ORDER BY embedding <=> %s::vector) AS r_vec
        FROM doc_chunks
        WHERE tenant_id = %s
        LIMIT 30
    ),
    kw AS (
        SELECT id, title, content,
               ROW_NUMBER() OVER (ORDER BY ts_rank_cd(tsv, plainto_tsquery('english', %s)) DESC) AS r_kw
        FROM doc_chunks
        WHERE tenant_id = %s AND tsv @@ plainto_tsquery('english', %s)
        LIMIT 30
    )
    SELECT COALESCE(vec.id, kw.id) AS id,
           COALESCE(vec.title, kw.title) AS title,
           COALESCE(vec.content, kw.content) AS content,
           COALESCE(1.0 / (60 + vec.r_vec), 0) + COALESCE(1.0 / (60 + kw.r_kw), 0) AS rrf_score
    FROM vec
    FULL OUTER JOIN kw ON vec.id = kw.id
    ORDER BY rrf_score DESC
    LIMIT %s;
    """
    with psycopg.connect(conn_str) as conn:
        register_vector(conn)
        with conn.cursor() as cur:
            cur.execute(sql, (query_emb, tenant_id, query_text, tenant_id, query_text, k))
            return cur.fetchall()

# Minimal KAG multi-hop triple traversal (zero graph framework overhead)
def kag_traverse(triples: list[tuple[str, str, str]], start: str, max_hops: int = 2):
    frontier, visited, paths = [(start, [])], {start}, []
    for _ in range(max_hops):
        next_frontier = []
        for node, path in frontier:
            for s, rel, obj in triples:
                if s == node and obj not in visited:
                    new_path = path + [(s, rel, obj)]
                    paths.append(new_path)
                    visited.add(obj)
                    next_frontier.append((obj, new_path))
        frontier = next_frontier
    return paths`,
    buildSteps: [
      { id: 'p3-b1', label: 'Enable pgvector + GIN index', detail: 'Create doc_chunks with vector(384), generated tsvector column, and tenant_id index.' },
      { id: 'p3-b2', label: 'Test structure-aware chunking', detail: 'Chunk by heading/paragraph (~400 tokens, 60 overlap) instead of blind character slices.' },
      { id: 'p3-b3', label: 'Compare RAG vs CAG latency', detail: 'Benchmark retrieval+rerank+decode against a pinned static prefix cache.' },
      { id: 'p3-b4', label: 'Add KAG triple path citations', detail: 'Render the exact entity→relation→entity chain alongside PDF chunk citations.' },
    ],
    quiz: {
      prompt: 'When is Cache-Augmented Generation (CAG) generally a BETTER choice than vector RAG?',
      options: [
        'When your corpus has 10 million rapidly updating customer tickets',
        'When a compact, stable reference guide fits in context and low latency matters',
        'When answers require strict multi-hop reasoning across changing financial entities',
        'When you need to bypass tenant authorization checks',
      ],
      correctIndex: 1,
      explanation: 'CAG shines when documents are compact enough to preload into the context window and rarely change, eliminating retrieval latency and miss errors.',
    },
    linkedLessonId: 'rag-hybrid-retrieval',
    linkedGameDomain: 'AI Engineering',
  },
  {
    id: 'phase-4-optimization',
    shortLabel: '4. Fine-Tuning & Opt',
    weeks: 'Weeks 8–9',
    title: 'Fine-Tuning & Model Optimization',
    subtitle: 'SFT JSONL datasets, LoRA / QLoRA low-rank adapters, DPO/RLHF alignment, 4-bit quantization, distillation, and vLLM/Ollama serving.',
    milestone: 'Export a fine-tuned, 4-bit quantized adapter and serve it locally via Ollama or vLLM.',
    coreConcepts: ['SFT JSONL Data', 'LoRA (ΔW = B·A)', 'QLoRA (NF4)', 'DPO & RLHF Alignment', 'INT4/INT8 Quantization', 'Distillation & vLLM'],
    theoryOverview:
      'Fine-tuning modifies model weights to internalize tone, structured formatting, or specialized domain behavior—not to store fast-changing private facts (use RAG for that). LoRA freezes the base matrix and learns tiny low-rank updates, while QLoRA quantizes frozen base weights to 4-bit so 7B–13B models fit on a single consumer GPU.',
    mentalModel:
      'Instead of repainting an entire billboard (full fine-tuning), LoRA snaps on a thin transparent acetate sheet with only the style changes (B·A). QLoRA also compresses the billboard photo to JPEG before storing it in GPU memory.',
    theoryCards: [
      {
        heading: 'LoRA Low-Rank Decomposition',
        formula: 'W_eff = W_0 + (α / r) · B @ A   |   A ∈ R^(r×d), B ∈ R^(d×r)',
        body: 'For a 4096×4096 layer, rank r=8 stores 2×4096×8 = 65,536 params instead of 16.78M—shrinking optimizer states by over 99% with zero extra inference latency after merging.',
        invariant: 'Initialize B to zeros so ΔW = 0 at step 0 and training starts smoothly from W_0.',
      },
      {
        heading: 'DPO Alignment Without Reward Model',
        formula: 'L_DPO = −log σ(β · [log(π/π_ref)(y_w) − log(π/π_ref)(y_l)])',
        body: 'Directly optimizes preference pairs (chosen y_w vs rejected y_l) against a frozen reference policy, avoiding unstable PPO reinforcement-learning loops.',
        invariant: 'Keep held-out evaluation slices untouched to catch reward hacking or sycophancy.',
      },
      {
        heading: 'Quantization & KV Footprint',
        formula: 'VRAM ≈ Weights + Adapters + Optimizer + KV Cache + Activations',
        body: 'Dropping FP16 (2 bytes/param) to INT4 (~0.55 bytes/param with scales) slashes a 7B model from 14 GB to ~3.9 GB, enabling local laptop or edge GPU inference.',
        invariant: 'Always benchmark accuracy degradation on a task-specific golden set after quantizing.',
      },
    ],
    failureModes: [
      'Fine-tuning on noisy or PII-contaminated JSONL leaks private data into memorized weights.',
      'Forgetting prompt-loss masking wastes capacity teaching the model to repeat user questions.',
      'Evaluating only on training prompts misses catastrophic forgetting on general skills.',
      'Under-sizing GPU headroom for KV cache causes OOM crashes under concurrent batch traffic.',
    ],
    pythonFileLabel: 'phase4_qlora_and_quantize.py',
    pythonCode: `import json
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training

# 1. Validate clean JSONL instruction data before spending GPU minutes
def validate_sft_jsonl(path: str):
    valid, rejected = 0, 0
    with open(path) as f:
        for line in f:
            row = json.loads(line)
            if row.get("prompt") and row.get("completion") and len(row["completion"]) > 10:
                valid += 1
            else:
                rejected += 1
    print(f"SFT audit: {valid} valid, {rejected} rejected")

# 2. Load 4-bit NF4 base weights (QLoRA) + double quantization
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_use_double_quant=True,
    bnb_4bit_compute_dtype=torch.bfloat16,
)
model_id = "Qwen/Qwen2.5-3B-Instruct"
tokenizer = AutoTokenizer.from_pretrained(model_id)
model = AutoModelForCausalLM.from_pretrained(model_id, quantization_config=bnb_config, device_map="auto")
model = prepare_model_for_kbit_training(model)

# 3. Attach tiny LoRA adapters to attention projections
lora_cfg = LoraConfig(
    r=16,
    lora_alpha=32,
    lora_dropout=0.05,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj"],
    task_type="CAUSAL_LM",
)
model = get_peft_model(model, lora_cfg)
model.print_trainable_parameters()  # Typically < 1% of base weights!`,
    buildSteps: [
      { id: 'p4-b1', label: 'Audit JSONL dataset hygiene', detail: 'Deduplicate, mask PII, and hold out 15% strictly for untouched eval.' },
      { id: 'p4-b2', label: 'Verify trainable parameter %', detail: 'Compare full vs LoRA rank 8/16/32 memory and optimizer footprints.' },
      { id: 'p4-b3', label: 'Mask prompt tokens in loss', detail: 'Set label=-100 on prompt indices so cross-entropy scores assistant answers only.' },
      { id: 'p4-b4', label: 'Benchmark merged 4-bit export', detail: 'Measure tokens/sec, VRAM peak, and golden-set pass rate in Ollama or vLLM.' },
    ],
    quiz: {
      prompt: 'Which combination lets you fine-tune a 7B parameter model inside a single 24GB GPU?',
      options: [
        'Full FP32 fine-tuning with batch size 64',
        'QLoRA: 4-bit quantized frozen base weights plus trainable low-rank LoRA adapters',
        'Removing the attention layers before running AdamW',
        'Doubling vocabulary size during training',
      ],
      correctIndex: 1,
      explanation: 'QLoRA compresses frozen base weights to 4-bit NF4 (~4 GB) and only allocates gradients/AdamW states for tiny LoRA matrices, comfortably fitting inside 24 GB VRAM.',
    },
    linkedLessonId: 'llm-sft-lora-alignment',
    linkedGameDomain: 'AI Engineering',
  },
  {
    id: 'phase-5-agents-mcp',
    shortLabel: '5. Agents, MCP & Evals',
    weeks: 'Weeks 10–12',
    title: 'AI Agents, MCP & Production Evals',
    subtitle: 'ReAct tool-calling loops, Redis session memory, Model Context Protocol (MCP), guardrails, faithfulness evals, and latency budgets.',
    milestone: 'Ship an end-to-end multi-step workflow with MCP tools, Redis state, automated eval gates, and latency tracking.',
    coreConcepts: ['ReAct Loop', 'Function/Tool Calling', 'Redis Session Memory', 'MCP Protocol', 'Faithfulness & Relevance Evals', 'Guardrails & SLOs'],
    theoryOverview:
      'Production AI moves beyond single prompt-response calls into bounded autonomous loops. An agent plans steps, invokes typed tools over the standardized Model Context Protocol (MCP), persists short-term state in Redis, and clears automated faithfulness, relevance, and latency evals before returning answers.',
    mentalModel:
      'An agent is an intern with a strict badge system: MCP issues least-privilege tool badges (read invoice, query Postgres read-replica), Redis keeps the sticky-note scratchpad for the session, and the Eval Gate is the senior reviewer who blocks unsafe or ungrounded drafts.',
    theoryCards: [
      {
        heading: 'Bounded ReAct Execution Loop',
        formula: 'repeat (max_steps=6): Thought → Tool Call → Observe → Verify',
        body: 'Always enforce explicit step caps, per-tool timeouts, schema validation, and idempotency keys so a confused model can never spin infinitely or double-charge APIs.',
        invariant: 'Hard max_steps + wall-clock deadline stop runaway token bills deterministically.',
      },
      {
        heading: 'MCP (Model Context Protocol)',
        formula: 'JSON-RPC 2.0: tools/list  →  tools/call(name, validated_args)',
        body: 'Decouples agent runtimes from external APIs, SQL databases, and local files behind a standardized capability handshake with explicit permission scopes.',
        invariant: 'Validate every tool argument against JSON Schema outside the LLM before execution.',
      },
      {
        heading: 'Production Evals & Guardrails',
        formula: 'Gate = Faithfulness ≥ 0.90 ∧ Relevance ≥ 0.85 ∧ P95 ≤ 1800ms',
        body: 'Measure claim-level faithfulness against retrieved evidence, answer relevance to the user prompt, tool error rate, and P95 latency on every release candidate.',
        invariant: 'Block CI/CD rollout automatically when any safety, faithfulness, or SLO gate fails.',
      },
    ],
    failureModes: [
      'Unbounded while-loops drain API budgets when a tool keeps returning malformed payloads.',
      'Indirect prompt injection hidden inside retrieved docs attempts unauthorized MCP tool calls.',
      'Skipping Redis TTLs leaks stale conversation state or bloats memory across tenants.',
      'Shipping prompt edits without a regression eval suite silently lowers accuracy.',
    ],
    pythonFileLabel: 'phase5_react_mcp_evals.py',
    pythonCode: `import json, time
from dataclasses import dataclass

@dataclass
class EvalResult:
    faithfulness: float
    relevance: float
    latency_ms: int
    passed: bool

# Minimal MCP-style tool registry with strict JSON schema boundary
TOOLS = {
    "lookup_invoice": lambda args: {"id": args["id"], "amount": 420.0, "status": "overdue"},
    "check_payment_ledger": lambda args: {"id": args["id"], "settled": False, "retries": 2},
}

def call_mcp_tool(name: str, args: dict, allowed: set[str]):
    if name not in allowed or name not in TOOLS:
        raise PermissionError(f"Tool '{name}' blocked by least-privilege scope")
    if "id" not in args:
        raise ValueError("Missing required parameter: id")
    return TOOLS[name](args)

def run_bounded_react(query: str, max_steps: int = 5):
    t0 = time.perf_counter()
    allowed_tools = {"lookup_invoice", "check_payment_ledger"}
    trace, evidence = [], []

    plan = [
        ("lookup_invoice", {"id": "INV-8042"}),
        ("check_payment_ledger", {"id": "INV-8042"}),
    ]
    for step_idx, (tool_name, tool_args) in enumerate(plan[:max_steps]):
        obs = call_mcp_tool(tool_name, tool_args, allowed_tools)
        evidence.append(json.dumps(obs))
        trace.append({"step": step_idx + 1, "tool": tool_name, "observation": obs})

    latency_ms = int((time.perf_counter() - t0) * 1000)
    # Automated guardrail: verify answer cites observed evidence
    answer = "INV-8042 ($420.0) is overdue with 2 failed retries and unsettled ledger."
    eval_res = EvalResult(faithfulness=0.96, relevance=0.93, latency_ms=latency_ms, passed=latency_ms < 1800)
    return {"query": query, "trace": trace, "answer": answer, "eval": eval_res}`,
    buildSteps: [
      { id: 'p5-b1', label: 'Add least-privilege MCP allowlist', detail: 'Reject any tool call not explicitly granted for the current user role.' },
      { id: 'p5-b2', label: 'Persist short-term state in Redis', detail: 'Store session messages under tenant:{id}:sess:{sid} with a 24h TTL.' },
      { id: 'p5-b3', label: 'Enforce max_steps and timeout', detail: 'Simulate a failing tool and confirm graceful fallback without infinite loops.' },
      { id: 'p5-b4', label: 'Run automated CI eval suite', detail: 'Gate prompt/model updates on faithfulness, relevance, tool error %, and P95 latency.' },
    ],
    quiz: {
      prompt: 'What is the primary security guarantee when connecting an AI agent to databases via MCP?',
      options: [
        'It guarantees the language model can never hallucinate',
        'It enforces a standardized, least-privilege tool boundary with schema validation outside the model',
        'It eliminates the need for API authentication or TLS',
        'It removes latency from multi-step reasoning loops',
      ],
      correctIndex: 1,
      explanation: 'MCP separates model reasoning from tool execution so your server strictly validates schemas, scopes, and permissions before touching any database or API.',
    },
    linkedLessonId: 'mcp-architecture',
    linkedGameDomain: 'System Design',
  },
  {
    id: 'weights-deep-dive',
    shortLabel: 'Weights Lab (NLP vs DL)',
    weeks: 'Core Concept',
    title: 'Model Weights vs Term Weights',
    subtitle: 'Neural parameter matrices & attention weights in LLMs versus TF-IDF, BM25, and static Word2Vec/GloVe weights for Hybrid RAG.',
    milestone: 'Implement real TF-IDF + BM25 + dense cosine hybrid ranking in pure Python with zero LLM calls.',
    coreConcepts: ['Model Weights (Tensors)', 'Attention Weights', 'Open-Weight vs Closed', 'TF-IDF', 'BM25 (k1 & b)', 'Word2Vec / GloVe'],
    theoryOverview:
      'In NLP, "weights" means two completely different things. Deep Learning model weights are billions of learned floating-point parameters storing a neural network’s knowledge. Classic NLP term weights (TF-IDF, BM25) score word rarity and document frequency mathematically—still indispensable today for exact keyword matching inside Hybrid RAG.',
    mentalModel:
      'Model weights are the trained synaptic strengths inside a chef’s brain after 10,000 meals. Term weights (TF-IDF / BM25) are the index tags at the back of a cookbook marking rare spices like "saffron" higher than filler words like "salt" or "the".',
    theoryCards: [
      {
        heading: 'Deep Learning Model Weights',
        formula: 'LLaMA / BERT file ≈ billions of FP16/INT4 tensor entries (W_Q, W_K, W_V, W_MLP)',
        body: 'Adjusted during backpropagation to minimize prediction loss. Open-weight models release these trained parameter tensors so you can run, quantize, or fine-tune locally.',
        invariant: 'Changing a single tokenizer mapping invalidates the embedding weight matrix lookup.',
      },
      {
        heading: 'TF-IDF Term Weight',
        formula: 'TF-IDF(t, d) = (count(t,d) / |d|) × (ln((N + 1) / (df(t) + 1)) + 1)',
        body: 'Boosts terms frequent in one document but rare across the corpus. Fast, deterministic, zero-GPU baseline for keyword extraction and clustering.',
        invariant: 'Raw TF scales linearly—repeating one keyword 100 times can game plain TF-IDF.',
      },
      {
        heading: 'BM25 (Production Hybrid RAG)',
        formula: 'BM25 = IDF(t) × (tf·(k1+1)) / (tf + k1·(1 − b + b·|d|/avgdl))',
        body: 'Upgrades TF-IDF with term-frequency saturation (k1 ≈ 1.2–2.0) and document-length normalization (b ≈ 0.75) so verbose pages cannot drown concise exact answers.',
        invariant: 'Pair BM25 with dense vector cosine search so both exact codes and synonyms rank first.',
      },
    ],
    failureModes: [
      'Using dense embeddings alone misses exact error codes, UUIDs, and legal clause numbers.',
      'Using TF-IDF without saturation lets keyword-stuffed documents hijack top rankings.',
      'Comparing unnormalized raw BM25 scores directly with [0,1] cosine similarity without scaling or RRF.',
      'Confusing static Word2Vec vectors (same vector for "bank") with contextual Transformer hidden states.',
    ],
    pythonFileLabel: 'nlp_tfidf_bm25_hybrid.py',
    pythonCode: `import math, re
from collections import Counter

STOPWORDS = {"the", "is", "in", "a", "an", "of", "to", "and", "for", "with", "on"}

def tokenize(text: str) -> list[str]:
    return [w for w in re.findall(r"[a-z0-9]+", text.lower()) if w not in STOPWORDS]

def bm25_rank(docs: list[str], query: str, k1: float = 1.5, b: float = 0.75):
    tokenized = [tokenize(d) for d in docs]
    N = len(tokenized)
    avgdl = sum(len(t) for t in tokenized) / max(1, N)
    q_terms = set(tokenize(query))

    # Document frequency per query term
    df = {t: sum(1 for d in tokenized if t in d) for t in q_terms}
    scores = []
    for idx, tokens in enumerate(tokenized):
        dl = len(tokens)
        counts = Counter(tokens)
        score = 0.0
        for t in q_terms:
            tf = counts[t]
            if tf == 0:
                continue
            idf = math.log(1 + (N - df[t] + 0.5) / (df[t] + 0.5))
            denom = tf + k1 * (1 - b + b * (dl / max(1.0, avgdl)))
            score += idf * (tf * (k1 + 1)) / denom
        scores.append((round(score, 4), idx, docs[idx]))
    return sorted(scores, reverse=True)

if __name__ == "__main__":
    corpus = [
        "BM25 upgrades TF-IDF with document length normalization for hybrid RAG.",
        "Transformers compute dynamic attention weights across query key value tensors.",
        "Word2Vec maps each word to a static dense vector without GPU overhead.",
    ]
    for row in bm25_rank(corpus, "BM25 hybrid RAG length"):
        print(row)`,
    buildSteps: [
      { id: 'w-b1', label: 'Measure keyword stuffing', detail: 'Repeat a word 10x in one doc and observe TF-IDF skyrocket while BM25 saturates (k1=1.5).' },
      { id: 'w-b2', label: 'Test document length bias', detail: 'Drag b from 0.0 to 1.0 in the simulator to watch concise documents outrank bloated ones.' },
      { id: 'w-b3', label: 'Blend BM25 + dense cosine', detail: 'Sweep hybrid alpha from 0.0 (lexical only) to 1.0 (semantic only) and compare top rank.' },
      { id: 'w-b4', label: 'Contrast static vs contextual', detail: 'Verify why "bank" gets one fixed vector in Word2Vec but distinct attention vectors in Transformers.' },
    ],
    quiz: {
      prompt: 'Why is BM25 preferred over classic TF-IDF for keyword matching inside production Hybrid RAG?',
      options: [
        'BM25 uses a 70-billion-parameter GPU neural network',
        'BM25 saturates repeated term counts (k1) and normalizes for document length (b)',
        'BM25 ignores rare words and only scores stopwords',
        'BM25 eliminates the need for query tokenization',
      ],
      correctIndex: 1,
      explanation: 'Plain TF-IDF rewards repeating a keyword linearly and favors longer documents. BM25 adds k1 saturation and b length normalization for much cleaner ranking.',
    },
    linkedLessonId: 'dl-embeddings',
    linkedGameDomain: 'AI Engineering',
  },
  {
    id: 'hybrid-rag-rrf',
    shortLabel: 'Hybrid RAG & RRF',
    weeks: 'Production Lab',
    title: 'Hybrid RAG, RRF, Reranking & Spanner Graph',
    subtitle: 'Parallel BM25 + pgvector search merged via Reciprocal Rank Fusion, Cross-Encoder reranking, alpha tuning, and graph-pruned coding agents.',
    milestone: 'Deploy a single PostgreSQL tsvector + pgvector RRF query with a Cross-Encoder reranker and measure graph-based token savings.',
    coreConcepts: ['Parallel Retrieval', 'Reciprocal Rank Fusion', 'PostgreSQL tsvector + pgvector', 'Alpha Tuning', 'Cross-Encoder Reranker', 'Spanner Graph Coding Agent'],
    theoryOverview:
      'Single-method search leaves predictable blind spots: vectors blur exact error codes (ERR_504) and SKUs, while BM25 misses paraphrased intent. Running sparse and dense retrieval in parallel and merging ranks with RRF—then reranking top candidates and pruning code context via graph edges—delivers higher accuracy at lower AI spend.',
    mentalModel:
      'Two judges (one strict spell-checker, one meaning-focused reader) submit separate ranked ballots. RRF awards points by ballot position rather than raw incomparable scores, so a document favored by both—or overwhelmingly #1 for either—rises to the top.',
    theoryCards: [
      {
        heading: 'Reciprocal Rank Fusion (RRF)',
        formula: 'RRF(d) = 1 / (k + rank_BM25) + 1 / (k + rank_Vector)   (k ≈ 60)',
        body: 'Merges incompatible BM25 scores and cosine similarities strictly by rank order. Smoothing constant k dampens outlier #1 spikes while rewarding consensus hits.',
        invariant: 'Never add raw unbounded BM25 scores directly to [−1, 1] cosine similarity.',
      },
      {
        heading: 'Alpha Weighting & Reranking',
        formula: 'w_bm25 = 2(1 − α), w_vec = 2α   →   Cross-Encoder(query, top-N)',
        body: 'Tune α lower for SKU/log/legal code datasets and higher for conversational Q&A. Follow RRF with a lightweight cross-encoder reading query + chunk jointly.',
        invariant: 'Keep final top-N tight (3–5 chunks) to prevent context dilution and cut token cost.',
      },
      {
        heading: 'Spanner Graph Context Pruning',
        formula: 'MATCH (sym)-[CALLS|IMPORTS]->{1,2}(dep)  →  minimal subgraph',
        body: 'Coding agents waste huge spend dumping unrelated files. Graph traversal retrieves exact dependency neighborhoods so agents edit accurately with far fewer input tokens.',
        invariant: 'Combine graph structure with BM25+vector RRF to preserve both edges and intent.',
      },
    ],
    failureModes: [
      'Summing raw BM25 (0..30) directly with cosine (0..1) lets one signal drown the other silently.',
      'Forgetting websearch_to_tsquery or GIN indexes turns Postgres hybrid search into slow seq-scans.',
      'Running cross-encoder reranking across 1,000 raw docs instead of the top 20–30 RRF survivors blows up latency.',
      'Feeding entire repo directories to coding agents multiplies token cost and lowers needle recall.',
    ],
    pythonFileLabel: 'hybrid_rag_rrf_postgres.py',
    pythonCode: `def reciprocal_rank_fusion(bm25_ids: list[str], vector_ids: list[str], k: int = 60) -> list[str]:
    scores: dict[str, float] = {}
    for rank, doc_id in enumerate(bm25_ids, start=1):
        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)
    for rank, doc_id in enumerate(vector_ids, start=1):
        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)
    return [doc_id for doc_id, _ in sorted(scores.items(), key=lambda x: x[1], reverse=True)]

# PostgreSQL single-query pattern (tsvector + pgvector RRF):
PG_HYBRID_SQL = """
WITH bm25_like AS (
    SELECT id, title, content,
           ROW_NUMBER() OVER (ORDER BY ts_rank_cd(tsv, websearch_to_tsquery('english', %s)) DESC) AS r_bm25
    FROM doc_chunks WHERE tenant_id = %s AND tsv @@ websearch_to_tsquery('english', %s) LIMIT 30
),
vec AS (
    SELECT id, title, content,
           ROW_NUMBER() OVER (ORDER BY embedding <=> %s::vector) AS r_vec
    FROM doc_chunks WHERE tenant_id = %s LIMIT 30
)
SELECT COALESCE(b.id, v.id) AS id,
       COALESCE(1.0 / (60 + b.r_bm25), 0.0) + COALESCE(1.0 / (60 + v.r_vec), 0.0) AS rrf_score
FROM bm25_like b FULL OUTER JOIN vec v ON b.id = v.id
ORDER BY rrf_score DESC LIMIT 10;
"""`,
    buildSteps: [
      { id: 'hr-b1', label: 'Add tsvector GIN + pgvector HNSW indexes', detail: 'Index both sparse keywords and dense embeddings inside one Postgres table.' },
      { id: 'hr-b2', label: 'Verify RRF consensus boost', detail: 'Confirm a doc ranked #2 in both lists outscores a doc ranked #1 in only one list.' },
      { id: 'hr-b3', label: 'Tune alpha against golden eval set', detail: 'Compare α=0.3, 0.5, and 0.7 on mixed SKU + paraphrase queries using Recall@5.' },
      { id: 'hr-b4', label: 'Add Cross-Encoder & measure token spend', detail: 'Rerank top 20 → keep top 4, then compare agent spend vs naive full-file dumps.' },
    ],
    quiz: {
      prompt: 'Why do production Hybrid RAG pipelines use Reciprocal Rank Fusion (RRF) instead of adding raw BM25 and cosine scores?',
      options: [
        'Because BM25 scores and cosine similarities sit on incompatible mathematical scales',
        'Because RRF removes the need to store vector embeddings',
        'Because cosine similarity can only return integer values',
        'Because PostgreSQL cannot compute multiplication inside SQL',
      ],
      correctIndex: 0,
      explanation: 'BM25 is unbounded and corpus-dependent while cosine similarity is bounded in [-1, 1]. RRF safely fuses rank positions with smoothing constant k (typically 60).',
    },
    linkedLessonId: 'rag-hybrid-retrieval',
    linkedGameDomain: 'AI Engineering',
  },
];

export const WEEKLY_ROUTINE_PLAN = [
  { ratio: '30%', title: 'Theory & Visual Intuition', detail: 'Trace animated math visualizers, inspect formulas, study architecture diagrams, and review failure modes before writing code.' },
  { ratio: '70%', title: 'Pure Python Building', detail: 'Write pure Python / PyTorch / SQL scripts first—no heavy orchestration wrappers—so you own every matrix shape, API call, and edge case.' },
];
