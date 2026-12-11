import { SPRING_AI_2_MODULES_PART_1 } from './springAi2ModulesPart1';
import { SPRING_AI_2_MODULES_PART_2 } from './springAi2ModulesPart2';
import type { SpringAiModule } from './springAi2Types';

export * from './springAi2Types';

export const SPRING_AI_2_MODULES: SpringAiModule[] = [
  ...SPRING_AI_2_MODULES_PART_1,
  ...SPRING_AI_2_MODULES_PART_2,
];

export interface SpringAiUpgradeRow {
  capability: string;
  legacyPattern: string;
  springAi2Pattern: string;
  productionBenefit: string;
}

export const SPRING_AI_2_UPGRADE_MATRIX: SpringAiUpgradeRow[] = [
  {
    capability: 'Runtime & Baseline',
    legacyPattern: 'Spring Boot 3.x / Java 17 · 0.8–1.0 Milestone APIs',
    springAi2Pattern: 'Spring Boot 4 / Spring Framework 7 / Java 21+ Virtual Threads',
    productionBenefit: 'Non-blocking scale for long LLM I/O calls without reactive boilerplate.',
  },
  {
    capability: 'LLM Client API',
    legacyPattern: 'Vendor-specific ChatModel / ChatResponse boilerplate',
    springAi2Pattern: 'Fluent ChatClient API (mirrors RestClient) + zero-code yml switching',
    productionBenefit: 'Swap OpenAI, Anthropic, Gemini, or local Ollama via Spring Profiles.',
  },
  {
    capability: 'Structured Outputs',
    legacyPattern: 'Manual Jackson parsing & fragile regex cleanup',
    springAi2Pattern: '.entity(Record.class) + BeanOutputConverter + StructuredOutputValidationAdvisor',
    productionBenefit: 'Auto-repairs malformed LLM JSON with up to N self-correcting retries.',
  },
  {
    capability: 'Conversation Memory',
    legacyPattern: 'Unbounded InMemoryChatMemory list',
    springAi2Pattern: 'Event-sourced Session API + JDBC/Redis repositories + turn-aware compaction',
    productionBenefit: 'Multi-replica Kubernetes durability and bounded token cost.',
  },
  {
    capability: 'Tool & Agent Execution',
    legacyPattern: 'Verbose FunctionCallbackWrapper + Bean registration',
    springAi2Pattern: 'Declarative @Tool, @ToolParam, ToolContext & HITL confirmation hooks',
    productionBenefit: '80% less glue code with strict JVM-side tenant authorization.',
  },
  {
    capability: 'External Agent Protocol',
    legacyPattern: 'Custom REST / OpenAPI glue per microservice',
    springAi2Pattern: '@McpTool Server + SyncMcpToolCallbackProvider Client (Streamable HTTP + OAuth2)',
    productionBenefit: 'Dynamic cross-service tool discovery with zero hardcoded DTOs.',
  },
  {
    capability: 'Observability & QA',
    legacyPattern: 'Ad-hoc System.out logging & manual spot-checking',
    springAi2Pattern: 'Micrometer OTel GenAI spans (gen_ai.client.operation) + RelevancyEvaluator CI',
    productionBenefit: 'Real-time token/cost dashboards in Grafana/Langfuse and automated hallucination gates.',
  },
];
