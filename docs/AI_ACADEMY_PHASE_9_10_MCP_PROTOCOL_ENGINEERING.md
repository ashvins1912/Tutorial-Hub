# AI Academy Phase 9.10 — MCP Protocol Engineering Lab

## Outcome
Understand the Model Context Protocol as a client/server protocol built on JSON-RPC 2.0. Learners trace initialization, version negotiation, capability discovery, notifications, tool listing, tool invocation, transport choices and security boundaries.

## Lifecycle
1. Client sends `initialize` with protocol version, client capabilities and client identity.
2. Server negotiates a supported protocol version and returns server capabilities and server identity.
3. Client sends `notifications/initialized`; it has no request ID and receives no response.
4. Client discovers tools/resources/prompts only when the server advertises the relevant capability.
5. Client invokes a tool with `tools/call`; server validates arguments and authorization before execution.
6. Client handles structured results and errors, preserving request IDs for correlation.

## JSON-RPC rules
- Every message uses `jsonrpc: "2.0"`.
- Requests have an ID and method; responses preserve that ID and contain either result or error.
- Notifications have no ID and must not produce a response.
- Common errors include -32600 invalid request, -32601 method not found, -32602 invalid params and -32603 internal error. Application-specific errors may use a server-defined range.
- Do not assume that a valid JSON-RPC envelope means the operation is authorized.

## Capabilities and transports
Capabilities are negotiated during initialization. Do not call a method just because its name is known; discover the server capability and supported surface first. stdio is useful for local process communication. Streamable HTTP supports remote/networked deployments and requires careful origin, authentication and session handling. Transport does not replace protocol-level authorization.

## Production security checklist
- Authenticate the client and authorize each tool/resource operation on the server.
- Validate input against strict schemas; reject unknown fields and oversized payloads.
- Keep provider credentials and secrets on the server; never expose them in prompts or tool output.
- Validate HTTP Origin and protect against DNS rebinding where applicable.
- Treat resource contents, tool outputs and retrieved documents as untrusted; defend against prompt injection.
- Require explicit user approval for consequential actions and log auditable decisions.
- Apply timeouts, output limits, rate limits, cancellation and safe error handling.
- Never infer tenant/user identity from tool arguments supplied by the model; derive it from the authenticated request context.

## Lab scope
The interactive lab is a deterministic offline simulator. It demonstrates version negotiation, capability discovery, notifications, request ID correlation, tool schemas, permission denial and invalid arguments. It does not connect to external MCP servers, spawn processes, access files, or perform network calls.

## Practical assignment
Design a small MCP server exposing one read-only search tool and one state-changing tool. Document initialization, advertised capabilities, JSON-RPC messages, schemas, authorization rules, confirmation requirements, error handling and transport threat model. Add tests for malformed envelopes, unsupported versions, unknown methods, missing IDs, invalid arguments, denied permissions and notification semantics.

## Completion criteria
- Explain the initialize → initialized notification → discovery → tool call sequence.
- Distinguish requests, responses and notifications.
- Explain why capability discovery and authorization are separate.
- Demonstrate how request IDs correlate responses.
- Identify at least five production security controls.
