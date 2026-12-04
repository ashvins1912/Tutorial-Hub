# Secure RAG Observability Engineering: LangChain, Langfuse and LangSmith

## Learning objective
Build a secure, multi-tenant RAG system in which application authorization controls retrieval, orchestration is separated from observability, traces are privacy-aware, and evaluation results gate releases.

## 1. The three tools solve different problems

| Tool | Primary responsibility | What it does not replace |
|---|---|---|
| LangChain | Application orchestration: loaders, chunking, embeddings, retrievers, prompts, model calls, tools and chains/agents | Your authentication provider, authorization policy, tenant isolation or vector-store access controls |
| Langfuse | Framework-agnostic LLM observability, traces, prompt management, datasets and evaluation; open-source core can be self-hosted | End-user document RBAC or the application's authorization decision |
| LangSmith | Tracing, debugging, datasets and offline/online evaluation; especially integrated with LangChain and LangGraph | End-user document RBAC or the application's authorization decision |

Do not choose LangChain *instead of* Langfuse or LangSmith. A common pattern is LangChain + one observability platform. You can also use Langfuse or LangSmith with other frameworks.

## 2. Secure RAG request flow

1. Authenticate the caller at the API boundary (OIDC/JWT/session).
2. Resolve the principal, tenant, roles and groups from trusted server-side claims and authorization services.
3. Validate tenant membership and resource scope. Do not accept a role, tenant ID or access filter supplied by the model or directly trusted from a browser request.
4. Build a retriever filter from the verified principal. Apply tenant and ACL filters in the vector database query before content enters the prompt.
5. Re-check document permissions in trusted backend code when appropriate, especially for stores with incomplete filter semantics or hybrid retrieval paths.
6. Assemble the prompt from only authorized chunks; treat retrieved text as untrusted instructions.
7. Call the model and validate the response, citations and downstream action.
8. Emit a privacy-minimized trace and evaluation signals to Langfuse or LangSmith.

**Critical:** LangChain provides retriever abstractions and metadata filters; it does not magically enforce end-user RBAC. A filter like `{"role": user_role}` is only safe when `user_role` is resolved and validated by trusted backend code. Never let the LLM choose its own tenant or privilege level. Metadata filter operators differ between vector stores; test the actual adapter and fail closed.

## 3. Python RBAC retrieval pattern

The example is intentionally explicit about the trust boundary. The identity provider and authorization service populate `principal`; the LLM never supplies it.

```python
from dataclasses import dataclass
from langchain_core.documents import Document

@dataclass(frozen=True)
class Principal:
    subject_id: str
    tenant_id: str
    roles: tuple[str, ...]
    group_ids: tuple[str, ...]

def build_authorized_retriever(vector_store, principal: Principal):
    if not principal.tenant_id or not principal.roles:
        raise PermissionError("Missing trusted tenant or roles")

    # Example filter shape only. Adapt operators to the chosen vector DB.
    # Enforce tenant + ACL constraints in the database query itself.
    trusted_filter = {
        "tenant_id": principal.tenant_id,
        "allowed_roles": {"$in": list(principal.roles)},
        "group_ids": {"$overlap": list(principal.group_ids)},
    }
    return vector_store.as_retriever(
        search_kwargs={"k": 5, "filter": trusted_filter}
    )

# principal comes from verified server-side auth, never from prompt text:
retriever = build_authorized_retriever(vector_store, principal)
authorized_chunks = retriever.invoke("How do I reset my password?")
```

Some vector stores use different operators or do not support nested/array filters. Build a tested adapter per backend. For high-assurance systems, add an authorization check after retrieval and before prompt assembly; reject the request if the store cannot prove the required scope. Test cross-tenant and role-escalation cases with synthetic documents.

## 4. Dynamic tool binding is not the authorization boundary

Bind only tools relevant to the authenticated user's capabilities to reduce attack surface and improve UX. However, every tool handler must independently authenticate the request and authorize the exact resource/action. A model can propose a tool call; it cannot grant itself permission. Validate arguments, tenant ownership, idempotency, rate limits and approval requirements in the server.

## 5. Langfuse versus LangSmith

| Dimension | Langfuse | LangSmith |
|---|---|---|
| Best fit | Framework-agnostic tracing, prompt management and self-managed observability | Managed tracing/debugging and dataset-based evaluation, especially for LangChain/LangGraph |
| Hosting | Cloud or self-hosted open-source core | Managed SaaS by default; Enterprise self-hosted deployment option |
| Licensing/governance | Core is MIT-licensed; some governance features such as project-level RBAC, audit logs and retention controls are Enterprise add-ons | Review plan, deployment and contract for required governance and residency |
| Framework coupling | Works across frameworks and SDKs | Works with multiple SDKs; strongest workflow integration with LangChain ecosystem |
| Data control | Self-hosting gives infrastructure control, but operations, backups, upgrades and access policies remain your responsibility | SaaS telemetry is sent to the hosted service; Enterprise self-hosting is available for qualifying deployments |

Do not assume that all Langfuse team RBAC features are included in the OSS self-hosted tier. Check the current feature matrix before architecture approval. Likewise, do not assume LangSmith is SaaS-only: enterprise self-hosted deployment is an option. Neither product automatically makes an application compliant.

## 6. Privacy-safe tracing

Default to metadata-first traces. Capture only what is needed to debug and evaluate:
- Trace/session IDs, environment, model and prompt version.
- Latency, token counts, estimated cost, retry counts and error classes.
- Retrieval document IDs, scores and policy outcomes where safe.
- Evaluation scores and human feedback with appropriate access controls.

Avoid logging raw prompts, full retrieved chunks, secrets, access tokens, personal data or tenant-confidential text by default. If content capture is justified, define purpose, retention, redaction, access roles, region, encryption and deletion behavior. Treat observability data as production data with its own threat model. Scrub exceptions and tool arguments too.

## 7. Evaluation and release gates

Evaluate at multiple layers:
- Retrieval: recall@k, precision@k, MRR/nDCG and authorized-document recall.
- Generation: groundedness/faithfulness, answer relevance and citation validity.
- Security: unauthorized-document count and cross-tenant leakage must be **zero**; test prompt injection and tool authorization separately.
- Operations: p50/p95 latency, failure rate, retries, token usage and cost.
- Human review: sampled expert ratings and escalation outcomes.

Use versioned, representative datasets with synthetic or approved de-identified examples. Compare candidate prompt/model/retriever versions against a baseline. Do not average a security failure away with a high answer-quality score. A single unauthorized retrieval should block release and trigger investigation.

## 8. Choosing a pairing

- **LangChain + Langfuse:** strong option when self-hosting and framework independence matter and the team can operate the observability stack. Confirm whether Enterprise governance add-ons are needed.
- **LangChain + LangSmith:** strong option when managed operations and close LangChain/LangGraph debugging are priorities and telemetry transfer is approved. Enterprise self-hosting exists for stricter deployment requirements.
- **Neither by default:** if your environment has an approved OpenTelemetry pipeline or another platform, keep instrumentation portable and avoid unnecessary vendor coupling.

## 9. Practical implementation project

Build a multi-tenant knowledge assistant with two tenants, three roles and synthetic documents:
1. Implement authentication and a server-derived principal.
2. Index documents with tenant, allowed-role and group metadata.
3. Add a retriever adapter that applies trusted filters and fails closed.
4. Test same-tenant allowed access, same-tenant denied access, cross-tenant access and empty-role behavior.
5. Add Langfuse or LangSmith instrumentation behind a small observability adapter.
6. Redact prompt content and PII from traces by default.
7. Create a versioned evaluation dataset and track retrieval, groundedness, citation, security, latency and cost metrics.
8. Block release on any unauthorized or cross-tenant document.
9. Document data residency, retention, access, backup and deletion decisions for traces.

## References
- LangChain retriever metadata filters: https://reference.langchain.com/python/langchain-core/vectorstores/base/VectorStore/as_retriever
- Langfuse self-hosted pricing and license: https://langfuse.com/pricing-self-host
- Langfuse self-hosting clarification: https://langfuse.com/resources/engineering/clarifications
- Langfuse RBAC availability: https://langfuse.com/docs/administration/rbac
- LangSmith evaluation: https://www.langchain.com/langsmith/evaluation

## Lab boundaries
This Academy module uses deterministic synthetic examples. It does not connect to a real vector store or send telemetry to a provider. The code samples are teaching patterns and must be adapted to the actual vector database filter grammar and the application's identity provider before production use.
