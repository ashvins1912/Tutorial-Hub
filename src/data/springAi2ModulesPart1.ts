import type { SpringAiModule } from './springAi2Types';

export const SPRING_AI_2_MODULES_PART_1: SpringAiModule[] = [
  {
    id: 'mod-01-chatclient',
    number: 1,
    shortTitle: 'ChatClient & Portability',
    title: 'Core Architecture & Provider Portability (ChatClient vs ChatModel)',
    subtitle:
      'Decouple Spring Boot business services from LLM vendors (OpenAI, Anthropic, Gemini, Ollama) using auto-configuration and the fluent ChatClient API.',
    springApis: ['ChatClient', 'ChatClient.Builder', 'ChatModel', 'ChatOptions', 'Spring Boot 4 Auto-Config'],
    springAi2Highlight:
      'Spring AI 2.0 aligns ChatClient with Spring Framework 7 / Boot 4 RestClient semantics, first-class virtual threads, and zero-code provider switching via application.yml.',
    section1Analogy: {
      headline: 'One Universal Power Outlet, Any Power Plant Behind the Wall',
      plainEnglish:
        'ChatModel is the low-level vendor driver (like JDBC drivers for PostgreSQL or MySQL), while ChatClient is the fluent, developer-friendly facade (like JdbcClient or RestClient) that your @Service classes call. You write your Java service once against ChatClient, and Spring Boot auto-configures the underlying ChatModel bean from pom.xml and application.yml.',
      everydayAnalogy:
        'Think of a standard electrical wall socket in your house. Your laptop charger (your Java @Service using ChatClient) plugs into the same socket whether the electricity outside comes from solar panels (local Ollama), hydro (Anthropic), or the national grid (OpenAI / Gemini). You never rewire your house appliances when you switch utility providers.',
      whyItMatters:
        'LLM pricing, latency, and privacy rules change quarterly. Hardcoding vendor SDKs inside controllers locks your enterprise codebase to one vendor and breaks local offline development.',
      keyTakeaways: [
        'Inject ChatClient.Builder (prototype-scoped) in constructors so each service can attach its own default system prompt and advisors cleanly.',
        'ChatModel is the portable SPI interface implemented by OpenAiChatModel, AnthropicChatModel, VertexAiGeminiChatModel, and OllamaChatModel.',
        'Swap cloud providers for local Ollama containers in dev/CI purely via Spring Profiles (application-local.yml) with zero Java code edits.',
      ],
    },
    section2Diagram: {
      title: 'ChatClient Abstraction & Dynamic Provider Routing',
      subtitle: 'Single fluent Java call routed by Spring Boot 4 auto-configuration to cloud or local Ollama runtimes.',
      mermaidCode: `flowchart LR
  App["Spring Boot 4 Controller / Service"] --> Client["Fluent ChatClient API"]
  Client --> SPI["ChatModel Interface (Spring AI SPI)"]
  Cfg["application.yml + Active Profile"] -. "Auto-Configuration" .-> SPI
  SPI -->|"profile: openai"| OAI["OpenAiChatModel (HTTPS API)"]
  SPI -->|"profile: anthropic"| ANT["AnthropicChatModel (HTTPS API)"]
  SPI -->|"profile: gemini"| GEM["GoogleGenAiChatModel (HTTPS API)"]
  SPI -->|"profile: local-ollama"| OLL["OllamaChatModel (localhost:11434)"]`,
    },
    section3Storyboard: [
      {
        frameNumber: 1,
        stageLabel: 'Spring Boot Startup & Auto-Configuration',
        highlightNode: 'Auto-Config',
        activeActor: 'Spring Boot 4 Context',
        visualMotion: 'Spring scans classpath starters and reads spring.ai.* properties from application.yml.',
        memoryOrJvmState: 'ApplicationContext registers exactly one primary ChatModel bean and a prototype ChatClient.Builder bean.',
        wirePayloadPreview: `spring.profiles.active = local-ollama\nRegistered Bean: OllamaChatModel -> http://localhost:11434`,
      },
      {
        frameNumber: 2,
        stageLabel: 'Fluent Call Construction in Service',
        highlightNode: 'ChatClient',
        activeActor: 'SupportAssistantService',
        visualMotion: 'Controller invokes chatClient.prompt().user(question).call().content() on a Java 21 virtual thread.',
        memoryOrJvmState: 'Immutable DefaultChatClientRequestSpec created in JVM heap; zero vendor classes imported.',
        wirePayloadPreview: `ChatClientRequestSpec {\n  systemText: "You are a concise Java architect.",\n  userText: "Explain virtual threads."\n}`,
      },
      {
        frameNumber: 3,
        stageLabel: 'Abstraction Translation to Vendor DTO',
        highlightNode: 'ChatModel SPI',
        activeActor: 'Selected ChatModel',
        visualMotion: 'Spring AI translates portable Prompt + ChatOptions into the target provider wire schema.',
        memoryOrJvmState: 'ChatOptions (model, temperature, maxTokens) merged with global defaults.',
        wirePayloadPreview: `POST /api/chat (Ollama) OR /v1/chat/completions (OpenAI)\n{"model":"llama3.3:8b","options":{"temperature":0.2}}`,
      },
      {
        frameNumber: 4,
        stageLabel: 'HTTP/2 Transport via RestClient',
        highlightNode: 'HTTP Transport',
        activeActor: 'Spring RestClient / WebClient',
        visualMotion: 'Serialized JSON travels over pooled HTTPS (cloud) or loopback TCP (local Ollama container).',
        memoryOrJvmState: 'Virtual thread parks without pinning OS carrier thread while waiting on network I/O.',
        wirePayloadPreview: `HTTP/2 200 OK · content-type: application/json\nusage: { prompt_tokens: 48, completion_tokens: 112 }`,
      },
      {
        frameNumber: 5,
        stageLabel: 'Normalized ChatResponse Returned',
        highlightNode: 'ChatResponse',
        activeActor: 'ChatClientResponse',
        visualMotion: 'Vendor JSON unmarshals into portable ChatResponse -> .content() returns plain Java String.',
        memoryOrJvmState: 'Usage metadata, rate-limit headers, and finishReason preserved inside ChatResponseMetadata.',
        wirePayloadPreview: `String answer = "Virtual threads are lightweight JVM-managed threads..."\nfinishReason = STOP · vendorLeakage = 0 lines`,
      },
    ],
    section4PlaygroundSpec: {
      title: 'Live Provider Swap & Auto-Config Simulator',
      description: 'Switch LLM providers and temperature in application.yml to inspect zero-code Java portability, wire endpoints, and latency/privacy profiles.',
      controlsSummary: ['Provider Selector (OpenAI / Anthropic / Gemini / Ollama)', 'Temperature Slider (0.0–1.0)', 'Live application.yml & Wire Endpoint Diff'],
    },
    section5Code: {
      pomXml: `<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>org.springframework.ai</groupId>
      <artifactId>spring-ai-bom</artifactId>
      <version>2.0.0</version>
      <type>pom</type>
      <scope>import</scope>
    </dependency>
  </dependencies>
</dependencyManagement>

<dependencies>
  <!-- Swap starter to switch provider without changing Java code -->
  <dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
  </dependency>
  <!-- Optional local container fallback -->
  <dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-ollama</artifactId>
  </dependency>
</dependencies>`,
      applicationYml: `spring:
  threads:
    virtual:
      enabled: true
  ai:
    model:
      chat: openai # Change to 'ollama' for 100% local execution
    openai:
      api-key: \${OPENAI_API_KEY}
      chat:
        options:
          model: gpt-4.1
          temperature: 0.2
    ollama:
      base-url: http://localhost:11434
      chat:
        options:
          model: llama3.3:8b
          temperature: 0.2`,
      javaFileName: 'PortableAssistantController.java',
      javaCode: `package com.acme.ai.chat;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/assistant")
public class PortableAssistantController {

    private final ChatClient chatClient;

    // Constructor injects auto-configured ChatClient.Builder — zero vendor imports!
    public PortableAssistantController(ChatClient.Builder builder) {
        this.chatClient = builder
                .defaultSystem("You are a Principal Java 21 Architect. Answer concisely.")
                .build();
    }

    @GetMapping("/ask")
    public AskResponse ask(@RequestParam String question) {
        var chatResponse = chatClient.prompt()
                .user(question)
                .call()
                .chatResponse();

        String modelUsed = chatResponse.getMetadata().getModel();
        String answer = chatResponse.getResult().getOutput().getText();
        return new AskResponse(modelUsed, answer);
    }

    public record AskResponse(String model, String answer) {}
}`,
    },
  },
  {
    id: 'mod-02-prompt-template',
    number: 2,
    shortTitle: 'PromptTemplate (.st)',
    title: 'Prompt Engineering & Resource-Backed PromptTemplate',
    subtitle:
      'Externalize system roles and dynamic variables into version-controlled .st (StringTemplate) files instead of fragile Java string concatenation.',
    springApis: ['PromptTemplate', 'SystemMessage', 'UserMessage', 'ClassPathResource', 'Prompt'],
    springAi2Highlight:
      'Spring AI 2.0 supports strict StringTemplate delimiters, classpath .st template injection via @Value("classpath:/prompts/..."), and clean role separation.',
    section1Analogy: {
      headline: 'A Chef’s Printed Recipe Card With Fill-in-the-Blank Order Tickets',
      plainEnglish:
        'LLMs treat SystemMessage as immutable job instructions (the rules of the kitchen) and UserMessage as the live customer order. PromptTemplate lets you keep long prompts in clean .st files under src/main/resources/prompts/ and safely hydrate placeholders like {topic}, {audience}, and {tone} at runtime.',
      everydayAnalogy:
        'Imagine a restaurant kitchen. The Head Chef SOP taped to the wall is the SystemMessage ("Never serve allergens; plate neatly"). The printed ticket with blanks for Dish, Spice Level, and Table Number is the PromptTemplate—waiters just fill in the blanks instead of rewriting the whole SOP for every customer.',
      whyItMatters:
        'Hardcoding multi-line prompts inside Java classes mixes business logic with prompt wording, makes A/B testing painful, and invites prompt-injection bugs when user input is concatenated blindly into system instructions.',
      keyTakeaways: [
        'Always separate SystemMessage (trusted developer policy) from UserMessage (untrusted user input).',
        'Store prompt files in src/main/resources/prompts/*.st so product/AI engineers can diff and review prompt changes in Git.',
        'Use ChatClient .user(u -> u.text(templateResource).param("topic", topic)) for concise, type-safe hydration.',
      ],
    },
    section2Diagram: {
      title: 'StringTemplate Hydration & Role-Separated HTTP/2 Payload',
      subtitle: 'Classpath .st templates merge with runtime variables into structured System + User messages.',
      mermaidCode: `flowchart LR
  SysFile["classpath:/prompts/system-architect.st"] --> Hydrate["StringTemplate Renderer"]
  UsrFile["classpath:/prompts/explain-topic.st"] --> Hydrate
  Vars["Runtime Map: topic, audience, tone"] --> Hydrate
  Hydrate --> PromptObj["Spring AI Prompt (List of Messages)"]
  PromptObj --> MsgSys["SystemMessage (Role: system)"]
  PromptObj --> MsgUsr["UserMessage (Role: user)"]
  MsgSys --> Wire["HTTP/2 JSON Payload to LLM"]
  MsgUsr --> Wire`,
    },
    section3Storyboard: [
      {
        frameNumber: 1,
        stageLabel: 'Load Classpath .st Resource',
        highlightNode: '.st Resource',
        activeActor: 'ResourceLoader',
        visualMotion: 'Spring injects classpath:/prompts/explain-topic.st once at startup as a Resource bean.',
        memoryOrJvmState: 'Template text cached in memory: "Explain {topic} to a {audience} using a {tone} tone."',
        wirePayloadPreview: `Resource: classpath:/prompts/explain-topic.st\nPlaceholders detected: ["topic", "audience", "tone"]`,
      },
      {
        frameNumber: 2,
        stageLabel: 'Bind Untrusted Request Parameters',
        highlightNode: 'Param Binding',
        activeActor: 'PromptTemplate Engine',
        visualMotion: 'HTTP query parameters bind cleanly to template placeholders without touching SystemMessage.',
        memoryOrJvmState: 'Map.of("topic", "Virtual Threads", "audience", "Junior Dev", "tone", "Practical")',
        wirePayloadPreview: `Hydrating {topic} -> "Virtual Threads"\nHydrating {audience} -> "Junior Dev"\nHydrating {tone} -> "Practical"`,
      },
      {
        frameNumber: 3,
        stageLabel: 'Assemble Role-Separated Messages',
        highlightNode: 'Role Split',
        activeActor: 'ChatClient PromptSpec',
        visualMotion: 'SystemMessage and hydrated UserMessage are packed into an ordered List<Message>.',
        memoryOrJvmState: 'Prompt { instructions: [SystemMessage(42 tok), UserMessage(29 tok)] }',
        wirePayloadPreview: `messages[0] = { role: "system", content: "Never invent APIs..." }\nmessages[1] = { role: "user", content: "Explain Virtual Threads..." }`,
      },
      {
        frameNumber: 4,
        stageLabel: 'Serialize to HTTP/2 JSON Body',
        highlightNode: 'JSON Payload',
        activeActor: 'Jackson Serializer',
        visualMotion: 'Prompt serializes into strict JSON with escaped quotes and newline tokens over HTTP/2.',
        memoryOrJvmState: 'Payload byte size calculated; Content-Type: application/json; charset=UTF-8.',
        wirePayloadPreview: `{\n  "model": "gpt-4.1",\n  "messages": [\n    {"role":"system","content":"..."},\n    {"role":"user","content":"Explain Virtual Threads..."}\n  ]\n}`,
      },
      {
        frameNumber: 5,
        stageLabel: 'Model Response Grounded by Role',
        highlightNode: 'LLM Output',
        activeActor: 'ChatModel',
        visualMotion: 'LLM follows the SystemMessage constraints while answering the hydrated UserMessage.',
        memoryOrJvmState: 'Response returned with prompt_tokens + completion_tokens recorded in metadata.',
        wirePayloadPreview: `Output matches audience="Junior Dev" & tone="Practical"\nPolicy adherence: 100% (system constraints enforced)`,
      },
    ],
    section4PlaygroundSpec: {
      title: 'Live PromptTemplate (.st) Hydrator & HTTP/2 JSON Inspector',
      description: 'Edit placeholder values and system persona to watch the .st template hydrate into a role-separated JSON payload with real-time token estimates.',
      controlsSummary: ['System Persona Preset', 'Live {topic}, {audience}, {tone} Inputs', 'Rendered .st Preview + JSON Wire Inspector'],
    },
    section5Code: {
      pomXml: `<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
  </dependency>
  <dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
  </dependency>
</dependencies>`,
      applicationYml: `# src/main/resources/prompts/explain-topic.st
# Explain {topic} for a {audience} audience.
# Use a {tone} tone and include one short Java 21 code example.

spring:
  ai:
    openai:
      chat:
        options:
          model: gpt-4.1-mini
          temperature: 0.3`,
      javaFileName: 'PromptTemplateService.java',
      javaCode: `package com.acme.ai.prompts;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

@Service
public class PromptTemplateService {

    private final ChatClient chatClient;
    private final Resource systemRolePrompt;
    private final Resource explainTopicPrompt;

    public PromptTemplateService(
            ChatClient.Builder builder,
            @Value("classpath:/prompts/system-architect.st") Resource systemRolePrompt,
            @Value("classpath:/prompts/explain-topic.st") Resource explainTopicPrompt) {
        this.chatClient = builder.build();
        this.systemRolePrompt = systemRolePrompt;
        this.explainTopicPrompt = explainTopicPrompt;
    }

    public String explain(String topic, String audience, String tone) {
        return chatClient.prompt()
                .system(s -> s.text(systemRolePrompt))
                .user(u -> u.text(explainTopicPrompt)
                        .param("topic", topic)
                        .param("audience", audience)
                        .param("tone", tone))
                .call()
                .content();
    }
}`,
    },
  },
  {
    id: 'mod-03-structured-outputs',
    number: 3,
    shortTitle: 'Structured Outputs',
    title: 'Structured Outputs (Mapping LLM Text to Java Records)',
    subtitle:
      'Convert unpredictable LLM prose into compile-time-safe Java 21 records using .entity(MyRecord.class), BeanOutputConverter, and self-correcting retries.',
    springApis: ['BeanOutputConverter<T>', 'ChatClient.entity()', 'ParameterizedTypeReference', 'StructuredOutputValidationAdvisor'],
    springAi2Highlight:
      'Spring AI 2.0 pairs native JSON Schema Structured Outputs with self-correcting validation advisors that automatically feed Jackson parse errors back to the model for repair.',
    section1Analogy: {
      headline: 'A Strict Customs Declaration Form Instead of a Handwritten Letter',
      plainEnglish:
        'Downstream Java services cannot reliably parse free-form paragraphs with regex. Calling .entity(ReleaseAnalysis.class) tells Spring AI to auto-generate a JSON Schema from your Java record, attach strict formatting instructions (or native response_format schema), and deserialize the response directly via Jackson.',
      everydayAnalogy:
        'If you ask travelers to write an essay about what is in their suitcase, airport software can never automate screening. Instead, you hand them a strict customs form with typed boxes (itemName, quantity, declaredValueUsd) and reject any form with missing boxes until corrected.',
      whyItMatters:
        'Production APIs feed LLM outputs into databases, UI components, and Kafka events. Typed Java records eliminate brittle regex parsing and catch malformed schemas before bad data hits PostgreSQL.',
      keyTakeaways: [
        'Java 21 records with @JsonPropertyDescription annotations give the LLM crystal-clear semantics for every field.',
        'Use .entity(new ParameterizedTypeReference<List<Ticket>>() {}) when expecting typed collections.',
        'Enable StructuredOutputValidationAdvisor (Spring AI 2.0) to automatically retry with the exact Jackson validation error if the LLM emits invalid JSON.',
      ],
    },
    section2Diagram: {
      title: 'BeanOutputConverter & Self-Correcting Deserialization Loop',
      subtitle: 'Automatic JSON Schema generation, Jackson binding, and self-repair retry on schema violation.',
      mermaidCode: `flowchart LR
  Rec["Java 21 Record: MovieReview"] --> Gen["BeanOutputConverter (JSON Schema)"]
  Gen --> Prompt["Inject Schema + Format Spec"]
  Prompt --> LLM["LLM Token Stream"]
  LLM --> Parse["Jackson ObjectMapper.readValue()"]
  Parse -->|"Valid JSON"| Ok["Typed Java Record Returned"]
  Parse -->|"Parse / Validation Error"| Retry["Self-Correcting Advisor (Append Error & Retry <= 3)"]
  Retry --> LLM`,
    },
    section3Storyboard: [
      {
        frameNumber: 1,
        stageLabel: 'Inspect Java Record via Reflection',
        highlightNode: 'JSON Schema Gen',
        activeActor: 'BeanOutputConverter',
        visualMotion: 'Spring AI introspects MovieReview(title, rating, pros, verdict) and generates a draft-2020-12 JSON Schema.',
        memoryOrJvmState: 'Schema cached per Java Class<?> so reflection overhead is paid only once.',
        wirePayloadPreview: `{"type":"object","required":["title","rating","pros","verdict"],\n "properties":{"rating":{"type":"integer","minimum":1,"maximum":10}}}`,
      },
      {
        frameNumber: 2,
        stageLabel: 'Attach Schema Contract to Request',
        highlightNode: 'Schema Injection',
        activeActor: 'ChatClient.entity()',
        visualMotion: 'Schema instructions (and native json_schema response_format if supported) merge into the outbound request.',
        memoryOrJvmState: 'Prompt augmented with strict JSON-only output contract.',
        wirePayloadPreview: `response_format: { type: "json_schema", strict: true, schema: MovieReviewSchema }`,
      },
      {
        frameNumber: 3,
        stageLabel: 'Receive Raw JSON Token Stream',
        highlightNode: 'Token Stream',
        activeActor: 'LLM Provider',
        visualMotion: 'Model emits raw UTF-8 JSON characters (or accidentally wraps them in markdown fences).',
        memoryOrJvmState: 'BeanOutputConverter strips ```json fences before passing payload to Jackson.',
        wirePayloadPreview: `{"title":"Inception","rating":"nine","pros":["Score","Pacing"]}\n// Notice: rating is String "nine" instead of integer!`,
      },
      {
        frameNumber: 4,
        stageLabel: 'Jackson Validation & Self-Correction Loop',
        highlightNode: 'Auto-Retry Repair',
        activeActor: 'StructuredOutputValidationAdvisor',
        visualMotion: 'Jackson throws MismatchedInputException; advisor appends the exact error and asks the LLM to fix field "rating".',
        memoryOrJvmState: 'retryAttempt = 1 of 3; previous invalid JSON + error message added to repair prompt.',
        wirePayloadPreview: `Error sent back: "Cannot deserialize value of type int from String 'nine' at $.rating"\nRepair Output: {"title":"Inception","rating":9,"pros":["Score","Pacing"],"verdict":"MUST_WATCH"}`,
      },
      {
        frameNumber: 5,
        stageLabel: 'Immutable Java 21 Record Returned',
        highlightNode: 'Typed Record',
        activeActor: 'Calling Java Service',
        visualMotion: 'Validated JSON instantiates a strongly-typed immutable Java record ready for JPA or REST return.',
        memoryOrJvmState: 'MovieReview[title=Inception, rating=9, pros=[Score, Pacing], verdict=MUST_WATCH]',
        wirePayloadPreview: `int score = review.rating(); // Compile-time safe int (9)\nVerdict v = review.verdict(); // Enum guaranteed valid`,
      },
    ],
    section4PlaygroundSpec: {
      title: 'Structured Output & Self-Correcting Retry Simulator',
      description: 'Toggle malformed LLM JSON injection and Spring AI 2.0 auto-retry to trace Jackson validation, error repair, and typed record construction.',
      controlsSummary: ['Malformed JSON Fault Toggle', 'Self-Correcting Auto-Retry Toggle', 'Interactive Step-Through Pipeline'],
    },
    section5Code: {
      pomXml: `<dependencies>
  <dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
  </dependency>
  <dependency>
    <groupId>com.fasterxml.jackson.core</groupId>
    <artifactId>jackson-annotations</artifactId>
  </dependency>
</dependencies>`,
      applicationYml: `spring:
  ai:
    openai:
      chat:
        options:
          model: gpt-4.1
          temperature: 0.1 # Low temperature improves schema compliance`,
      javaFileName: 'StructuredReviewService.java',
      javaCode: `package com.acme.ai.structured;

import com.fasterxml.jackson.annotation.JsonPropertyDescription;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.StructuredOutputValidationAdvisor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class StructuredReviewService {

    private final ChatClient chatClient;

    public StructuredReviewService(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    public MovieReview analyzeMovie(String movieTitle) {
        var validator = StructuredOutputValidationAdvisor.builder()
                .outputType(MovieReview.class)
                .maxRepeatAttempts(3)
                .build();

        return chatClient.prompt()
                .advisors(validator)
                .user(u -> u.text("Analyze the film {title} objectively.")
                        .param("title", movieTitle))
                .call()
                .entity(MovieReview.class);
    }

    public enum Verdict { MUST_WATCH, STREAM_IT, SKIP }

    public record MovieReview(
            @JsonPropertyDescription("Official film title") String title,
            @JsonPropertyDescription("Score from 1 to 10") int rating,
            @JsonPropertyDescription("Exactly 3 concise strengths") List<String> pros,
            @JsonPropertyDescription("Final recommendation enum") Verdict verdict
    ) {}
}`,
    },
  },
  {
    id: 'mod-04-advisors',
    number: 4,
    shortTitle: 'Advisors API',
    title: 'Advisors API (Intercepting & Enriching AI Calls)',
    subtitle:
      'Build reusable cross-cutting middleware pipelines around ChatClient calls—like Spring AOP / Servlet Filters—for logging, guardrails, RAG, and memory.',
    springApis: ['CallAdvisor', 'StreamAdvisor', 'CallAdvisorChain', 'SimpleLoggerAdvisor', 'SafeGuardAdvisor'],
    springAi2Highlight:
      'Spring AI 2.0 standardizes the CallAdvisor & StreamAdvisor chain with ordered execution (Ordered.HIGHEST_PRECEDENCE) and clean short-circuit responses.',
    section1Analogy: {
      headline: 'Airport Security Checkpoints Before & After Boarding the Plane',
      plainEnglish:
        'Advisors wrap every ChatClient call in an ordered onion pipeline. Before the prompt hits the LLM, advisors can redact PII, block forbidden keywords (SafeGuardAdvisor), inject RAG documents, or load chat history. After the LLM responds, the exact same chain unwinds in reverse to log token usage, audit compliance, or validate JSON.',
      everydayAnalogy:
        'Passing through an airport: Check-in (Logger), Security X-ray (SafeGuardAdvisor—can turn you back immediately before you ever reach the gate!), and Boarding Gate (Context Enricher). On arrival, Customs checks your bags in reverse order before you exit.',
      whyItMatters:
        'Without Advisors, every developer copy-pastes PII redaction, safety checks, logging, and RAG code into every service. Advisors centralize enterprise governance into composable, unit-testable Spring Beans.',
      keyTakeaways: [
        'Execution flows inward by lowest order number (Advisor 1 -> Advisor 2 -> LLM) and unwinds outward (LLM -> Advisor 2 -> Advisor 1).',
        'SafeGuardAdvisor can short-circuit the chain and return a safe refusal response without spending a single LLM token.',
        'Implement CallAdvisor (sync) and StreamAdvisor (reactive Flux) for custom enterprise policies like PII masking or tenant quota enforcement.',
      ],
    },
    section2Diagram: {
      title: 'Advisor Onion Chain & SafeGuard Short-Circuit Path',
      subtitle: 'Ordered inbound enrichment, optional guardrail short-circuit, and reverse outbound auditing.',
      mermaidCode: `flowchart LR
  Req["ChatClientRequest"] --> A1["Advisor 1: SimpleLoggerAdvisor (order 0)"]
  A1 --> A2["Advisor 2: SafeGuardAdvisor (order 10)"]
  A2 -->|"Blocked Keyword"| Short["Short-Circuit Safe Refusal (0 LLM Tokens)"]
  A2 -->|"Clean Prompt"| A3["Advisor 3: PiiMaskingAdvisor (order 20)"]
  A3 --> LLM["ChatModel LLM Call"]
  LLM --> Out3["Advisor 3 Post-Process"]
  Out3 --> Out2["Advisor 2 Post-Process"]
  Out2 --> Out1["Advisor 1 Log Tokens & Latency"]
  Out1 --> Res["ChatClientResponse"]`,
    },
    section3Storyboard: [
      {
        frameNumber: 1,
        stageLabel: 'Request Enters Advisor Chain',
        highlightNode: 'SimpleLogger',
        activeActor: 'SimpleLoggerAdvisor (Order 0)',
        visualMotion: 'ChatClientRequest enters the outermost advisor; request ID and sanitized prompt are logged at DEBUG level.',
        memoryOrJvmState: 'CallAdvisorChain cursor = 0; startNanos recorded in advisorContext map.',
        wirePayloadPreview: `DEBUG SimpleLoggerAdvisor - request: userText="Reset DB password for prod"`,
      },
      {
        frameNumber: 2,
        stageLabel: 'Guardrail Policy Inspection',
        highlightNode: 'SafeGuard',
        activeActor: 'SafeGuardAdvisor (Order 10)',
        visualMotion: 'SafeGuardAdvisor scans prompt text against configured sensitive word list.',
        memoryOrJvmState: 'Match check against Set.of("DROP TABLE", "secret_api_key", "prod_password").',
        wirePayloadPreview: `Scan result: CLEAN -> proceed to chain.nextCall()\n(If BLOCKED -> return ChatClientResponse immediately!)`,
      },
      {
        frameNumber: 3,
        stageLabel: 'Custom Tenant & PII Enrichment',
        highlightNode: 'Custom Advisor',
        activeActor: 'TenantAuditAdvisor (Order 20)',
        visualMotion: 'Custom advisor redacts email/credit-card patterns and attaches tenant metadata into AdvisorContext.',
        memoryOrJvmState: 'Immutable copy of ChatClientRequest created via request.mutate().',
        wirePayloadPreview: `Redacted: "Contact john@acme.com" -> "Contact [EMAIL_REDACTED]"\nadvisorContext.put("tenantId", "acme-fin-01")`,
      },
      {
        frameNumber: 4,
        stageLabel: 'Terminal LLM Execution',
        highlightNode: 'ChatModel',
        activeActor: 'ChatModelCallAdvisor',
        visualMotion: 'End of chain invokes the underlying ChatModel over HTTP/2 and awaits completion.',
        memoryOrJvmState: 'Only clean, policy-compliant prompt leaves the JVM boundary.',
        wirePayloadPreview: `HTTP/2 -> LLM -> ChatResponse(tokens=164, finishReason=STOP)`,
      },
      {
        frameNumber: 5,
        stageLabel: 'Reverse Outbound Unwind',
        highlightNode: 'Outbound Audit',
        activeActor: 'Advisor 3 -> 2 -> 1',
        visualMotion: 'ChatClientResponse flows backward through advisors; latency and token cost are emitted to metrics/logs.',
        memoryOrJvmState: 'Elapsed latency = 412ms; audit log persisted with tenantId.',
        wirePayloadPreview: `DEBUG SimpleLoggerAdvisor - response: 164 tokens in 412ms · status=ALLOWED`,
      },
    ],
    section4PlaygroundSpec: {
      title: 'Interactive Advisor Chain & SafeGuard Blocker Simulator',
      description: 'Enable or disable individual Advisors and test safe vs. sensitive prompts to watch the onion pipeline flow or short-circuit at SafeGuardAdvisor.',
      controlsSummary: ['Advisor Chain Toggles (Logger, SafeGuard, PII Redactor)', 'Prompt Selector (Safe vs. Sensitive Keyword)', 'Live Onion Execution Trace & Token Savings'],
    },
    section5Code: {
      pomXml: `<dependencies>
  <dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
  </dependency>
</dependencies>`,
      applicationYml: `logging:
  level:
    org.springframework.ai.chat.client.advisor: DEBUG

app:
  ai:
    blocked-terms:
      - "DROP TABLE"
      - "secret_api_key"
      - "bypass_auth"`,
      javaFileName: 'GuardedAdvisorConfig.java',
      javaCode: `package com.acme.ai.advisors;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.ChatClientRequest;
import org.springframework.ai.chat.client.ChatClientResponse;
import org.springframework.ai.chat.client.advisor.SafeGuardAdvisor;
import org.springframework.ai.chat.client.advisor.SimpleLoggerAdvisor;
import org.springframework.ai.chat.client.advisor.api.CallAdvisor;
import org.springframework.ai.chat.client.advisor.api.CallAdvisorChain;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.util.List;

@Configuration
public class GuardedAdvisorConfig {

    @Bean
    ChatClient guardedChatClient(ChatClient.Builder builder) {
        var logger = new SimpleLoggerAdvisor();
        var safeGuard = new SafeGuardAdvisor(
                List.of("DROP TABLE", "secret_api_key", "bypass_auth"),
                "Blocked by enterprise security policy. Please rephrase.",
                10
        );
        return builder
                .defaultAdvisors(logger, safeGuard, new PiiRedactionAdvisor())
                .build();
    }

    static class PiiRedactionAdvisor implements CallAdvisor {
        @Override
        public ChatClientResponse adviseCall(ChatClientRequest req, CallAdvisorChain chain) {
            String raw = req.prompt().getUserMessage().getText();
            String safe = raw.replaceAll("[\\\\w.-]+@[\\\\w.-]+\\\\.[a-zA-Z]{2,}", "[EMAIL_REDACTED]");
            var updated = req.mutate()
                    .prompt(req.prompt().augmentUserMessage(safe))
                    .build();
            return chain.nextCall(updated);
        }

        @Override public String getName() { return "PiiRedactionAdvisor"; }
        @Override public int getOrder() { return 20; }
    }
}`,
    },
  },
  {
    id: 'mod-05-session-memory',
    number: 5,
    shortTitle: 'Session API & Memory',
    title: 'Conversation State & Memory (Session API & Compaction)',
    subtitle:
      'Give stateless LLMs durable multi-turn memory per CONVERSATION_ID using Spring AI 2.0 append-only Session logs, JDBC/Redis stores, and turn-aware compaction.',
    springApis: ['Session', 'ChatMemory', 'MessageChatMemoryAdvisor', 'JdbcChatMemoryRepository', 'ContextCompactor'],
    springAi2Highlight:
      'Spring AI 2.0 introduces an append-only event-sourced Session model with turn-aware context window compaction alongside JDBC/Redis MessageChatMemoryAdvisor.',
    section1Analogy: {
      headline: 'A Doctor’s Patient Chart With an Executive Summary Page',
      plainEnglish:
        'Every LLM HTTP request starts with total amnesia—the model remembers nothing from 2 seconds ago unless you re-send the conversation history. Spring AI tracks history by CONVERSATION_ID in Redis or PostgreSQL, injects prior turns via MessageChatMemoryAdvisor, and automatically compacts older turns into a concise summary before you overflow the context window.',
      everydayAnalogy:
        'A busy hospital doctor sees 500 patients a week (stateless LLM). Before entering Room 4, the nurse hands the doctor your chart (MessageChatMemoryAdvisor fetching by CONVERSATION_ID). Once the chart grows to 200 pages, the nurse writes a 1-page clinical summary at the front (Context Compaction) and attaches only the last 3 visit notes.',
      whyItMatters:
        'Blindly re-sending entire chat histories causes quadratic token bills and sudden context-limit HTTP 400 crashes. Turn-aware compaction keeps token costs flat while preserving decisions and recent context.',
      keyTakeaways: [
        'Always pass ChatMemory.CONVERSATION_ID via .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, sessionId)) to isolate users.',
        'Never use InMemoryChatMemoryRepository in multi-replica Kubernetes deployments; back it with JDBC (PostgreSQL) or Redis.',
        'Compaction summarizes old turns into an immutable summary event while retaining the most recent N verbatim turns.',
      ],
    },
    section2Diagram: {
      title: 'Session Event Log, Memory Advisor & Turn-Aware Compaction',
      subtitle: 'Per-session retrieval from PostgreSQL/Redis, token budget check, and automatic summarization compaction.',
      mermaidCode: `flowchart LR
  Usr["User Turn + CONVERSATION_ID"] --> MemAdv["MessageChatMemoryAdvisor"]
  MemAdv --> Repo[("PostgreSQL / Redis Session Store")]
  Repo --> Budget{"Token Usage > 80%?"}
  Budget -->|"No"| Inject["Inject Recent Turns + New Prompt"]
  Budget -->|"Yes"| Compact["Summarize Old Turns -> Compact Event"]
  Compact --> Inject
  Inject --> LLM["ChatModel LLM"]
  LLM --> Append["Append User + Assistant Events to Store"]`,
    },
    section3Storyboard: [
      {
        frameNumber: 1,
        stageLabel: 'Extract CONVERSATION_ID',
        highlightNode: 'Session Key',
        activeActor: 'MessageChatMemoryAdvisor',
        visualMotion: 'Advisor reads CONVERSATION_ID="user-42-chat-9" from the advisor parameter map.',
        memoryOrJvmState: 'Scoped lookup key prevents cross-user data leakage in multi-tenant APIs.',
        wirePayloadPreview: `CONVERSATION_ID = "user-42-chat-9"\nRepository = JdbcChatMemoryRepository (PostgreSQL)`,
      },
      {
        frameNumber: 2,
        stageLabel: 'Load Append-Only Session Events',
        highlightNode: 'Store Load',
        activeActor: 'Session Repository',
        visualMotion: 'Fetches ordered turn events (prior summary + recent User/Assistant messages) for this session.',
        memoryOrJvmState: 'Loaded 8 messages = 1,720 tokens against 2,000-token budget (86% full).',
        wirePayloadPreview: `SELECT content, type FROM spring_ai_chat_memory WHERE conversation_id = ? ORDER BY seq`,
      },
      {
        frameNumber: 3,
        stageLabel: 'Trigger Turn-Aware Compaction',
        highlightNode: 'Compaction',
        activeActor: 'ContextCompactionStrategy',
        visualMotion: 'Threshold (>80%) crossed! Older turns 1–6 are distilled into a single 180-token SummaryEvent; turns 7–8 remain verbatim.',
        memoryOrJvmState: 'Token count drops from 1,720 -> 540 tokens (68% savings) without losing key facts.',
        wirePayloadPreview: `Compacted Summary: "User is migrating Spring Boot 3.4 -> 4.0 with PGVector."\nPreserved Verbatim: [Turn 7, Turn 8]`,
      },
      {
        frameNumber: 4,
        stageLabel: 'Call Stateless LLM With Window',
        highlightNode: 'LLM Call',
        activeActor: 'ChatModel',
        visualMotion: 'System prompt + compacted summary + verbatim recent turns + new question travel together to the LLM.',
        memoryOrJvmState: 'Model answers coherently with full recall of Turn 1 constraints.',
        wirePayloadPreview: `Outbound Context: 540 history tokens + 45 new tokens = 585 total`,
      },
      {
        frameNumber: 5,
        stageLabel: 'Persist New Turn Events',
        highlightNode: 'Event Append',
        activeActor: 'Session Repository',
        visualMotion: 'Both the new UserMessage and AssistantMessage are appended atomically to the session store.',
        memoryOrJvmState: 'Audit history remains intact even after active window compaction.',
        wirePayloadPreview: `INSERT INTO spring_ai_chat_memory (conversation_id, seq, role, content) VALUES ...`,
      },
    ],
    section4PlaygroundSpec: {
      title: 'Sliding Context Window & Automatic Compaction Simulator',
      description: 'Add conversation turns, adjust the token budget slider, and switch between JDBC and Redis persistence to watch automatic compaction fire at 80% utilization.',
      controlsSummary: ['Add Turn / Reset Controls', 'Token Budget Slider (1,000–4,000 tokens)', 'Persistence Backend Switch (PostgreSQL JDBC / Redis)'],
    },
    section5Code: {
      pomXml: `<dependencies>
  <dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
  </dependency>
  <dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-chat-memory-repository-jdbc</artifactId>
  </dependency>
  <dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
  </dependency>
</dependencies>`,
      applicationYml: `spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/ai_sessions
    username: postgres
    password: \${DB_PASSWORD}
  ai:
    chat:
      memory:
        repository:
          jdbc:
            initialize-schema: always`,
      javaFileName: 'StatefulSessionController.java',
      javaCode: `package com.acme.ai.memory;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.memory.MessageWindowChatMemory;
import org.springframework.ai.chat.memory.repository.jdbc.JdbcChatMemoryRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/sessions")
public class StatefulSessionController {

    private final ChatClient chatClient;

    public StatefulSessionController(
            ChatClient.Builder builder,
            JdbcChatMemoryRepository jdbcRepository) {

        ChatMemory chatMemory = MessageWindowChatMemory.builder()
                .chatMemoryRepository(jdbcRepository)
                .maxMessages(20) // Compact or prune older turns beyond window
                .build();

        this.chatClient = builder
                .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
                .build();
    }

    @PostMapping("/{conversationId}/messages")
    public String chat(@PathVariable String conversationId, @RequestBody String message) {
        return chatClient.prompt()
                .user(message)
                .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, conversationId))
                .call()
                .content();
    }
}`,
    },
  },
];
