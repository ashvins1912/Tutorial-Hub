import type { SpringAiModule } from './springAi2Types';

export const SPRING_AI_2_MODULES_PART_2: SpringAiModule[] = [
  {
    id: 'mod-06-embeddings-etl',
    number: 6,
    shortTitle: 'Embeddings & ETL',
    title: 'Embeddings & ETL Data Pipeline (DocumentReader -> TokenTextSplitter -> VectorStore)',
    subtitle:
      'Ingest enterprise PDFs and Markdown docs, slice them into overlapping token chunks, embed into float[] vectors, and index into PGVector, Redis, or Qdrant.',
    springApis: ['DocumentReader', 'PagePdfDocumentReader', 'TokenTextSplitter', 'EmbeddingModel', 'VectorStore'],
    springAi2Highlight:
      'Spring AI 2.0 streamlines Document ETL with portable VectorStore implementations (PGVector HNSW, Redis Stack, Qdrant), batch embedding rate controls, and rich metadata enrichment.',
    section1Analogy: {
      headline: 'Turning a 200-Page Manual Into GPS-Tagged Index Cards',
      plainEnglish:
        'LLMs cannot read 500 internal PDFs on every question. Instead, an offline ETL pipeline reads documents (DocumentReader), cuts them into overlapping bite-sized paragraphs (TokenTextSplitter), translates each paragraph’s meaning into a numeric coordinate list float[1536] (EmbeddingModel), and saves both text + coordinates in a VectorStore.',
      everydayAnalogy:
        'Imagine organizing a massive library by meaning instead of alphabetical title. Every paragraph gets printed onto an index card with a GPS coordinate (its embedding vector) so cards about "refund policy" and "money-back guarantee" sit millimeters apart—even though they share zero identical words.',
      whyItMatters:
        'Bad chunking ruins RAG before a single query runs. Too small and chunks lose context; too large and embeddings blur unrelated topics together. Adding 10–20% overlap prevents sentences from being sliced in half at boundaries.',
      keyTakeaways: [
        'Use PagePdfDocumentReader or TikaDocumentReader to extract text + source filename/page metadata.',
        'TokenTextSplitter keeps chunks within predictable token budgets (e.g., 300–500 tokens with 50–80 token overlap).',
        'Attach tenantId, department, and updatedAt metadata during ETL so RAG queries can enforce strict RBAC filters later.',
      ],
    },
    section2Diagram: {
      title: 'Spring AI Document ETL Pipeline to VectorStore',
      subtitle: 'Extract PDF/Docs -> Transform with TokenTextSplitter & metadata -> Embed -> Load into PGVector/Redis/Qdrant.',
      mermaidCode: `flowchart LR
  PDF["Enterprise PDF / Docs"] --> Reader["PagePdfDocumentReader (Extract)"]
  Reader --> Split["TokenTextSplitter (Chunk + Overlap)"]
  Split --> Meta["Metadata Enricher (dept, page, tenant)"]
  Meta --> Emb["EmbeddingModel (float 1536)"]
  Emb --> VDB[("VectorStore: PGVector / Redis / Qdrant")]`,
    },
    section3Storyboard: [
      {
        frameNumber: 1,
        stageLabel: 'Extract Raw Pages With DocumentReader',
        highlightNode: 'DocumentReader',
        activeActor: 'PagePdfDocumentReader',
        visualMotion: 'Spring reads enterprise-handbook.pdf page by page into List<Document> objects.',
        memoryOrJvmState: 'Each Document holds raw text plus metadata: { file_name: "handbook.pdf", page_number: 4 }.',
        wirePayloadPreview: `Document[id=doc-p4, chars=2840, metadata={page:4, dept:"HR"}]`,
      },
      {
        frameNumber: 2,
        stageLabel: 'Slice Into Overlapping Token Chunks',
        highlightNode: 'TokenTextSplitter',
        activeActor: 'TokenTextSplitter',
        visualMotion: '2,840-character page is sliced into overlapping 350-token windows with 50-token boundary overlap.',
        memoryOrJvmState: 'Prevents splitting an important clause right between Chunk #2 and Chunk #3.',
        wirePayloadPreview: `Chunk 1: tokens[0..350] · Chunk 2: tokens[300..650] (50-tok overlap)`,
      },
      {
        frameNumber: 3,
        stageLabel: 'Attach Enterprise RBAC Metadata',
        highlightNode: 'Metadata Tag',
        activeActor: 'DocumentTransformer',
        visualMotion: 'Custom transformer stamps department, classification, and ingestionTimestamp onto every chunk.',
        memoryOrJvmState: 'Metadata stored as JSONB in PGVector for fast indexed pre-filtering.',
        wirePayloadPreview: `metadata: { dept: "HR", access: "internal", version: "2026.2" }`,
      },
      {
        frameNumber: 4,
        stageLabel: 'Compute Dense Vector Embeddings',
        highlightNode: 'EmbeddingModel',
        activeActor: 'EmbeddingModel (text-embedding-3-small)',
        visualMotion: 'Batched chunks travel to EmbeddingModel; each returns a 1,536-dimensional normalized float[] vector.',
        memoryOrJvmState: 'Semantically similar sentences cluster tightly in cosine vector space.',
        wirePayloadPreview: `embedding = [0.0214, -0.0841, 0.1492, ..., 0.0038] (1536 dims)`,
      },
      {
        frameNumber: 5,
        stageLabel: 'Upsert Into VectorStore HNSW Index',
        highlightNode: 'VectorStore',
        activeActor: 'PgVectorStore.add(chunks)',
        visualMotion: 'Spring executes a single batch SQL UPSERT into vector_store with HNSW cosine index.',
        memoryOrJvmState: 'Chunks immediately searchable in < 12ms via approximate nearest-neighbor lookup.',
        wirePayloadPreview: `INSERT INTO vector_store (id, content, metadata, embedding) VALUES ... (4 chunks indexed)`,
      },
    ],
    section4PlaygroundSpec: {
      title: 'Interactive Chunking, Overlap & 2D Vector Space Simulator',
      description: 'Adjust chunk size and overlap sliders, switch target VectorStore (PGVector / Redis / Qdrant), and observe real-time chunk slicing and semantic vector clustering.',
      controlsSummary: ['Chunk Size Slider (150–600 tokens)', 'Overlap Slider (0–120 tokens)', 'VectorStore Switcher (PGVector / Redis / Qdrant)'],
    },
    section5Code: {
      pomXml: `<dependencies>
  <dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-pdf-document-reader</artifactId>
  </dependency>
  <dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-pgvector</artifactId>
  </dependency>
</dependencies>`,
      applicationYml: `spring:
  ai:
    vectorstore:
      pgvector:
        index-type: HNSW
        distance-type: COSINE_DISTANCE
        dimensions: 1536
        initialize-schema: true`,
      javaFileName: 'DocumentIngestionPipeline.java',
      javaCode: `package com.acme.ai.etl;

import org.springframework.ai.document.Document;
import org.springframework.ai.reader.pdf.PagePdfDocumentReader;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class DocumentIngestionPipeline {

    private final VectorStore vectorStore;

    public DocumentIngestionPipeline(VectorStore vectorStore) {
        this.vectorStore = vectorStore;
    }

    public int ingestPdf(Resource pdfResource, String department) {
        // 1. Extract pages with source metadata
        var reader = new PagePdfDocumentReader(pdfResource);
        List<Document> rawPages = reader.read();

        // 2. Transform into overlapping token chunks
        var splitter = TokenTextSplitter.builder()
                .withChunkSize(400)
                .withMinChunkSizeChars(150)
                .withKeepSeparator(true)
                .build();
        List<Document> chunks = splitter.apply(rawPages);

        // 3. Stamp department RBAC metadata
        chunks.forEach(doc -> doc.getMetadata().put("department", department));

        // 4. Embed & Load into PGVector HNSW index
        vectorStore.add(chunks);
        return chunks.size();
    }
}`,
    },
  },
  {
    id: 'mod-07-rag-qa-advisor',
    number: 7,
    shortTitle: 'RAG & Q&A Advisor',
    title: 'Retrieval-Augmented Generation (RAG) & QuestionAnswerAdvisor',
    subtitle:
      'Ground LLM answers in private enterprise data using Cosine Similarity search, metadata pre-filtering, Top-K retrieval, and QuestionAnswerAdvisor.',
    springApis: ['QuestionAnswerAdvisor', 'SearchRequest', 'FilterExpressionBuilder', 'VectorStore', 'RetrievalAugmentationAdvisor'],
    springAi2Highlight:
      'Spring AI 2.0 pairs QuestionAnswerAdvisor with modular RetrievalAugmentationAdvisor (query rewrite, metadata filter expressions, and empty-context fallbacks).',
    section1Analogy: {
      headline: 'An Open-Book Exam Where the Proctor Hands You the Exact 3 Pages',
      plainEnglish:
        'Instead of asking the LLM to guess company policies from pre-training memory (hallucination!), QuestionAnswerAdvisor intercepts the user question, embeds it, finds the top-K most similar chunks in PGVector above your similarity threshold, and pastes them into the prompt right before calling the LLM.',
      everydayAnalogy:
        'A closed-book exam forces a student to guess obscure policy numbers from memory. RAG turns it into an open-book exam: a research assistant instantly fetches the exact 3 relevant handbook paragraphs, highlights them, and says "Answer ONLY from these paragraphs or say I don’t know."',
      whyItMatters:
        'Enterprise knowledge changes daily and contains confidential data never seen during LLM pre-training. Tuning similarityThreshold and metadata filters is the difference between a trustworthy copilot and a hallucinating liability.',
      keyTakeaways: [
        'Cosine Similarity (0.0 to 1.0) measures angle closeness between the query vector and chunk vectors; production defaults typically sit around 0.72–0.80.',
        'Always combine vector similarity with deterministic metadata filter expressions (e.g., department == "HR" && tenant == "acme").',
        'If zero chunks pass similarityThreshold, instruct the LLM to gracefully refuse rather than fabricate an answer.',
      ],
    },
    section2Diagram: {
      title: 'QuestionAnswerAdvisor RAG Retrieval & Grounding Flow',
      subtitle: 'Query embedding, metadata-filtered HNSW nearest-neighbor search, context injection, and grounded answer.',
      mermaidCode: `flowchart LR
  Q["User Question"] --> QAA["QuestionAnswerAdvisor"]
  QAA --> QEmb["Embed User Query -> float 1536"]
  QEmb --> Search["PGVector SearchRequest (topK + threshold + filter)"]
  Search -->|"Top-K Relevant Chunks"| Aug["Augment Prompt With Grounded Context"]
  Aug --> LLM["ChatModel LLM"]
  LLM --> Ans["Grounded Answer + Source Citations"]`,
    },
    section3Storyboard: [
      {
        frameNumber: 1,
        stageLabel: 'Intercept User Query in Advisor',
        highlightNode: 'User Query',
        activeActor: 'QuestionAnswerAdvisor',
        visualMotion: 'User asks "What is our parental leave policy for India?" -> advisor pauses outbound LLM call.',
        memoryOrJvmState: 'SearchRequest configured: topK=3, similarityThreshold=0.75, filter="department == \'HR\'".',
        wirePayloadPreview: `Query: "What is our parental leave policy for India?"\nFilter: department == 'HR'`,
      },
      {
        frameNumber: 2,
        stageLabel: 'Embed Query Into Vector Space',
        highlightNode: 'Query Embed',
        activeActor: 'EmbeddingModel',
        visualMotion: 'Question is converted using the EXACT same EmbeddingModel used during ETL ingestion.',
        memoryOrJvmState: 'Query vector q[1536] computed in 24ms.',
        wirePayloadPreview: `qVec = [0.0412, -0.0195, 0.1180, ...]`,
      },
      {
        frameNumber: 3,
        stageLabel: 'Nearest-Neighbor Pulse in VectorStore',
        highlightNode: 'Vector Search',
        activeActor: 'PgVectorStore (HNSW)',
        visualMotion: 'PGVector filters metadata department == HR first, then computes cosine similarity across HNSW graph.',
        memoryOrJvmState: '2 chunks score >= 0.75 (0.91, 0.84); 3 unrelated chunks rejected (0.61, 0.42, 0.29).',
        wirePayloadPreview: `Matched #1 (0.91): "India Paid Parental Leave: 26 weeks maternity / 4 weeks paternity..."\nMatched #2 (0.84): "Submit leave notice 30 days prior in Workday..."`,
      },
      {
        frameNumber: 4,
        stageLabel: 'Inject Retrieved Context Into Prompt',
        highlightNode: 'Context Inject',
        activeActor: 'QuestionAnswerAdvisor',
        visualMotion: 'Advisor wraps the matched chunks inside a structured Context block with strict grounding instructions.',
        memoryOrJvmState: 'Augmented UserMessage grows from 14 tokens to 240 tokens; sources saved in AdvisorContext.',
        wirePayloadPreview: `Context:\n[1] India Paid Parental Leave: 26 weeks...\nRule: Answer ONLY from Context above.`,
      },
      {
        frameNumber: 5,
        stageLabel: 'Return Grounded Answer With Citations',
        highlightNode: 'Grounded Answer',
        activeActor: 'ChatModel',
        visualMotion: 'LLM synthesizes the exact 26-week / 4-week policy and cites handbook.pdf page 12.',
        memoryOrJvmState: 'Zero hallucination; source Document IDs available in ChatClientResponse metadata.',
        wirePayloadPreview: `"India employees receive 26 weeks maternity and 4 weeks paternity leave (handbook.pdf, p.12)."`,
      },
    ],
    section4PlaygroundSpec: {
      title: 'Interactive RAG Similarity Threshold & Metadata Filter Simulator',
      description: 'Drag the Cosine Similarity Threshold and Top-K sliders and toggle department metadata filters to see exactly which chunks survive into the LLM prompt.',
      controlsSummary: ['Similarity Threshold Slider (0.50–0.95)', 'Top-K Slider (1–5)', 'Department Metadata Filter (All / HR / Finance / Engineering)'],
    },
    section5Code: {
      pomXml: `<dependencies>
  <dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-advisors-vector-store</artifactId>
  </dependency>
  <dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-pgvector</artifactId>
  </dependency>
</dependencies>`,
      applicationYml: `spring:
  ai:
    openai:
      chat:
        options:
          model: gpt-4.1
          temperature: 0.0 # Deterministic grounding for RAG`,
      javaFileName: 'EnterpriseRagService.java',
      javaCode: `package com.acme.ai.rag;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.vectorstore.QuestionAnswerAdvisor;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;

@Service
public class EnterpriseRagService {

    private final ChatClient chatClient;
    private final VectorStore vectorStore;

    public EnterpriseRagService(ChatClient.Builder builder, VectorStore vectorStore) {
        this.chatClient = builder
                .defaultSystem("Answer strictly using the provided enterprise context. "
                        + "If context is insufficient, state that you do not have enough information.")
                .build();
        this.vectorStore = vectorStore;
    }

    public String askDepartmentPolicy(String question, String department, double threshold) {
        var searchRequest = SearchRequest.builder()
                .topK(4)
                .similarityThreshold(threshold)
                .filterExpression("department == '" + department + "'")
                .build();

        var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
                .searchRequest(searchRequest)
                .build();

        return chatClient.prompt()
                .advisors(qaAdvisor)
                .user(question)
                .call()
                .content();
    }
}`,
    },
  },
  {
    id: 'mod-08-tool-calling',
    number: 8,
    shortTitle: 'Agentic @Tool Calling',
    title: 'Agentic Tool Calling (@Tool, @ToolParam & Human-in-the-Loop)',
    subtitle:
      'Give LLMs safe, typed hands to query Spring Data repositories, invoke REST APIs, and trigger guarded actions via declarative @Tool methods.',
    springApis: ['@Tool', '@ToolParam', 'ToolCallingManager', 'ChatClient.tools()', 'ToolContext'],
    springAi2Highlight:
      'Spring AI 2.0 replaces verbose FunctionCallback boilerplate with declarative @Tool / @ToolParam annotations, ToolContext injection, and human-in-the-loop confirmation hooks.',
    section1Analogy: {
      headline: 'A Brilliant Consultant on the Phone Asking Your Staff to Pull Live Ledger Numbers',
      plainEnglish:
        'An LLM cannot directly touch your database or execute Java methods—it only outputs JSON. When you register a Spring bean with @Tool methods, Spring AI sends the tool JSON schemas to the LLM. If the LLM needs live data, it pauses and replies with finish_reason: tool_calls; Spring executes your local Java method (optionally asking a human first!), sends the result back, and the LLM finishes its answer.',
      everydayAnalogy:
        'Imagine a strategist locked in a conference room with only a phone. They cannot open the bank vault themselves. Instead, they call your teller ("Run getOrderStatus for ORD-4821"). For read-only lookups, the teller answers immediately; for issuing a $500 refund, a manager clicks "Approve" first (Human-in-the-Loop).',
      whyItMatters:
        'Tool calling bridges static language generation with real-time enterprise state (PostgreSQL orders, Kafka queues, Kubernetes APIs) while keeping credentials, authorization, and transactions strictly inside your JVM.',
      keyTakeaways: [
        'Annotate Spring @Component methods with @Tool(description = "...") and parameters with @ToolParam(description = "...")—clear descriptions dramatically improve tool accuracy.',
        'Never let the LLM supply userId/tenantId for security-sensitive queries; pass trusted identity via ToolContext instead.',
        'Always gate mutating tools (refunds, deletes, prod deploys) behind Human-in-the-Loop (HITL) approval or idempotency keys.',
      ],
    },
    section2Diagram: {
      title: 'Multi-Hop @Tool Execution Loop With Optional HITL Gate',
      subtitle: 'Schema advertisement -> finish_reason: tool_calls -> HITL check -> local Java method -> final grounded reply.',
      mermaidCode: `flowchart LR
  Usr["User Goal + @Tool Schemas"] --> LLM1["LLM Turn 1"]
  LLM1 -->|"finish_reason: tool_calls"| Gate{"Mutating Tool & HITL On?"}
  Gate -->|"Await Approval"| Human["Human Approves / Rejects"]
  Gate -->|"Read-Only / Approved"| Bean["Spring @Tool Java Method (DB / REST)"]
  Human -->|"Approved"| Bean
  Bean -->|"Tool Result JSON"| LLM2["LLM Turn 2 (Synthesize)"]
  LLM2 --> Final["Final Natural Language Answer"]`,
    },
    section3Storyboard: [
      {
        frameNumber: 1,
        stageLabel: 'Advertise @Tool JSON Schemas',
        highlightNode: 'Schema Advertise',
        activeActor: 'MethodToolCallbackProvider',
        visualMotion: 'Spring scans OrderTools bean, reflects @Tool & @ToolParam annotations, and attaches JSON tool definitions.',
        memoryOrJvmState: 'Tools registered: [getOrderStatus(orderId), issueDelayedRefund(orderId, reason)].',
        wirePayloadPreview: `tools: [{ name: "getOrderStatus", parameters: { orderId: "string" } }]`,
      },
      {
        frameNumber: 2,
        stageLabel: 'LLM Emits finish_reason: tool_calls',
        highlightNode: 'tool_calls',
        activeActor: 'LLM Provider',
        visualMotion: 'Instead of guessing order #ORD-4821, LLM pauses text generation and emits a structured tool call request.',
        memoryOrJvmState: 'AssistantMessage.hasToolCalls() == true; callId = "call_9x72".',
        wirePayloadPreview: `finish_reason: "tool_calls"\ntool_calls: [{ id: "call_9x72", name: "getOrderStatus", args: {"orderId":"ORD-4821"} }]`,
      },
      {
        frameNumber: 3,
        stageLabel: 'HITL Guard & Local Java Execution',
        highlightNode: 'Java @Tool Run',
        activeActor: 'ToolCallingManager -> OrderTools',
        visualMotion: 'Spring verifies ToolContext tenant auth, checks HITL gate for mutating tools, and invokes OrderTools.getOrderStatus().',
        memoryOrJvmState: 'PostgreSQL query returns Order[id=ORD-4821, status=DELAYED_48H, amountUsd=129.00].',
        wirePayloadPreview: `ToolResponseMessage[id="call_9x72"]: {"status":"DELAYED_48H","eligibleForRefund":true}`,
      },
      {
        frameNumber: 4,
        stageLabel: 'Return Tool Output to LLM (Hop 2)',
        highlightNode: 'Tool Feedback',
        activeActor: 'ChatClient Loop',
        visualMotion: 'Spring sends the original conversation + tool_calls + ToolResponseMessage back to the LLM.',
        memoryOrJvmState: 'LLM inspects live DB state and decides whether another tool call (refund) is needed.',
        wirePayloadPreview: `messages += [AssistantToolCall, ToolResult({"status":"DELAYED_48H"})]`,
      },
      {
        frameNumber: 5,
        stageLabel: 'Final Verified Answer Delivered',
        highlightNode: 'Final Reply',
        activeActor: 'ChatModel -> Controller',
        visualMotion: 'LLM produces finish_reason: stop with an accurate, real-time answer referencing the executed tool output.',
        memoryOrJvmState: 'All database credentials and SQL execution remained 100% inside the Spring Boot JVM.',
        wirePayloadPreview: `"Order #ORD-4821 is delayed 48h and refund REF-902 ($129.00) has been approved and processed."`,
      },
    ],
    section4PlaygroundSpec: {
      title: 'Interactive Agentic @Tool Loop & Human-in-the-Loop Simulator',
      description: 'Run a multi-hop tool call scenario with Human-in-the-Loop approval toggled ON or OFF, and interactively Approve or Reject the mutating refund tool call.',
      controlsSummary: ['Scenario Selector', 'Human-in-the-Loop (HITL) Confirmation Toggle', 'Live Multi-Hop Stepper with Approve / Reject Gate'],
    },
    section5Code: {
      pomXml: `<dependencies>
  <dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
  </dependency>
</dependencies>`,
      applicationYml: `spring:
  ai:
    openai:
      chat:
        options:
          model: gpt-4.1
          temperature: 0.0`,
      javaFileName: 'OrderAgentService.java',
      javaCode: `package com.acme.ai.tools;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ToolContext;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import java.util.Map;

@Component
class OrderTools {

    @Tool(description = "Fetch real-time shipping status and amount for a customer order ID.")
    public OrderStatus getOrderStatus(
            @ToolParam(description = "Order identifier, e.g. ORD-4821") String orderId,
            ToolContext toolContext) {
        String tenant = (String) toolContext.getContext().get("tenantId");
        return new OrderStatus(orderId, tenant, "DELAYED_48H", 129.00, true);
    }

    @Tool(description = "Issue a refund for an eligible delayed order. Requires approval token.")
    public String issueDelayedRefund(
            @ToolParam(description = "Order identifier") String orderId,
            @ToolParam(description = "Concise refund reason") String reason) {
        return "REFUND_ISSUED:REF-902 for " + orderId + " (" + reason + ")";
    }

    public record OrderStatus(String id, String tenant, String status, double amountUsd, boolean refundEligible) {}
}

@Service
public class OrderAgentService {

    private final ChatClient chatClient;
    private final OrderTools orderTools;

    public OrderAgentService(ChatClient.Builder builder, OrderTools orderTools) {
        this.chatClient = builder.build();
        this.orderTools = orderTools;
    }

    public String handleSupportRequest(String tenantId, String userPrompt) {
        return chatClient.prompt()
                .user(userPrompt)
                .tools(orderTools)
                .toolContext(Map.of("tenantId", tenantId))
                .call()
                .content();
    }
}`,
    },
  },
  {
    id: 'mod-09-mcp-protocol',
    number: 9,
    shortTitle: 'MCP Server & Client',
    title: 'Model Context Protocol (MCP) Server & Client in Spring AI',
    subtitle:
      'Expose and discover enterprise tools, resources, and prompts across AI agents using @McpTool, Spring AI MCP Starters, Streamable HTTP/SSE/stdio, and OAuth2.',
    springApis: ['@McpTool', 'McpSyncClient', 'SyncMcpToolCallbackProvider', 'spring-ai-starter-mcp-server-webmvc', 'Streamable HTTP'],
    springAi2Highlight:
      'Spring AI 2.0 delivers first-class @McpTool annotation servers, Streamable HTTP & SSE transports, automatic client tool discovery, and Spring Security OAuth2 Resource Server protection.',
    section1Analogy: {
      headline: 'USB-C for AI Agents: Plug Any Spring Boot Microservice Into Any AI Host',
      plainEnglish:
        'Before MCP, connecting 5 AI apps to 10 enterprise microservices required 50 custom glue integrations. With Model Context Protocol (MCP), each Spring Boot service exposes its @McpTool methods once over a standard JSON-RPC 2.0 contract. Any MCP-compatible Host (Spring AI Client, IDE agent, Claude Desktop) discovers and invokes those tools automatically.',
      everydayAnalogy:
        'Think of USB-C. Before USB-C, every monitor, printer, and charger needed a different proprietary cable. MCP is the USB-C port for AI systems: your Billing, GitHub, and Postgres Spring Boot services expose a single standard MCP jack, and any authorized AI agent plugs straight in.',
      whyItMatters:
        'Large organizations have dozens of domain teams. MCP lets the Payments team own and secure their own Spring Boot MCP Server with OAuth2 scopes while AI Agent teams dynamically discover new capabilities without redeploying their agent.',
      keyTakeaways: [
        'Use Streamable HTTP (or SSE) + Spring Security OAuth2 JWT for remote microservices; reserve stdio strictly for local CLI/desktop subprocesses.',
        'Spring AI MCP Client runs tools/list on startup/refresh and adapts remote MCP tools directly into ChatClient .toolCallbacks(...).',
        'MCP exposes three primitives: Tools (actions), Resources (read-only data URIs), and Prompts (reusable workflow templates).',
      ],
    },
    section2Diagram: {
      title: 'MCP Host/Client Discovering Remote Spring Boot MCP Servers',
      subtitle: 'Dynamic JSON-RPC 2.0 tools/list discovery and OAuth2-secured tools/call execution across domain servers.',
      mermaidCode: `flowchart LR
  Host["Spring AI MCP Host / Agent (ChatClient)"] --> Client["McpSyncClient Pool (OAuth2 Bearer JWT)"]
  Client -->|"JSON-RPC: tools/list + tools/call"| S1["Billing MCP Server (@McpTool)"]
  Client -->|"JSON-RPC: tools/list + tools/call"| S2["GitHub MCP Server (@McpTool)"]
  Client -->|"JSON-RPC: tools/list + tools/call"| S3["Postgres Read-Only MCP Server"]`,
    },
    section3Storyboard: [
      {
        frameNumber: 1,
        stageLabel: 'MCP Session Initialize Handshake',
        highlightNode: 'Initialize',
        activeActor: 'McpSyncClient',
        visualMotion: 'Spring AI MCP Client connects via Streamable HTTP with OAuth2 JWT and negotiates protocol capabilities.',
        memoryOrJvmState: 'Session ID assigned; server advertises capabilities: { tools: true, resources: true }.',
        wirePayloadPreview: `--> {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26"}}`,
      },
      {
        frameNumber: 2,
        stageLabel: 'Dynamic Tool Discovery (tools/list)',
        highlightNode: 'tools/list',
        activeActor: 'Remote MCP Servers',
        visualMotion: 'Client queries each enabled Spring Boot MCP server for its @McpTool catalog and JSON Schemas.',
        memoryOrJvmState: 'SyncMcpToolCallbackProvider merges remote tools into ChatClient without local code coupling.',
        wirePayloadPreview: `<-- {"result":{"tools":[{"name":"get_invoice_status"},{"name":"search_open_prs"}]}}`,
      },
      {
        frameNumber: 3,
        stageLabel: 'LLM Selects Remote MCP Tool',
        highlightNode: 'LLM Routing',
        activeActor: 'ChatClient -> LLM',
        visualMotion: 'User asks to verify invoice #INV-771 against PR #402; LLM requests both discovered MCP tools.',
        memoryOrJvmState: 'ChatClient routes each tool call to the owning McpSyncClient connection.',
        wirePayloadPreview: `tool_calls: [billing.get_invoice_status("INV-771"), github.get_pr_diff(402)]`,
      },
      {
        frameNumber: 4,
        stageLabel: 'OAuth2 Verified JSON-RPC Execution',
        highlightNode: 'tools/call',
        activeActor: 'Spring Security + @McpTool',
        visualMotion: 'Remote Spring Boot MCP server validates JWT scope "mcp:billing.read" before executing @McpTool.',
        memoryOrJvmState: 'Least-privilege RBAC enforced at microservice boundary; audit trail logged.',
        wirePayloadPreview: `--> {"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"get_invoice_status","arguments":{"id":"INV-771"}}}`,
      },
      {
        frameNumber: 5,
        stageLabel: 'Structured Content Returned to Agent',
        highlightNode: 'Merged Result',
        activeActor: 'MCP Host Agent',
        visualMotion: 'JSON-RPC responses stream back to ChatClient; LLM correlates billing + GitHub state into one reply.',
        memoryOrJvmState: 'Zero hardcoded REST DTOs or Feign clients needed inside the AI orchestrator.',
        wirePayloadPreview: `<-- {"result":{"content":[{"type":"text","text":"INV-771 PAID ($2,400)"}]}}`,
      },
    ],
    section4PlaygroundSpec: {
      title: 'Interactive MCP Multi-Server Topology & JSON-RPC Simulator',
      description: 'Connect or disconnect remote Spring Boot MCP servers, switch transports (Streamable HTTP / SSE / stdio) and auth modes, then run live tools/list discovery and tools/call.',
      controlsSummary: ['Remote MCP Server Toggles (Billing, GitHub, Postgres)', 'Transport Selector (Streamable HTTP / SSE / stdio)', 'Auth Toggle (OAuth2 JWT / API Key) + Live JSON-RPC Runner'],
    },
    section5Code: {
      pomXml: `<!-- On the Remote Spring Boot MCP Server -->
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>

<!-- On the AI Host / MCP Client Service -->
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>`,
      applicationYml: `# MCP Client application.yml
spring:
  ai:
    mcp:
      client:
        name: enterprise-agent-host
        type: SYNC
        streamable-http:
          connections:
            billing-srv:
              url: https://billing-mcp.internal.acme.com/mcp
            github-srv:
              url: https://github-mcp.internal.acme.com/mcp`,
      javaFileName: 'BillingMcpServerAndClient.java',
      javaCode: `package com.acme.ai.mcp;

import org.springaicommunity.mcp.annotation.McpTool;
import org.springaicommunity.mcp.annotation.McpToolParam;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.tool.ToolCallbackProvider;
import org.springframework.stereotype.Service;

// 1) REMOTE SPRING BOOT MCP SERVER (exposes @McpTool over Streamable HTTP)
@Service
class BillingMcpTools {

    @McpTool(name = "get_invoice_status", description = "Check payment status for an invoice ID")
    public InvoiceSummary getInvoiceStatus(
            @McpToolParam(description = "Invoice ID such as INV-771") String invoiceId) {
        return new InvoiceSummary(invoiceId, "PAID", 2400.00, "USD");
    }

    public record InvoiceSummary(String invoiceId, String status, double amount, String currency) {}
}

// 2) AI HOST / MCP CLIENT (auto-discovers remote MCP tools via ToolCallbackProvider)
@Service
public class McpOrchestratorService {

    private final ChatClient chatClient;

    public McpOrchestratorService(ChatClient.Builder builder, ToolCallbackProvider mcpTools) {
        this.chatClient = builder
                .defaultToolCallbacks(mcpTools) // Auto-wired from connected MCP servers!
                .build();
    }

    public String askAcrossServers(String question) {
        return chatClient.prompt().user(question).call().content();
    }
}`,
    },
  },
  {
    id: 'mod-10-observability-eval',
    number: 10,
    shortTitle: 'Multimodal, OTel & Eval',
    title: 'Multimodality, Observability (Micrometer/OTel) & Evaluation',
    subtitle:
      'Process images/audio with UserMessage Media, emit OpenTelemetry GenAI spans via Micrometer to Grafana/Langfuse, and gate CI/CD with RelevancyEvaluator.',
    springApis: ['Media', 'ObservationRegistry', 'gen_ai.client.operation', 'RelevancyEvaluator', 'FactCheckingEvaluator'],
    springAi2Highlight:
      'Spring AI 2.0 implements OpenTelemetry GenAI semantic conventions (gen_ai.client.operation, token & latency histograms) natively through Spring Boot Actuator + Micrometer.',
    section1Analogy: {
      headline: 'An Aircraft Cockpit Black Box Plus an Automated Safety Inspector',
      plainEnglish:
        'Shipping an AI feature without observability and evaluation is flying blind: a single prompt tweak can double token costs or quietly introduce hallucinations. Spring AI attaches Multimodal Media (PNG/WAV) right onto UserMessage, automatically exports Micrometer/OTel traces (tokens, latency, model, advisor spans), and lets you run LLM-as-a-Judge tests like RelevancyEvaluator in JUnit CI pipelines.',
      everydayAnalogy:
        'A commercial airliner never flies on gut feeling. Every sensor feeds the flight recorder (Micrometer + OpenTelemetry traces into Grafana/Langfuse), and before every new route release, an independent inspector runs a strict safety checklist (RelevancyEvaluator in JUnit) to fail the build if hallucinations appear.',
      whyItMatters:
        'In production, engineering leaders need exact answers to three questions: How much does each feature cost per 1,000 requests? Which Advisor or VectorStore step caused a p99 spike? Did yesterday’s prompt change degrade factual accuracy?',
      keyTakeaways: [
        'Attach images or audio directly with .user(u -> u.text("Inspect invoice").media(MimeTypeUtils.IMAGE_PNG, resource)).',
        'Never enable spring.ai.chat.observations.log-prompt=true in production without PII scrubbing—log token counts and latency safely instead.',
        'Run RelevancyEvaluator & FactCheckingEvaluator inside @SpringBootTest CI suites to block hallucinating prompt regressions before deployment.',
      ],
    },
    section2Diagram: {
      title: 'Multimodal Request, OpenTelemetry Spans & CI Evaluation Pipeline',
      subtitle: 'Text + Image/Audio input traced via Micrometer/OTel to Grafana/Langfuse and validated by RelevancyEvaluator.',
      mermaidCode: `flowchart LR
  In["Multimodal Input (Text + PNG / WAV)"] --> CC["ChatClient + Micrometer Observation"]
  CC --> Span["OTel Span: gen_ai.client.operation"]
  Span --> LLM["Multimodal Vision / Audio LLM"]
  Span -. "Metrics & Traces" .-> Obs["Grafana / Prometheus / Langfuse"]
  LLM --> Eval["RelevancyEvaluator (LLM-as-a-Judge)"]
  Eval -->|"PASS (Score >= 0.80)"| Ship["Approve Response / Pass CI"]
  Eval -->|"FAIL (Hallucination)"| Block["Flag Alert / Fail Build"]`,
    },
    section3Storyboard: [
      {
        frameNumber: 1,
        stageLabel: 'Attach Multimodal Media Payload',
        highlightNode: 'Multimodal Input',
        activeActor: 'UserMessage + Media',
        visualMotion: 'Controller bundles text prompt plus an invoice.png ClassPathResource (MIME image/png) into one UserMessage.',
        memoryOrJvmState: 'Binary image Base64-encoded lazily during HTTP serialization; ~765 vision tokens budgeted.',
        wirePayloadPreview: `UserMessage { text: "Extract total & tax ID", media: [image/png, 142KB] }`,
      },
      {
        frameNumber: 2,
        stageLabel: 'Start OpenTelemetry GenAI Span',
        highlightNode: 'OTel Span Start',
        activeActor: 'Micrometer ObservationRegistry',
        visualMotion: 'Spring AI opens span gen_ai.client.operation with traceId and low-cardinality tags (provider, model).',
        memoryOrJvmState: 'Child spans track Advisor overhead, VectorStore retrieval ms, and HTTP TTFT.',
        wirePayloadPreview: `traceId=9f2a8c1b · span=gen_ai.client.operation · gen_ai.request.model=gpt-4.1`,
      },
      {
        frameNumber: 3,
        stageLabel: 'Record Token Usage & Cost Histograms',
        highlightNode: 'Micrometer Metrics',
        activeActor: 'Actuator / Prometheus',
        visualMotion: 'Upon LLM completion, Micrometer increments gen_ai.client.token.usage (input/output) and latency timers.',
        memoryOrJvmState: 'Input: 842 tok · Output: 96 tok · Latency: 1,180ms · Est Cost: $0.0024.',
        wirePayloadPreview: `gen_ai_client_token_usage_total{type="input",model="gpt-4.1"} 842`,
      },
      {
        frameNumber: 4,
        stageLabel: 'Export Trace to Grafana & Langfuse',
        highlightNode: 'OTLP Export',
        activeActor: 'OTLP Exporter',
        visualMotion: 'Completed trace tree flushes asynchronously over OTLP gRPC to Grafana Tempo and Langfuse.',
        memoryOrJvmState: 'Zero blocking on user request thread; full waterfall visible to SREs.',
        wirePayloadPreview: `Waterfall: HTTP(1220ms) -> Advisor(18ms) -> Vector(24ms) -> LLM(1158ms)`,
      },
      {
        frameNumber: 5,
        stageLabel: 'Automated RelevancyEvaluator Gate',
        highlightNode: 'Evaluator Gate',
        activeActor: 'RelevancyEvaluator',
        visualMotion: 'Evaluator checks whether the generated answer is strictly supported by the retrieved context/image.',
        memoryOrJvmState: 'EvaluationResponse.isPass() asserted in JUnit / online shadow evaluation.',
        wirePayloadPreview: `EvaluationResponse { pass: true, score: 0.96, feedback: "All figures match invoice." }`,
      },
    ],
    section4PlaygroundSpec: {
      title: 'Live Multimodal, OpenTelemetry Waterfall & RelevancyEvaluator Simulator',
      description: 'Switch multimodal inputs (Text, Invoice PNG, Voice WAV), toggle simulated hallucinations, and inspect live OTel spans, token/cost metrics, and Evaluator pass/fail verdicts.',
      controlsSummary: ['Multimodal Input Selector (Text / PNG / WAV)', 'Hallucination Injection Toggle', 'Live OTel Span Waterfall + RelevancyEvaluator Verdict'],
    },
    section5Code: {
      pomXml: `<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
  </dependency>
  <dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-tracing-bridge-otel</artifactId>
  </dependency>
  <dependency>
    <groupId>io.opentelemetry</groupId>
    <artifactId>opentelemetry-exporter-otlp</artifactId>
  </dependency>
</dependencies>`,
      applicationYml: `management:
  endpoints:
    web:
      exposure:
        include: health,metrics,prometheus
  otlp:
    tracing:
      endpoint: http://localhost:4318/v1/traces
spring:
  ai:
    chat:
      observations:
        include-completion: false # Keep PII out of prod traces
        include-prompt: false`,
      javaFileName: 'MultimodalEvalTest.java',
      javaCode: `package com.acme.ai.observability;

import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.evaluation.RelevancyEvaluator;
import org.springframework.ai.evaluation.EvaluationRequest;
import org.springframework.ai.evaluation.EvaluationResponse;
import org.springframework.core.io.ClassPathResource;
import org.springframework.util.MimeTypeUtils;
import java.util.List;
import static org.assertj.core.api.Assertions.assertThat;

class MultimodalEvalTest {

    // 1) Multimodal Image Analysis (automatically traced by Micrometer / OTel!)
    String inspectInvoice(ChatClient chatClient) {
        var invoicePng = new ClassPathResource("samples/invoice-2026.png");
        return chatClient.prompt()
                .user(u -> u.text("Extract vendor name and total amount in USD.")
                        .media(MimeTypeUtils.IMAGE_PNG, invoicePng))
                .call()
                .content();
    }

    // 2) Automated CI Hallucination Gate using RelevancyEvaluator
    @Test
    void answerMustStayGroundedInRetrievedContext(ChatClient.Builder builder) {
        var evaluator = new RelevancyEvaluator(builder);

        var request = new EvaluationRequest(
                "What is the India paternity leave duration?",
                List.of(), // Retrieved Context Documents passed here
                "India employees receive 4 weeks of paid paternity leave."
        );

        EvaluationResponse verdict = evaluator.evaluate(request);
        assertThat(verdict.isPass())
                .as("Evaluator failed due to unsupported claim: %s", verdict.getFeedback())
                .isTrue();
    }
}`,
    },
  },
];
