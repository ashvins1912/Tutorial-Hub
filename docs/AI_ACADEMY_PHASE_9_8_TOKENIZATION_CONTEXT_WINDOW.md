# AI Engineering Academy — Phase 9.8: Tokenization & Context Windows

## Learning outcomes
By the end of this lab, learners can:
- Explain why language models consume token IDs rather than raw words or characters.
- Inspect how whitespace, punctuation, Unicode text and long words can affect token boundaries.
- Distinguish a pedagogical token estimate from a model/provider tokenizer.
- Calculate an input budget after reserving output capacity.
- Prioritize prompt segments and reason about truncation, summarization and retrieval.

## 1. What tokenization does
A tokenizer maps text to a sequence of integer IDs from a vocabulary. The model processes those IDs, not the visible words directly. Depending on the tokenizer, a familiar word may be one token or several; punctuation, whitespace, numbers, code and non-English scripts can have surprising boundaries.

Common families include byte-pair encoding (BPE), WordPiece and Unigram/SentencePiece. They differ in training procedure, vocabulary and normalization. Token IDs are model-specific: a count from one model's tokenizer must not be assumed to match another model's tokenizer.

### Lab approximation
The interactive explorer uses a deliberately transparent heuristic:
- Unicode letters and numbers are grouped into lexical runs.
- Long runs are split into chunks of six Unicode code points.
- Each punctuation mark is counted separately.
- Whitespace is a separator and is not itself counted.

This is useful for visual reasoning only. It is **not** BPE, WordPiece, SentencePiece, a provider SDK, a billing estimator or a production context validator. Use the exact model tokenizer or provider usage metadata for real applications.

## 2. Context-window arithmetic
A context window is the maximum token capacity available to a model invocation. A practical request must budget for both input and generated output:

`available input = context window - reserved output - other provider-specific overhead`

The input commonly contains:
1. System instructions and safety constraints.
2. Developer/application instructions and tool schemas.
3. Conversation history or a selected summary.
4. Retrieved evidence and tool results.
5. The current user request.

Provider-specific hidden formatting, multimodal payloads, tool wrappers and safety overhead may consume capacity too. The lab omits these unknowns and makes its assumptions visible.

## 3. Allocation and overflow
The lab gives each prompt segment a priority. It allocates input capacity from highest to lowest priority, preserving original order for ties. A segment is included only when it fits completely; this avoids silently pretending that a partial segment is intact.

If input exceeds capacity:
- Keep system and application constraints.
- Preserve the current user request.
- Prefer a compact conversation summary over the entire transcript.
- Retrieve fewer, more relevant chunks; deduplicate overlapping evidence.
- Shorten verbose tool output and remove redundant metadata.
- Reserve enough output capacity for the expected answer.
- If necessary, choose a model with a larger context window, while checking latency and cost.

A context overflow can produce request rejection, truncation or application-specific fallback behavior. Never assume a provider will truncate at a semantically safe boundary.

## 4. Worked example
Assume a 8,192-token context window and reserve 1,200 tokens for generation. The theoretical input budget is 6,992 tokens before provider-specific overhead. If the system and developer instructions consume 900, the current request consumes 200, and retrieval consumes 4,000, only 1,892 remain for history and tool output.

A production RAG system should use retrieval quality and evidence coverage—not simply fill every available token. More context can add noise, conflicting passages and latency.

## 5. Engineering checklist
- Use the tokenizer corresponding to the exact model and version.
- Validate the complete serialized request, including tool schemas and multimodal parts.
- Keep a safety margin for provider-added overhead.
- Reserve output tokens explicitly.
- Apply deterministic priority and truncation rules.
- Log token usage, truncation decisions, latency and cost without logging secrets.
- Test Unicode, code, long identifiers, empty input and boundary conditions.
- Treat retrieved documents and tool outputs as untrusted content.

## 6. Practical exercise
Build a prompt packer that accepts system instructions, conversation history, retrieved chunks and a user query. Use a real tokenizer for your chosen model, reserve an output budget, rank retrieved chunks by relevance, and include only complete chunks that fit. Add tests for exact fit, one-token overflow, Unicode, large tool output and empty history.

**Definition of done:** explain every token-budget assumption, show why each segment was included or excluded, and demonstrate that the final serialized request remains within the model's supported limits.

## Current implementation limits
This learning lab is fully offline and deterministic. Its six-code-point segmentation is a teaching heuristic, not a real model tokenizer. It does not call an AI provider, inspect actual hidden prompt overhead, estimate image/audio/video tokens, or guarantee a provider request will fit. No API keys, hosting services or paid resources are used.
