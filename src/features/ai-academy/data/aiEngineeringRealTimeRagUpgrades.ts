import type { AcademyLesson, AcademyModule } from './aiEngineeringCurriculum';

const lesson = (item: AcademyLesson): AcademyLesson => item;

export const REAL_TIME_RAG_UPGRADES_MODULE: AcademyModule = {
  id: 'rag-real-time-upgrades',
  title: 'Real-time RAG upgrades: hybrid retrieval, correction, caching and HyDE',
  outcome: 'Implement and evaluate four practical retrieval upgrades on a local PostgreSQL + pgvector + Ollama stack, with authorization, observability and safe fallbacks.',
  lessons: [
    lesson({
      id: 'rt-rag-hybrid-rrf-reranking',
      title: 'Hybrid search with PostgreSQL full-text search, RRF and a local cross-encoder',
      level: 'Advanced',
      duration: '100 min',
      why: 'Dense vector retrieval is good at semantic similarity but can miss exact identifiers, acronyms, error codes, version strings and rare product names. Lexical retrieval catches exact terms, while a cross-encoder can distinguish passages that are merely related from passages that answer the question.',
      analogy: 'A technical investigator searches both the exact incident ID in a register and the meaning of the incident in a narrative archive. They merge the candidate lists, then ask a specialist to inspect the strongest evidence.',
      explanation: 'Create a PostgreSQL tsvector column or generated expression with a GIN index, and retain the pgvector embedding with an HNSW cosine index. Run two separately authorized candidate searches: lexical full-text ranking (ts_rank_cd; PostgreSQL full-text search is not automatically BM25) and dense cosine-distance ranking. Fuse ranks with Reciprocal Rank Fusion: score(d) = sum(1 / (k + rank_i(d))) across ranked lists. RRF avoids directly adding incomparable raw score scales. Deduplicate by stable chunk ID, preserve each channel rank and score, and pass a bounded candidate set (for example, 15–40 passages) to a local cross-encoder such as BAAI/bge-reranker-base. A cross-encoder jointly scores query-passage pairs and is slower than a bi-encoder, so do not run it across the whole corpus. Apply tenant and ACL filters inside both retrieval queries before fusion; never rely on a post-fusion filter. Keep source spans and raw evidence attached through reranking. Evaluate recall@k, MRR/nDCG, exact-ID hit rate, reranker latency and citation support on a labelled query set.',
      keyPoints: [
        'Dense search finds semantic neighbors; lexical search catches exact terms and identifiers.',
        'PostgreSQL tsvector + GIN provides lexical ranking; do not call ts_rank_cd BM25.',
        'RRF combines ranked lists without pretending their raw scores share a scale.',
        'Rerank a bounded candidate set with a local cross-encoder, not the entire corpus.',
        'Enforce tenant/ACL filters before both candidate lists are produced.',
        'Preserve chunk IDs, source spans, ranks and scores for citation and debugging.'
      ],
      workedExample: 'A question asks why service PAY-4821 returned error E_CONN_RESET. Dense search retrieves general network troubleshooting advice, while full-text search finds the exact incident and error code. RRF places both candidates high; the cross-encoder ranks the incident postmortem first because it directly explains the error and mitigation.',
      code: `-- Lexical index (store a tsvector column or use a generated expression).
ALTER TABLE knowledge_chunks
  ADD COLUMN IF NOT EXISTS search_tsv tsvector
  GENERATED ALWAYS AS (
    to_tsvector('english', coalesce(content, ''))
  ) STORED;
CREATE INDEX IF NOT EXISTS knowledge_chunks_search_gin
  ON knowledge_chunks USING GIN (search_tsv);

-- Run this and the vector query with the same server-derived tenant/ACL scope.
SELECT id, ts_rank_cd(search_tsv, websearch_to_tsquery('english', :query)) AS lexical_score
FROM knowledge_chunks
WHERE tenant_id = :tenant_id
  AND search_tsv @@ websearch_to_tsquery('english', :query)
ORDER BY lexical_score DESC
LIMIT 30;

-- Dense list: ORDER BY embedding <=> :query_embedding LIMIT 30.
-- Fuse ranks in application code; lower rank is better.
def rrf(rank_lists, k=60):
    scores = {}
    for ranked_ids in rank_lists:
        for rank, chunk_id in enumerate(ranked_ids, start=1):
            scores[chunk_id] = scores.get(chunk_id, 0.0) + 1.0 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)

candidates = rrf([lexical_ids, dense_ids])[:20]
reranked = cross_encoder.predict([(query, chunks[id].content) for id in candidates])
evidence = sort_by_reranker_score(candidates, reranked)[:8]`,
      steps: [
        { title: 'Build both indexes', detail: 'Add a GIN-indexed tsvector and retain the pgvector HNSW index. Backfill and verify both.', input: 'Versioned chunks and embeddings', output: 'Lexical and dense indexes', failure: 'A missing or stale lexical vector makes exact terms invisible.' },
        { title: 'Retrieve independently', detail: 'Run lexical and dense queries with identical server-derived authorization scope and bounded limits.', input: 'Query, embedding and access scope', output: 'Two ranked candidate lists', failure: 'One channel leaks cross-tenant data or has a different corpus filter.' },
        { title: 'Fuse and rerank', detail: 'Deduplicate IDs, calculate RRF, then run the local cross-encoder on the top candidate set.', input: 'Ranked lists and source text', output: 'Precision-oriented ranked evidence', failure: 'RRF uses raw scores or reranker runs over an unbounded corpus.' },
        { title: 'Evaluate and inspect', detail: 'Measure exact identifier recall, recall@k, MRR/nDCG, latency and citation support.', input: 'Golden query set and ranked outputs', output: 'Versioned retrieval report', failure: 'Average semantic scores hide exact-match regressions.' }
      ],
      question: { prompt: 'Why is Reciprocal Rank Fusion useful when combining PostgreSQL lexical and vector search?', options: ['It converts both raw scores into calibrated probabilities', 'It combines ranks without assuming lexical and cosine scores share a scale', 'It removes the need for authorization filters', 'It makes cross-encoder inference free'], explanation: 'RRF uses each candidate rank, avoiding direct addition of scores with different meanings and ranges.' },
      project: 'Implement a /search/hybrid endpoint over PostgreSQL tsvector + pgvector. Add RRF, deduplication and a local BGE cross-encoder reranker. Test exact acronyms, error codes, paraphrases and tenant-isolation cases; compare vector-only, lexical-only, fused and reranked results.',
      pitfalls: ['Calling PostgreSQL ts_rank_cd BM25 without a BM25 implementation.', 'Adding raw lexical and cosine scores without calibration.', 'Applying ACL filters only after fusion.', 'Reranking hundreds or thousands of passages on every request.', 'Dropping source IDs or spans when converting candidates into reranker inputs.'],
      next: 'Corrective RAG: grade evidence, rewrite queries and abstain safely'
    }),
    lesson({
      id: 'rt-rag-crag-self-rag',
      title: 'Corrective RAG and Self-RAG: relevance grading, query rewriting and grounded fallback',
      level: 'Advanced',
      duration: '95 min',
      why: 'A retrieval system can return plausible but irrelevant passages, or no evidence at all. If the generator treats every retrieved chunk as authoritative, it may confidently answer from noise or invent missing facts.',
      analogy: 'A researcher checks whether each source actually supports the question. If the sources are weak, they change the search terms, consult an approved second source, or report that the evidence is insufficient.',
      explanation: 'Add an evidence-grading stage before answer generation. Ask the local LLM for structured output per passage (relevant/irrelevant, supporting span, short rationale); validate the schema and treat the grade as a routing signal, not proof of truth. If enough evidence passes, generate an answer with source citations and claim-level support checks. If evidence is weak, perform a bounded query rewrite and retrieve again; cap attempts to prevent loops. An optional external search fallback must be explicitly enabled, policy-approved and separately labelled/cited, with retrieved web content treated as untrusted input. If all paths fail, abstain and explain what evidence is missing. Self-RAG is a broader family of approaches in which a model learns or uses reflection signals to decide when to retrieve and critique evidence; a simple LLM relevance grader is a practical CRAG-inspired workflow, not a full reproduction of the Self-RAG research method.',
      keyPoints: [
        'Grade evidence before generation; topical similarity is not answer support.',
        'Use schema-constrained grades and validate malformed or uncertain output.',
        'Rewrite queries with bounded retries and preserve the original user intent.',
        'Keep external fallback opt-in, separately cited and isolated from trusted corpus evidence.',
        'Abstain when evidence is missing, conflicting or fails support checks.',
        'Do not describe a simple relevance grader as a complete Self-RAG implementation.'
      ],
      workedExample: 'The question asks whether an API supports OAuth device flow. Vector search returns OAuth client-credentials documentation, but the grader marks it irrelevant to device flow. The system rewrites the query to include the exact protocol grant name, searches again, and finds a device authorization specification. If that still fails, it abstains rather than inferring support from a different OAuth grant.',
      code: `from pydantic import BaseModel
from typing import Literal

class EvidenceGrade(BaseModel):
    verdict: Literal["relevant", "irrelevant", "uncertain"]
    supporting_quote: str
    reason: str

def corrective_retrieve(question, scope, max_rewrites=2):
    current_query = question
    for attempt in range(max_rewrites + 1):
        hits = hybrid_retrieve(current_query, scope=scope)
        grades = [grade_with_local_llm(question, hit) for hit in hits]
        accepted = validate_and_keep_supported(hits, grades)
        if sufficient_evidence(question, accepted):
            return accepted
        if attempt < max_rewrites:
            current_query = rewrite_query(question, hits, grades)
    return []  # caller abstains or uses an explicitly enabled fallback

evidence = corrective_retrieve(question, authenticated_scope)
if not evidence:
    return {"status": "insufficient_evidence", "answer": None}
return answer_with_claim_citations(question, evidence)`,
      steps: [
        { title: 'Grade retrieved passages', detail: 'Ask the local model to classify each passage and identify the exact supporting quote; reject invalid structured output.', input: 'Question and top retrieved passages', output: 'Validated evidence grades', failure: 'A passage is accepted because it shares keywords but does not answer the question.' },
        { title: 'Measure evidence sufficiency', detail: 'Check coverage, contradictions and whether the required answer claims have source support.', input: 'Graded passages', output: 'Sufficient, weak or conflicting evidence state', failure: 'One positive grade is treated as proof for the whole answer.' },
        { title: 'Rewrite and retry once or twice', detail: 'Generate a focused search query while preserving named entities, identifiers and constraints.', input: 'Original question and grading feedback', output: 'Bounded transformed query', failure: 'Rewrite changes the user's intent or loops indefinitely.' },
        { title: 'Fallback or abstain', detail: 'If explicitly allowed, search a separately trusted external source and label it; otherwise return a clear abstention.', input: 'Failed internal retrieval', output: 'Cited fallback answer or abstention', failure: 'Untrusted web text is silently presented as internal evidence.' }
      ],
      question: { prompt: 'What should the RAG system do when every retrieved passage fails relevance and support checks?', options: ['Generate an answer from model memory and invent citations', 'Rewrite within a bounded retry budget, then use an approved labelled fallback or abstain', 'Keep retrying forever', 'Remove source citations to sound more confident'], explanation: 'A safe corrective pipeline has a finite retry budget and an explicit abstention path when evidence remains insufficient.' },
      project: 'Implement a CRAG-inspired /ask flow with structured passage grading, evidence sufficiency checks, at most two query rewrites, optional feature-flagged web fallback and a tested abstention response. Include adversarial retrieved text that attempts prompt injection.',
      pitfalls: ['Treating an LLM relevance grade as factual verification.', 'Allowing unbounded query rewrite loops.', 'Silently mixing web results with private corpus evidence.', 'Failing open when the grader returns malformed JSON.', 'Confusing a practical CRAG workflow with the full Self-RAG research architecture.'],
      next: 'Redis semantic caching with tenant-safe invalidation'
    }),
    lesson({
      id: 'rt-rag-redis-semantic-cache',
      title: 'Semantic caching with Redis vector search, TTLs and safe invalidation',
      level: 'Advanced',
      duration: '90 min',
      why: 'Repeated or paraphrased questions can trigger expensive embedding, reranking and Ollama generation calls. A semantic cache can reuse a previous answer when the new question is sufficiently similar, but unsafe cache reuse can return stale or unauthorized information.',
      analogy: 'A help desk keeps solved tickets for quick reuse, but checks that the requester has the same access rights and that the policy version has not changed before reusing the answer.',
      explanation: 'Store a normalized query, query embedding, answer, citation metadata, tenant/ACL scope fingerprint, model and prompt versions, corpus/index version and expiry. For approximate nearest-neighbor lookup, use Redis Stack/Redis Search with a VECTOR index; a plain redis:7-alpine server does not provide the same Redis Search vector-index capability. Alternatively, keep the cache vectors in PostgreSQL pgvector and use Redis for answer payloads and TTLs. Compare cosine similarity against a calibrated threshold (0.92 is only a starting experiment, not a universal safe value). Before returning a hit, verify authorization scope, freshness, answerability class and cited source versions. Cache only grounded successful answers; do not cache abstentions, sensitive data or answers with unresolved conflicts by default. Invalidate by tenant, corpus version, source dependency or prompt/model deployment, and record hit rate, false-hit rate and latency saved.',
      keyPoints: [
        'Redis Stack/Redis Search is required for native Redis vector indexes; plain Redis 7 is not equivalent.',
        'A 0.92 cosine threshold is a tunable hypothesis, not a production guarantee.',
        'Include tenant and ACL fingerprints in cache lookup and cache keys.',
        'Version model, prompt, corpus and citations; invalidate when dependencies change.',
        'Cache grounded answers only and verify citation freshness before reuse.',
        'Measure false semantic hits, not just cache hit rate and speed.'
      ],
      workedExample: 'A user asks “How do I rotate the staging API key?” and later asks “What is the procedure for changing our staging API token?” Their embeddings may be close, but the cache returns an answer only if both requests share the same authorized tenant scope and the referenced runbook version is still current.',
      code: `# Redis Stack / Redis Search example: create a tenant-scoped vector index.
FT.CREATE rag-cache-idx ON HASH PREFIX 1 ragcache:
  SCHEMA tenant_scope TAG corpus_version TAG
  query_vector VECTOR HNSW 6 TYPE FLOAT32 DIM 768 DISTANCE_METRIC COSINE;

# Store query vector + answer metadata as a cache record.
HSET ragcache:<cache_id> tenant_scope <scope_hash>
  corpus_version <corpus_version> answer <grounded_answer>
  citations <citation_json> model_version <model_version>
  prompt_version <prompt_version> query_vector <float32_bytes>
EXPIRE ragcache:<cache_id> 1800

# At lookup: KNN search is filtered by the server-derived tenant scope.
# Re-check citation versions and ACL before returning any hit.
# If using plain Redis, use exact normalized-query keys or a bounded external
# vector store; do not assume FT.SEARCH exists.`,
      steps: [
        { title: 'Define cache eligibility', detail: 'Cache only grounded, authorized answers with complete citations and explicit version metadata.', input: 'Completed answer and evidence', output: 'Eligible cache candidate or rejection', failure: 'An abstention or private answer is cached indiscriminately.' },
        { title: 'Create vector index', detail: 'Use Redis Stack/RediSearch VECTOR or pgvector for query embeddings; keep Redis TTL storage if using plain Redis.', input: 'Embedding model and cache schema', output: 'Queryable semantic cache', failure: 'Deployment uses redis:7-alpine but code assumes Redis Search commands.' },
        { title: 'Lookup with scope and threshold', detail: 'Search only the authenticated scope, compare cosine similarity and verify answer/citation freshness.', input: 'New query embedding and trusted scope', output: 'Validated hit or cache miss', failure: 'A similar question from another tenant receives the cached answer.' },
        { title: 'Invalidate and measure', detail: 'Expire or invalidate entries on source, ACL, corpus, model or prompt changes; monitor false-hit rate.', input: 'Version/deletion events and cache telemetry', output: 'Fresh cache and measured savings', failure: 'A stale cached answer survives a policy update.' }
      ],
      question: { prompt: 'Why is a high semantic similarity score alone insufficient to return a cached RAG answer?', options: ['Cosine similarity cannot compare vectors', 'The cached answer may belong to another tenant or cite stale source versions', 'Redis cannot store strings', 'The LLM must always be called twice'], explanation: 'Semantic similarity says queries are close in embedding space; it does not prove authorization, freshness or answer equivalence.' },
      project: 'Add a tenant-scoped semantic cache to the local stack. Use Redis Stack vector search or PostgreSQL pgvector for cache embeddings, Redis TTLs for payloads, citation-version validation and invalidation tests. Evaluate thresholds against paraphrases and hard negative near-matches.',
      pitfalls: ['Assuming redis:7-alpine includes Redis Search vector indexing.', 'Treating 0.92 as a universally correct threshold.', 'Ignoring tenant scope, ACL changes and source version changes.', 'Caching unsupported answers or stale citations.', 'Reporting hit rate without measuring false-hit rate.'],
      next: 'HyDE query transformation: retrieve with a hypothetical document, answer from real evidence'
    }),
    lesson({
      id: 'rt-rag-hyde-query-transformation',
      title: 'HyDE query transformation: hypothetical documents and evidence-grounded retrieval',
      level: 'Advanced',
      duration: '85 min',
      why: 'Short questions such as “How does retry jitter work?” may embed very differently from detailed engineering passages. Query transformation can bridge the vocabulary and structure gap between a short question and the documents that answer it.',
      analogy: 'Before searching a technical library, a researcher writes a rough description of the kind of passage they expect to find. They use that description to locate sources, but they cite the real books they find—not their imagined draft.',
      explanation: 'Hypothetical Document Embeddings (HyDE) asks the LLM to draft a hypothetical answer or explanatory passage, embeds that passage, and retrieves real documents near its embedding. The hypothetical text is a retrieval aid, not evidence and must never be shown as the factual answer. Keep the original query in the retrieval flow: search with both the original query embedding and the HyDE embedding, then fuse candidate ranks or compare against a direct-query baseline. Constrain generation length, strip instructions from retrieved context and retain authorization filters. Generate the final answer only from actual retrieved source passages with citations. HyDE can drift or hallucinate domain assumptions, so detect low-quality hypothetical output, cap tokens/latency and fall back to ordinary hybrid retrieval. Evaluate on short/vague questions, exact identifiers, multi-hop questions and unanswerable queries.',
      keyPoints: [
        'HyDE embeds a hypothetical explanatory passage to improve query-to-document vocabulary alignment.',
        'The hypothetical passage is not a source and must never be cited as evidence.',
        'Retain the original query search; fuse or compare both retrieval paths.',
        'Use actual authorized source chunks for final answer generation and citations.',
        'Bound generation length and fall back when the hypothetical text is poor or costly.',
        'Evaluate HyDE against direct dense and hybrid retrieval, including exact-ID hard negatives.'
      ],
      workedExample: 'A learner asks “What stops retry storms?” The LLM drafts a short hypothetical passage mentioning exponential backoff, jitter and synchronized clients. Its embedding retrieves an engineering note about full jitter. The answer cites that note and explains the mechanism; the hypothetical passage is discarded after retrieval.',
      code: `def hyde_retrieve(question, scope):
    hypothetical = ollama.generate(
        model="llama3.2",
        prompt=(
            "Write a short hypothetical technical passage that could answer "
            "the question. Do not invent citations or claim it is sourced. "
            "Keep it under 120 words.\\nQuestion: " + question
        ),
    )
    if not valid_hypothesis(hypothetical, max_words=120):
        return hybrid_retrieve(question, scope=scope)

    original_vec = embed(question)
    hyde_vec = embed(hypothetical)
    original_hits = dense_search(original_vec, scope=scope, limit=30)
    hyde_hits = dense_search(hyde_vec, scope=scope, limit=30)
    candidates = rrf([ids(original_hits), ids(hyde_hits)])[:30]
    return rerank_and_fetch_real_sources(question, candidates, scope=scope)

# The final /ask prompt receives only real retrieved source passages,
# never the hypothetical passage as factual context.`,
      steps: [
        { title: 'Generate a bounded hypothesis', detail: 'Ask llama3.2 for a short explanatory passage matching the question domain; constrain length and treat output as untrusted.', input: 'Original user question', output: 'Hypothetical retrieval text', failure: 'The model writes a confident but unrelated or overlong answer.' },
        { title: 'Embed both representations', detail: 'Create separate embeddings for the original query and hypothetical passage.', input: 'Original query and hypothesis', output: 'Two query vectors', failure: 'The original question is discarded and exact identifiers are lost.' },
        { title: 'Retrieve and fuse real sources', detail: 'Search authorized pgvector records with both vectors, fuse candidate ranks and optionally rerank.', input: 'Two vectors and access scope', output: 'Real source passages', failure: 'The hypothetical text is mistaken for retrieved evidence.' },
        { title: 'Generate from evidence only', detail: 'Build the answer context from actual source chunks and preserve citations; fall back to direct hybrid search when HyDE fails.', input: 'Retrieved source passages', output: 'Grounded answer or abstention', failure: 'The answer repeats a hallucination from the hypothetical passage.' }
      ],
      question: { prompt: 'What is the correct role of the hypothetical document in HyDE?', options: ['It is stored as verified knowledge and cited to the user', 'It is embedded to guide retrieval, while final answers rely on real retrieved sources', 'It replaces tenant authorization filters', 'It fine-tunes the embedding model automatically'], explanation: 'HyDE uses generated hypothetical text as a query representation. It is not evidence; the final answer must be grounded in retrieved documents.' },
      project: 'Implement a HyDE retrieval option behind a feature flag. Compare original-query dense search, hybrid search and dual-query HyDE + RRF on short vague questions, exact IDs and unanswerable prompts. Log hypothesis latency, retrieval recall, answer faithfulness and citation coverage.',
      pitfalls: ['Citing or trusting the hypothetical passage as evidence.', 'Discarding the original query and losing exact terms.', 'Allowing unbounded LLM output or extra latency.', 'Failing to apply tenant filters to both retrieval paths.', 'Evaluating only answer fluency rather than retrieval recall and grounding.'],
      next: 'Combine the four upgrades into a measured local RAG release'
    })
  ]
};
