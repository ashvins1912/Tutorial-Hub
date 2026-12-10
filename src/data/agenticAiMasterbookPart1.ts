export const AGENTIC_AI_PDF_URL =
  '/assets/aistudio/Agentic_AI_Masterbook_16bb5069.pdf';

export type AgenticPillarId =
  | 'foundations'
  | 'reasoning-planning'
  | 'memory-rag'
  | 'tools-frameworks'
  | 'multi-agent'
  | 'safety-ops';

export interface AgenticPillarMeta {
  id: AgenticPillarId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface AgenticComparisonTable {
  id: string;
  title: string;
  chapterPage: number;
  questionNumber: number;
  headers: string[];
  rows: string[][];
}

export interface AgenticQAItem {
  number: number;
  chapterId: string;
  page: number;
  pillar: AgenticPillarId;
  question: string;
  answer: string;
  bullets?: string[];
  codeExample?: {
    label: string;
    language: string;
    code: string;
  };
  comparisonTable?: AgenticComparisonTable;
}

export interface AgenticChapter {
  id: string;
  page: number;
  qRange: string;
  title: string;
  pillar: AgenticPillarId;
  summary: string;
  diagramTitle?: string;
  diagramSubtitle?: string;
  mermaidCode?: string;
  keyTakeaways: string[];
}

export const AGENTIC_PILLARS: AgenticPillarMeta[] = [
  {
    id: 'foundations',
    label: 'Foundations & Architecture',
    shortLabel: 'Foundations',
    description: 'Core Agentic AI loops, autonomy levels, perception, planning, execution, and LLM brain mechanics.',
  },
  {
    id: 'reasoning-planning',
    label: 'Planning & Reasoning',
    shortLabel: 'Planning',
    description: 'Task decomposition, hierarchical planning, ReAct, Plan-and-Execute, Tree of Thoughts, and self-reflection.',
  },
  {
    id: 'memory-rag',
    label: 'Memory & RAG',
    shortLabel: 'Memory & RAG',
    description: 'Short-term, long-term, episodic, semantic memory, embeddings, hybrid search, reranking, and Agentic RAG.',
  },
  {
    id: 'tools-frameworks',
    label: 'Tools, MCP & Frameworks',
    shortLabel: 'Tools & LangGraph',
    description: 'Function calling, tool registries, MCP protocol, LangChain chains, LangGraph stateful graphs, and checkpoints.',
  },
  {
    id: 'multi-agent',
    label: 'Multi-Agent Systems',
    shortLabel: 'Multi-Agent',
    description: 'Supervisors, orchestrators, delegation, shared memory, centralized vs. decentralized coordination, and CrewAI/AutoGen.',
  },
  {
    id: 'safety-ops',
    label: 'Safety, Deployment & Evaluation',
    shortLabel: 'Safety & Ops',
    description: 'Guardrails, prompt injection defense, tracing, RAGAS, LLM-as-a-judge, Docker/Kubernetes, FinOps, and interview mastery.',
  },
];

export const AGENTIC_CHAPTERS_PART1: AgenticChapter[] = [
  {
    id: 'ch-01-intro',
    page: 1,
    qRange: 'Q1–Q10',
    title: 'Introduction to Agentic AI',
    pillar: 'foundations',
    summary:
      'Foundational definitions of Agentic AI and AI agents, the iterative plan-act-observe-improve loop, autonomy spectrum, agent taxonomies, and Traditional vs. Generative vs. Agentic AI.',
    diagramTitle: 'AI Agent Perception-Action Loop (Page 1)',
    diagramSubtitle:
      'An AI agent perceives environment inputs, reasons with an LLM, tools, and memory, executes actions, and updates via feedback observations.',
    mermaidCode: `flowchart LR
  ENV["Environment"] -->|"Perceive (Input)"| AGENT["AI Agent (LLM + Tools + Memory)"]
  AGENT -->|"Act (Output / Tool Call)"| ENV
  ENV -->|"Observe & Feedback"| LOOP["Learn & Improve"]
  LOOP -->|"Refine Plan"| AGENT`,
    keyTakeaways: [
      'Agentic AI shifts LLMs from single-turn content generation to multi-step goal completion with tool use and feedback loops.',
      'Core agent properties are autonomy, goal orientation, tool usage, memory, reasoning, and adaptability.',
      'Real-world agents span research assistants, coding/debugging agents, business workflow automation, and customer support.',
    ],
  },
  {
    id: 'ch-02-architecture',
    page: 2,
    qRange: 'Q11–Q20',
    title: 'AI Agent Architecture',
    pillar: 'foundations',
    summary:
      'Structural decomposition of autonomous agents: perception, planning, execution, memory, tools, control loops, feedback cycles, and reactive vs. deliberative architectures.',
    diagramTitle: 'Complete Autonomous AI Agent Architecture (Page 2)',
    diagramSubtitle:
      'Input flows through Perception, Planning, and Execution while drawing continuously on Memory and external Tools (APIs, Web, DB).',
    mermaidCode: `flowchart LR
  IN["User / Env Input"] --> PERC["Perception Module"]
  PERC --> PLAN["Planning Module (LLM Brain)"]
  PLAN --> EXEC["Execution Module"]
  EXEC --> OUT["Final Output / Action"]
  MEM["Memory Store (Short & Long-Term)"] <--> PLAN
  MEM <--> PERC
  TOOLS["External Tools (APIs · Web · DB)"] <--> EXEC
  OUT -->|"Feedback Observation"| PERC`,
    keyTakeaways: [
      'The LLM acts as the central reasoning brain while Perception, Memory, Tools, and Execution form the surrounding runtime.',
      'The agent control loop cycles Perceive → Plan → Act → Observe until termination criteria or goal completion are reached.',
      'Choose reactive agents for instant rule-driven tasks and deliberative agents for complex, multi-step goal planning.',
    ],
  },
  {
    id: 'ch-03-llms-reasoning',
    page: 3,
    qRange: 'Q21–Q30',
    title: 'LLMs & Reasoning for Agents',
    pillar: 'foundations',
    summary:
      'How LLMs power agentic reasoning via prompt engineering, Chain-of-Thought (CoT), ReAct prompting, zero-shot vs. few-shot prompting, structured JSON outputs, function calling, and core limitations.',
    diagramTitle: 'ReAct Reasoning & Acting Cycle (Page 3)',
    diagramSubtitle:
      'The LLM brain interleaves explicit Thought steps with concrete Tool Actions and grounded Observations.',
    mermaidCode: `flowchart LR
  GOAL["User Goal + Context"] --> THOUGHT["Thought (LLM Reasoning)"]
  THOUGHT -->|"Select Function + Args"| ACTION["Action (Tool / API Call)"]
  ACTION --> OBS["Observation (Tool Result)"]
  OBS -->|"Goal Met?"| DEC{"Done?"}
  DEC -->|"No: Iterate"| THOUGHT
  DEC -->|"Yes"| ANS["Structured Final Response"]`,
    keyTakeaways: [
      'Structured output generation (JSON/YAML schemas) turns free-form LLM text into reliable machine-parseable agent actions.',
      'Chain-of-Thought improves multi-step reasoning, while ReAct pairs reasoning traces directly with real tool observations.',
      'Production LLM agents must mitigate hallucinations, stale knowledge, latency/cost growth in loops, and brittle decision chains.',
    ],
  },
  {
    id: 'ch-04-planning',
    page: 4,
    qRange: 'Q31–Q40',
    title: 'Agent Planning & Reasoning',
    pillar: 'reasoning-planning',
    summary:
      'Task decomposition, goal-oriented and hierarchical planning, ReAct, Tree of Thoughts (ToT), self-reflection, self-correction, and iterative multi-step execution.',
    diagramTitle: 'Hierarchical Task Planning Breakdown (Page 4)',
    diagramSubtitle:
      'A high-level objective splits into sub-goals and concrete executable tool tasks.',
    mermaidCode: `flowchart TD
  G["High-Level Goal: Plan a Trip"] --> S1["Sub-Goal 1: Find Destination"]
  G --> S2["Sub-Goal 2: Book Travel"]
  G --> S3["Sub-Goal 3: Plan Itinerary"]
  S1 --> T1["Task: Search Destinations & Weather"]
  S2 --> T2["Task: Compare Flights & Hotels"]
  S2 --> T3["Task: Book Selected Options"]
  S3 --> T4["Task: Generate Day-by-Day Schedule"]`,
    keyTakeaways: [
      'Task decomposition breaks ambiguous goals into verifiable, ordered sub-tasks that map cleanly onto tool calls.',
      'Tree of Thoughts explores multiple candidate reasoning branches and evaluates/prunes them before committing.',
      'Self-reflection and self-correction let agents critique intermediate outputs and fix arithmetic, logic, or schema errors automatically.',
    ],
  },
  {
    id: 'ch-05-memory',
    page: 5,
    qRange: 'Q41–Q50',
    title: 'Memory in AI Agents',
    pillar: 'memory-rag',
    summary:
      'Taxonomy of agent memory (short-term, long-term, episodic, semantic, working), conversation history storage, semantic similarity retrieval, and persistent memory system design.',
    diagramTitle: 'Conversation & Vector Memory Retrieval Loop (Page 5)',
    diagramSubtitle:
      'Queries retrieve top-k semantically similar memories from a vector store to enrich the LLM context window.',
    mermaidCode: `flowchart LR
  MSG["User Query / Message"] --> EMB["Embed Query"]
  EMB --> VDB["Vector & Persistent Memory DB"]
  VDB -->|"Top-k Relevant Memories"| CTX["Working Context Window"]
  HIST["Short-Term Session History"] --> CTX
  CTX --> LLM["LLM Reasoning Engine"]
  LLM -->|"Store New Facts / Outcomes"| VDB
  LLM --> RESP["Personalized Response"]`,
    keyTakeaways: [
      'Working and short-term memory keep active session state in context; long-term memory persists across sessions.',
      'Episodic memory records past task outcomes and fixes, while semantic memory stores domain facts and structured rules.',
      'Production memory systems require metadata schemas, CRUD operations, summarization, TTL retention, and privacy controls.',
    ],
  },
  {
    id: 'ch-06-tools',
    page: 6,
    qRange: 'Q51–Q60',
    title: 'Tools & Function Calling',
    pillar: 'tools-frameworks',
    summary:
      'Tool calling vs. function calling, HTTP/API integration, tool registries, tool selection and execution pipelines, error handling, tools vs. plugins, custom tool creation, and secure execution.',
    diagramTitle: 'Tool Selection, Execution & Error Recovery Pipeline (Page 6)',
    diagramSubtitle:
      'Agents select tools from a central registry, validate typed schemas, execute inside sandboxes, and handle retries/fallbacks.',
    mermaidCode: `flowchart LR
  INTENT["User Intent"] --> REG["Tool Registry & Schemas"]
  REG --> SEL["LLM Selects Tool + JSON Args"]
  SEL --> VAL["Input Validation & Auth Check"]
  VAL --> EXEC["Sandboxed Tool / API Execution"]
  EXEC -->|"Success"| RES["Return Result to LLM"]
  EXEC -->|"Error / Timeout"| ERR["Retry / Fallback Tool / Graceful Notice"]
  ERR --> RES`,
    keyTakeaways: [
      'A tool registry centralizes tool names, descriptions, typed input schemas, and execution handlers for reliable discovery.',
      'Tools are focused callable functions (`get_weather()`); plugins bundle multiple tools, auth, and resources into packaged integrations.',
      'Secure tool execution mandates input sanitization, least-privilege scoped keys, timeouts, sandboxing, and audit logging.',
    ],
  },
  {
    id: 'ch-07-rag',
    page: 7,
    qRange: 'Q61–Q70',
    title: 'RAG & Knowledge Retrieval',
    pillar: 'memory-rag',
    summary:
      'Retrieval-Augmented Generation fundamentals, vector databases, embeddings, semantic vs. hybrid search, retrievers, rerankers, Agentic RAG, and Traditional vs. Agentic RAG comparison.',
    diagramTitle: 'Agentic RAG vs. Retrieval Pipeline (Page 7)',
    diagramSubtitle:
      'Agentic RAG plans multi-step queries, executes hybrid retrieval plus reranking, verifies evidence, and synthesizes grounded responses.',
    mermaidCode: `flowchart LR
  Q["User Query"] --> PLAN["Agent Query Planner"]
  PLAN --> RET["Hybrid Retriever (Vector + BM25)"]
  KB["Knowledge Base & Vector DB"] --> RET
  RET --> RERANK["Cross-Encoder Reranker"]
  RERANK -->|"Top Grounded Chunks"| VER["Agent Verify & Synthesize (LLM)"]
  VER -->|"Need More Evidence?"| PLAN
  VER -->|"Grounded Answer"| OUT["Cited Final Response"]`,
    keyTakeaways: [
      'RAG grounds LLM generation in fresh, private external knowledge without expensive model retraining.',
      'Hybrid search (semantic embeddings + BM25 keyword search) followed by a reranker maximizes both recall and precision.',
      'Agentic RAG replaces fixed single-shot retrieval with an agent that plans, verifies, and combines multiple retrieval tools.',
    ],
  },
  {
    id: 'ch-08-langchain-langgraph',
    page: 8,
    qRange: 'Q71–Q80',
    title: 'LangChain & LangGraph',
    pillar: 'tools-frameworks',
    summary:
      'LangChain chains and agent executors vs. LangGraph stateful cyclic workflows: nodes, edges, conditional routing, typed shared state, checkpoints, and production framework selection.',
    diagramTitle: 'LangGraph Stateful Conditional Routing Graph (Page 8)',
    diagramSubtitle:
      'Nodes mutate typed shared state while conditional edges route dynamically between tool execution, retries, and response generation.',
    mermaidCode: `flowchart LR
  START(("Start")) --> LLM["Node: LLM Decide / Plan"]
  LLM --> COND{"Need Tool Call?"}
  COND -->|"Yes"| TOOL["Node: Execute Tool"]
  TOOL -->|"Update State & Checkpoint"| LLM
  COND -->|"No"| RESP["Node: Generate Final Response"]
  RESP --> FINISH(("End"))`,
    keyTakeaways: [
      'LangChain excels at linear chains and rapid prototyping; LangGraph adds explicit shared state, cycles, and deterministic control flow.',
      'Conditional edges let the graph branch dynamically on state (e.g., invoke tool, retry on validation error, or escalate to human).',
      'Checkpoints persist graph state at every node boundary for crash recovery, pause/resume human approvals, and time-travel debugging.',
    ],
  },
  {
    id: 'ch-09-multi-agent',
    page: 9,
    qRange: 'Q81–Q90',
    title: 'Multi-Agent Systems (MAS)',
    pillar: 'multi-agent',
    summary:
      'Collaborative multi-agent architectures, supervisor and orchestrator agents, specialist delegation, agent-to-agent protocols, shared memory, centralized vs. decentralized designs, and MAS challenges.',
    diagramTitle: 'Orchestrated Multi-Agent Collaboration (Page 9)',
    diagramSubtitle:
      'An orchestrator decomposes the goal, delegates subtasks to specialist agents over shared memory, and synthesizes the final result.',
    mermaidCode: `flowchart TD
  USER["User Goal"] --> ORCH["Orchestrator / Supervisor Agent"]
  ORCH --> A["Research Agent"]
  ORCH --> B["Analysis Agent"]
  ORCH --> C["Writer / Reviewer Agent"]
  A <--> SM["Shared Memory & State Store"]
  B <--> SM
  C <--> SM
  A --> AGG["Result Aggregator"]
  B --> AGG
  C --> AGG
  AGG --> OUT["Final Synthesized Deliverable"]`,
    keyTakeaways: [
      'Specializing agents by role (research, analysis, coding, critique) improves modularity and performance on complex workflows.',
      'Centralized orchestration is simpler to trace and debug; decentralized peer-to-peer networks scale better but add coordination risk.',
      'Core MAS engineering challenges are coordination conflicts, multiplied token latency/cost, shared-state consistency, and partial failures.',
    ],
  },
  {
    id: 'ch-10-observability-eval',
    page: 10,
    qRange: 'Q91–Q100',
    title: 'Agent Observability & Evaluation',
    pillar: 'safety-ops',
    summary:
      'Tracing, logging, metrics, and evaluation pipelines for agents: task success, tool accuracy, latency/cost KPIs, LLM-as-a-judge, RAGAS, production monitoring, and observability platforms.',
    diagramTitle: 'End-to-End Agent Evaluation Pipeline (Page 10)',
    diagramSubtitle:
      'Production tasks emit full execution traces evaluated continuously by LLM judges, RAGAS metrics, and regression dashboards.',
    mermaidCode: `flowchart LR
  RUN["Run Agent on Benchmark / Live Tasks"] --> TRACE["Collect Spans, Tool Calls & Outputs"]
  TRACE --> EVAL["Evaluate (LLM-as-a-Judge · RAGAS · Task Checks)"]
  EVAL --> TRACK["Track KPIs (Success · Faithfulness · Latency · Cost)"]
  TRACK --> ALERT["Dashboards, Alerts & Prompt/Tool Iteration"]`,
    keyTakeaways: [
      'Observability rests on four pillars: end-to-end Tracing, structured Logging, quantitative Metrics, and continuous Evaluation.',
      'Track five core agent metrics: task success rate, response quality, tool usage accuracy, latency, and total token/API cost.',
      'Combine automated evaluation (RAGAS, LLM-as-a-judge, deterministic assertions) with targeted human review for high-stakes domains.',
    ],
  },
];

export const AGENTIC_QA_PART1: AgenticQAItem[] = [
  // ================= PAGE 1: Q1–Q10 (Introduction to Agentic AI) =================
  {
    number: 1,
    chapterId: 'ch-01-intro',
    page: 1,
    pillar: 'foundations',
    question: 'What is Agentic AI?',
    answer:
      'Agentic AI refers to AI systems (agents) that can autonomously plan, make decisions, invoke external tools, and execute multi-step actions to achieve a user goal with minimal human intervention.',
    bullets: [
      'Goal-driven and action-oriented rather than single-turn text generation.',
      'Actively uses external tools such as APIs, databases, web search, and code runners.',
      'Operates in a continuous feedback loop: plan → act → observe → improve.',
    ],
  },
  {
    number: 2,
    chapterId: 'ch-01-intro',
    page: 1,
    pillar: 'foundations',
    question: 'What is an AI agent?',
    answer:
      'An AI agent is an autonomous software entity that perceives inputs from its environment, reasons over context using an LLM and memory, and takes actions via tools to accomplish specific goals.',
    bullets: [
      'Perceives structured or unstructured environment signals (user prompt, API payloads, files, sensors).',
      'Combines an LLM reasoning core with memory and callable tools.',
      'Observes the result of each action to decide the next step until the goal is achieved.',
    ],
  },
  {
    number: 3,
    chapterId: 'ch-01-intro',
    page: 1,
    pillar: 'foundations',
    question: 'What are the key characteristics of an AI agent?',
    answer:
      'Production-grade AI agents are distinguished by six foundational capabilities that work together across multi-step tasks.',
    bullets: [
      'Autonomy: Operates independently without constant step-by-step prompting.',
      'Goal-oriented: Aligns every decision and tool call toward an explicit objective.',
      'Tool usage: Interacts with APIs, databases, search engines, and execution environments.',
      'Memory: Retains session context and long-term user/domain state.',
      'Reasoning: Decomposes problems, evaluates trade-offs, and selects next actions.',
      'Adaptability: Adjusts plans dynamically when observations or tool results change.',
    ],
  },
  {
    number: 4,
    chapterId: 'ch-01-intro',
    page: 1,
    pillar: 'foundations',
    question: 'How does Agentic AI work?',
    answer:
      'Agentic AI works through an iterative five-step execution loop that turns a high-level goal into verified real-world outcomes.',
    bullets: [
      '1. Understand Goal: Parse the user objective, constraints, and success criteria.',
      '2. Plan: Decompose the goal into ordered sub-tasks and pick candidate strategies.',
      '3. Use Tools: Execute actions via APIs, databases, web search, or code interpreters.',
      '4. Observe & Get Feedback: Inspect tool outputs, errors, and environment changes.',
      '5. Learn & Improve: Refine the plan, correct mistakes, and iterate until completion.',
    ],
  },
  {
    number: 5,
    chapterId: 'ch-01-intro',
    page: 1,
    pillar: 'foundations',
    question: 'What is the difference between Traditional AI and Agentic AI?',
    answer:
      'Traditional AI performs narrow, predefined single-step predictions or scripted responses, whereas Agentic AI plans across multiple steps, uses tools, and pursues open-ended goals autonomously.',
    comparisonTable: {
      id: 'tbl-traditional-vs-agentic',
      title: 'Traditional AI vs. Agentic AI',
      chapterPage: 1,
      questionNumber: 5,
      headers: ['Dimension', 'Traditional AI', 'Agentic AI'],
      rows: [
        ['Goal', 'Executes a specific, narrow task', 'Pursues a broader goal autonomously'],
        ['Autonomy', 'Low — follows fixed pipelines or rules', 'High — decides steps dynamically'],
        ['Tool Use', 'Usually none or hardcoded integrations', 'Actively selects APIs, web, and DB tools'],
        ['Planning', 'Limited or none', 'Multi-step decomposition and replanning'],
        ['Example', 'Rule/FAQ chatbot or spam classifier', 'Research assistant or autonomous coding agent'],
      ],
    },
  },
  {
    number: 6,
    chapterId: 'ch-01-intro',
    page: 1,
    pillar: 'foundations',
    question: 'What is the difference between Generative AI and Agentic AI?',
    answer:
      'Generative AI focuses on producing content (text, code, images, audio) in response to a prompt, while Agentic AI wraps generative models with planning, memory, tool calling, and feedback loops to actually complete multi-step tasks.',
    bullets: [
      'Generative AI answers "draft an email"; Agentic AI researches context, drafts the email, verifies recipients, and sends it.',
      'Generative AI is typically stateless single-turn; Agentic AI maintains state across iterative reasoning-action cycles.',
    ],
  },
  {
    number: 7,
    chapterId: 'ch-01-intro',
    page: 1,
    pillar: 'foundations',
    question: 'What is an autonomous AI agent?',
    answer:
      'An autonomous AI agent is an agent capable of independently formulating plans, making decisions, executing external actions, and adapting to unexpected results without continuous human guidance.',
  },
  {
    number: 8,
    chapterId: 'ch-01-intro',
    page: 1,
    pillar: 'foundations',
    question: 'What is agent autonomy?',
    answer:
      'Agent autonomy measures the degree of independence an AI agent has to reason, choose tools, and perform actions on its own to achieve an objective—ranging from human-in-the-loop approval at every step to fully unsupervised execution within policy guardrails.',
  },
  {
    number: 9,
    chapterId: 'ch-01-intro',
    page: 1,
    pillar: 'foundations',
    question: 'What are the different types of AI agents?',
    answer:
      'Classical and modern AI systems categorize agents into five progressively more capable archetypes.',
    bullets: [
      'Reactive Agents: Respond directly to current inputs without maintaining internal plans or long-term state.',
      'Deliberative Agents: Build internal models and reason over multi-step plans before acting.',
      'Goal-Based Agents: Select actions specifically to satisfy explicit target states or objectives.',
      'Utility-Based Agents: Optimize among competing plans using a utility/cost function (speed, accuracy, budget).',
      'Learning Agents: Improve policy, prompts, memory, or tool selection from historical feedback and outcomes.',
    ],
  },
  {
    number: 10,
    chapterId: 'ch-01-intro',
    page: 1,
    pillar: 'foundations',
    question: 'What are real-world applications of Agentic AI?',
    answer:
      'Agentic AI is deployed wherever workflows combine reasoning with multi-system execution.',
    bullets: [
      'AI Research Assistants: Search literature, extract findings, cross-check citations, and write reports.',
      'Coding Agents: Plan changes, write code, run test suites, debug failures, and open pull requests.',
      'Business Automation: Process invoices, reconcile CRM/ERP records, and trigger multi-app workflows.',
      'Customer Support Agents: Look up orders, execute refunds within policy, and escalate edge cases.',
      'Personal Productivity Agents: Manage calendars, triage inbox threads, and schedule travel end to end.',
    ],
  },

  // ================= PAGE 2: Q11–Q20 (AI Agent Architecture) =================
  {
    number: 11,
    chapterId: 'ch-02-architecture',
    page: 2,
    pillar: 'foundations',
    question: 'What is an AI agent architecture?',
    answer:
      'An AI agent architecture is the structured software design defining how perception, planning, memory, tools, execution, and feedback modules interact to turn goals into reliable actions.',
  },
  {
    number: 12,
    chapterId: 'ch-02-architecture',
    page: 2,
    pillar: 'foundations',
    question: 'What are the main components of an AI agent?',
    answer:
      'Six tightly coupled subsystems make up a complete autonomous agent architecture.',
    bullets: [
      'Perception: Ingests and structures inputs from users, APIs, files, or sensors.',
      'Planning: Decomposes goals into ordered steps and picks strategies.',
      'Memory: Persists working session state and long-term facts/experiences.',
      'Tools: Callable interfaces to external APIs, databases, search, and code execution.',
      'Execution: Invokes tools, enforces schemas/timeouts, and collects structured results.',
      'Feedback: Evaluates outcomes against the goal to guide retries or refinement.',
    ],
  },
  {
    number: 13,
    chapterId: 'ch-02-architecture',
    page: 2,
    pillar: 'foundations',
    question: 'What is the role of an LLM in an AI agent?',
    answer:
      'The LLM serves as the agent’s cognitive brain: it interprets the user goal, synthesizes retrieved memory, plans the next steps, chooses which tools and arguments to invoke, evaluates tool observations, and composes the final response.',
  },
  {
    number: 14,
    chapterId: 'ch-02-architecture',
    page: 2,
    pillar: 'foundations',
    question: 'What is the perception module?',
    answer:
      'The perception module ingests raw signals from user queries, uploaded documents, web responses, API webhooks, or sensors, normalizes and extracts key entities, and converts them into structured context the planning module can reason over.',
  },
  {
    number: 15,
    chapterId: 'ch-02-architecture',
    page: 2,
    pillar: 'foundations',
    question: 'What is the planning module?',
    answer:
      'The planning module formulates an actionable step-by-step plan by understanding the objective, decomposing it into dependent sub-tasks, ordering execution, and mapping each step to the right tool.',
  },
  {
    number: 16,
    chapterId: 'ch-02-architecture',
    page: 2,
    pillar: 'foundations',
    question: 'What is the execution module?',
    answer:
      'The execution module carries out planned actions by invoking registered tools and external APIs (search, SQL queries, Python execution, REST calls), handling retries/timeouts, and returning structured results back to the LLM.',
  },
  {
    number: 17,
    chapterId: 'ch-02-architecture',
    page: 2,
    pillar: 'foundations',
    question: 'What is the feedback loop in AI agents?',
    answer:
      'The feedback loop is the continuous cycle of Act → Evaluate Result → Learn / Update State, enabling the agent to verify whether an action moved closer to the goal and adjust subsequent decisions accordingly.',
  },
  {
    number: 18,
    chapterId: 'ch-02-architecture',
    page: 2,
    pillar: 'foundations',
    question: 'What is an agent control loop?',
    answer:
      'The agent control loop is the core runtime execution cycle that keeps the agent running until the objective is met or a step/budget limit triggers: Perceive (Input) → Plan (Decide next step) → Act (Call tools) → Observe & Get Feedback (Inspect result) → Repeat.',
  },
  {
    number: 19,
    chapterId: 'ch-02-architecture',
    page: 2,
    pillar: 'foundations',
    question: 'What is the difference between reactive and deliberative agents?',
    answer:
      'Reactive agents map current inputs immediately to actions for low-latency simple tasks, whereas deliberative agents maintain an internal world/goal model and construct multi-step plans before acting.',
    comparisonTable: {
      id: 'tbl-reactive-vs-deliberative',
      title: 'Reactive vs. Deliberative Agents',
      chapterPage: 2,
      questionNumber: 19,
      headers: ['Aspect', 'Reactive Agent', 'Deliberative Agent'],
      rows: [
        ['Approach', 'Instant response to current stimulus', 'Plans ahead before taking action'],
        ['Reasoning', 'Simple condition-action or rule-based', 'Goal-driven and model-based reasoning'],
        ['Use Case', 'Real-time, predictable simple tasks', 'Complex multi-step problem solving'],
        ['Example', 'FAQ chatbot or alert router', 'Research assistant or coding agent'],
      ],
    },
  },
  {
    number: 20,
    chapterId: 'ch-02-architecture',
    page: 2,
    pillar: 'foundations',
    question: 'Explain the complete architecture of an autonomous AI agent.',
    answer:
      'An autonomous AI agent routes incoming inputs through Perception into a Planning loop powered by an LLM, which consults Memory (short-term context + long-term vector/SQL stores) and dispatches steps to an Execution runtime connected to Tools (APIs, web, databases). Outputs are observed via a feedback loop until completion criteria are satisfied.',
    bullets: [
      'Input Layer: User prompt, events, documents, and environment observations.',
      'Cognitive Core: Perception → Planning (LLM) → Execution backed by Memory and Tools.',
      'Feedback & Guardrails: Validation, retry policies, step limits, and final output synthesis.',
    ],
  },

  // ================= PAGE 3: Q21–Q30 (LLMs & Reasoning for Agents) =================
  {
    number: 21,
    chapterId: 'ch-03-llms-reasoning',
    page: 3,
    pillar: 'foundations',
    question: 'What is an LLM (Large Language Model)?',
    answer:
      'A Large Language Model is a deep neural network (typically Transformer-based) trained on massive text and code corpora to understand, generate, summarize, and reason over natural language and structured formats (e.g., GPT-4o, Claude, Gemini, Llama).',
  },
  {
    number: 22,
    chapterId: 'ch-03-llms-reasoning',
    page: 3,
    pillar: 'foundations',
    question: 'How do LLMs power AI agents?',
    answer:
      'LLMs function as the agent’s reasoning engine: given the user goal, retrieved context/memory, and available tool schemas, the LLM decides how to break down the task, reasons over intermediate results, emits structured tool calls, and produces the final deliverable.',
  },
  {
    number: 23,
    chapterId: 'ch-03-llms-reasoning',
    page: 3,
    pillar: 'foundations',
    question: 'What is prompt engineering?',
    answer:
      'Prompt engineering is the practice of crafting clear instructions, constraints, roles, context, and output formats so an LLM produces accurate, deterministic, and reliable results.',
    codeExample: {
      label: 'Weak vs. Well-Engineered Prompt (Page 3)',
      language: 'text',
      code: `# Weak Prompt
Write a report.

# Engineered Prompt
Write a 200-word executive report on Agentic AI covering:
1. Core architectural benefits
2. Two enterprise use cases
3. Primary production risks
Return clean bullet points with concrete metrics.`,
    },
  },
  {
    number: 24,
    chapterId: 'ch-03-llms-reasoning',
    page: 3,
    pillar: 'foundations',
    question: 'What is Chain-of-Thought (CoT) reasoning?',
    answer:
      'Chain-of-Thought (CoT) prompting instructs the LLM to explicitly write out intermediate reasoning steps ("Solve this step by step...") before giving a final answer, significantly improving accuracy on arithmetic, logic, and multi-hop planning tasks.',
  },
  {
    number: 25,
    chapterId: 'ch-03-llms-reasoning',
    page: 3,
    pillar: 'foundations',
    question: 'What is ReAct prompting?',
    answer:
      'ReAct (Reasoning + Acting) is a prompting paradigm where the agent alternates between Thought (internal reasoning), Action (invoking a tool with arguments), and Observation (reading the tool result) in a loop until the goal is resolved.',
  },
  {
    number: 26,
    chapterId: 'ch-03-llms-reasoning',
    page: 3,
    pillar: 'foundations',
    question: 'What is zero-shot reasoning?',
    answer:
      'Zero-shot reasoning asks the LLM to solve a task purely from instructions without supplying worked examples in the prompt, relying on the model’s pre-trained and instruction-tuned knowledge.',
  },
  {
    number: 27,
    chapterId: 'ch-03-llms-reasoning',
    page: 3,
    pillar: 'foundations',
    question: 'What is few-shot prompting?',
    answer:
      'Few-shot prompting includes a small set of input-output demonstrations inside the prompt so the LLM matches the exact reasoning style, schema, and edge-case conventions required.',
    codeExample: {
      label: 'Few-Shot JSON Normalization Example (Page 3)',
      language: 'text',
      code: `Convert each key-value pair to strict JSON:
Input: name: Abhi  -> Output: {"name": "Abhi"}
Input: age: 20     -> Output: {"age": 20}
Input: role: AI    -> Output: {"role": "AI"}`,
    },
  },
  {
    number: 28,
    chapterId: 'ch-03-llms-reasoning',
    page: 3,
    pillar: 'foundations',
    question: 'What is structured output generation?',
    answer:
      'Structured output generation constrains the LLM to emit strictly typed, machine-readable formats (JSON Schema, YAML, Pydantic models) so downstream agent code and APIs can parse outputs reliably without brittle regexes.',
    codeExample: {
      label: 'Structured Agent Action Payload (Page 3)',
      language: 'json',
      code: `{
  "task": "send_email",
  "to": "user@example.com",
  "status": "success"
}`,
    },
  },
  {
    number: 29,
    chapterId: 'ch-03-llms-reasoning',
    page: 3,
    pillar: 'foundations',
    question: 'What is function calling?',
    answer:
      'Function calling is a structured model capability allowing an LLM to select a predefined function/tool and emit valid JSON arguments for the host runtime to execute and feed back into the conversation.',
  },
  {
    number: 30,
    chapterId: 'ch-03-llms-reasoning',
    page: 3,
    pillar: 'foundations',
    question: 'What are the limitations of LLM-based agents?',
    answer:
      'LLM agents face five practical constraints that engineers must design around in production.',
    bullets: [
      'Hallucinations: Models can fabricate facts, tool parameters, or citations if ungrounded.',
      'Limited real-time knowledge: Base weights are static and require RAG or live API tools.',
      'Suboptimal long-horizon decisions: Error compounding across many sequential turns.',
      'Cost and latency overhead: Multi-step loops multiply token consumption and wall-clock time.',
      'Safety and reliability gaps: Requires explicit guardrails, sandboxing, and monitoring.',
    ],
  },

  // ================= PAGE 4: Q31–Q40 (Agent Planning & Reasoning) =================
  {
    number: 31,
    chapterId: 'ch-04-planning',
    page: 4,
    pillar: 'reasoning-planning',
    question: 'What is planning in Agentic AI?',
    answer:
      'Planning is the process by which an agent determines an ordered sequence of actions to reach a goal, weighing available tools, constraints, memory, and potential dependencies before executing.',
  },
  {
    number: 32,
    chapterId: 'ch-04-planning',
    page: 4,
    pillar: 'reasoning-planning',
    question: 'What is task decomposition?',
    answer:
      'Task decomposition breaks a broad, complex goal (e.g., "Prepare a project report") into smaller, concrete sub-tasks that can be solved and verified sequentially or in parallel.',
    bullets: [
      'Step 1: Collect source data and metrics.',
      'Step 2: Analyze trends and anomalies.',
      'Step 3: Draft structured report sections.',
      'Step 4: Summarize key takeaways and verify citations.',
    ],
  },
  {
    number: 33,
    chapterId: 'ch-04-planning',
    page: 4,
    pillar: 'reasoning-planning',
    question: 'What is goal-oriented planning?',
    answer:
      'Goal-oriented planning works backward or forward from an explicit target outcome (e.g., Goal: "Book a flight" → Plan: Find flights → Compare fares/times → Book → Action: Invoke travel APIs) while checking progress against the goal state at every step.',
  },
  {
    number: 34,
    chapterId: 'ch-04-planning',
    page: 4,
    pillar: 'reasoning-planning',
    question: 'What is hierarchical planning?',
    answer:
      'Hierarchical planning organizes complex objectives into multiple abstraction layers—from a high-level goal ("Plan a Trip") down to intermediate sub-goals ("Find Destination", "Book Travel", "Plan Itinerary") and atomic executable tool tasks ("Search", "Compare & Book", "Create Schedule").',
  },
  {
    number: 35,
    chapterId: 'ch-04-planning',
    page: 4,
    pillar: 'reasoning-planning',
    question: 'What is the ReAct framework?',
    answer:
      'ReAct (Reason + Act) interleaves natural-language reasoning traces with real tool executions so each reasoning step is grounded in fresh observations rather than pure internal speculation.',
  },
  {
    number: 36,
    chapterId: 'ch-04-planning',
    page: 4,
    pillar: 'reasoning-planning',
    question: 'What is Tree of Thoughts (ToT)?',
    answer:
      'Tree of Thoughts extends Chain-of-Thought by exploring multiple candidate reasoning paths as branches in a tree, scoring each branch with heuristic or LLM evaluation, pruning dead ends, and backtracking when needed to select the optimal path.',
  },
  {
    number: 37,
    chapterId: 'ch-04-planning',
    page: 4,
    pillar: 'reasoning-planning',
    question: 'What is self-reflection in AI agents?',
    answer:
      'Self-reflection is an agent’s ability to critique its own outputs, tool choices, or intermediate reasoning against rubrics and constraints to spot omissions or errors before finalizing a response.',
  },
  {
    number: 38,
    chapterId: 'ch-04-planning',
    page: 4,
    pillar: 'reasoning-planning',
    question: 'What is self-correction?',
    answer:
      'Self-correction happens when an agent detects a factual, logical, or execution mistake (for instance, revising an incorrect sum from "The total is 25" to "The total is 30" after re-verifying or running a calculator tool) and updates its plan or answer automatically.',
  },
  {
    number: 39,
    chapterId: 'ch-04-planning',
    page: 4,
    pillar: 'reasoning-planning',
    question: 'What is iterative reasoning?',
    answer:
      'Iterative reasoning refines hypotheses, plans, and drafts across repeated cycles—incorporating new tool results, compiler errors, or critic feedback on each pass until quality criteria are met.',
  },
  {
    number: 40,
    chapterId: 'ch-04-planning',
    page: 4,
    pillar: 'reasoning-planning',
    question: 'How does an AI agent solve complex multi-step tasks?',
    answer:
      'It combines planning, reasoning, memory, tool execution, and feedback in a closed five-stage cycle.',
    bullets: [
      '1. Understand Goal: Clarify objective, constraints, and acceptance criteria.',
      '2. Break into Tasks: Decompose into ordered, manageable sub-tasks.',
      '3. Plan & Execute: Invoke appropriate tools and track intermediate state.',
      '4. Get Feedback & Evaluate: Inspect tool outputs and self-reflect on gaps.',
      '5. Improve & Iterate: Replan or refine until the complete objective succeeds.',
    ],
  },

  // ================= PAGE 5: Q41–Q50 (Memory in AI Agents) =================
  {
    number: 41,
    chapterId: 'ch-05-memory',
    page: 5,
    pillar: 'memory-rag',
    question: 'What is memory in Agentic AI?',
    answer:
      'Memory is the mechanism that lets an AI agent store, retrieve, and reuse past interactions, user preferences, domain knowledge, and intermediate task states to make coherent, personalized decisions over time.',
  },
  {
    number: 42,
    chapterId: 'ch-05-memory',
    page: 5,
    pillar: 'memory-rag',
    question: 'What are the different types of agent memory?',
    answer:
      'Agent memory architectures typically model five complementary memory types.',
    bullets: [
      'Short-Term Memory: Current session messages and immediate interaction state.',
      'Long-Term Memory: Persistent cross-session preferences, profiles, and history.',
      'Episodic Memory: Specific past experiences, events, and what worked/failed.',
      'Semantic Memory: General domain concepts, facts, and structured knowledge.',
      'Working Memory: Active scratchpad holding the current goal and live intermediate steps.',
    ],
  },
  {
    number: 43,
    chapterId: 'ch-05-memory',
    page: 5,
    pillar: 'memory-rag',
    question: 'What is short-term memory?',
    answer:
      'Short-term memory holds temporary, session-scoped context such as recent conversation turns and active task steps inside the LLM context window or transient cache, typically cleared or archived when the session ends.',
  },
  {
    number: 44,
    chapterId: 'ch-05-memory',
    page: 5,
    pillar: 'memory-rag',
    question: 'What is long-term memory?',
    answer:
      'Long-term memory persists durable information across sessions in external storage—such as user preferences ("User prefers Python"), completed projects, and learned heuristics—so the agent does not start from scratch every conversation.',
  },
  {
    number: 45,
    chapterId: 'ch-05-memory',
    page: 5,
    pillar: 'memory-rag',
    question: 'What is episodic memory?',
    answer:
      'Episodic memory records time-stamped past events and task trajectories—what happened, what action was taken, and the outcome (e.g., "Last time the user hit this Docker port conflict, updating compose resolved it")—allowing experience-based recall.',
  },
  {
    number: 46,
    chapterId: 'ch-05-memory',
    page: 5,
    pillar: 'memory-rag',
    question: 'What is semantic memory?',
    answer:
      'Semantic memory stores general world and domain facts independent of a single conversation (e.g., "Docker is a containerization platform" or internal company API contracts), enabling factual reasoning.',
  },
  {
    number: 47,
    chapterId: 'ch-05-memory',
    page: 5,
    pillar: 'memory-rag',
    question: 'What is working memory?',
    answer:
      'Working memory is the small, dynamically updated scratchpad actively held during multi-step reasoning—containing the current goal, open plan steps, recent tool outputs, and temporary variables.',
  },
  {
    number: 48,
    chapterId: 'ch-05-memory',
    page: 5,
    pillar: 'memory-rag',
    question: 'How does an AI agent store conversation history?',
    answer:
      'Conversation turns are appended to an in-memory buffer for active sessions and persisted to a relational database (PostgreSQL), cache (Redis), or vector database, with relevant recent turns or summaries injected back into the LLM prompt on each step.',
  },
  {
    number: 49,
    chapterId: 'ch-05-memory',
    page: 5,
    pillar: 'memory-rag',
    question: 'What is memory retrieval?',
    answer:
      'Memory retrieval converts the current query or task state into an embedding, runs similarity search (optionally combined with metadata filters) against a vector database, and returns the top-k most relevant memories to augment the prompt.',
  },
  {
    number: 50,
    chapterId: 'ch-05-memory',
    page: 5,
    pillar: 'memory-rag',
    question: 'How do you design a persistent memory system for AI agents?',
    answer:
      'Combine structured persistence with semantic indexing and strict lifecycle governance.',
    bullets: [
      'Capture high-signal items only: user preferences, verified facts, and task outcomes.',
      'Store embeddings in a vector DB alongside structured metadata (user_id, timestamp, source, confidence).',
      'Support full CRUD (create, read, update, forget/delete) so outdated facts can be corrected.',
      'Apply summarization, compaction, TTL retention policies, and PII/privacy controls.',
    ],
  },

  // ================= PAGE 6: Q51–Q60 (Tools & Function Calling) =================
  {
    number: 51,
    chapterId: 'ch-06-tools',
    page: 6,
    pillar: 'tools-frameworks',
    question: 'What is tool calling in Agentic AI?',
    answer:
      'Tool calling is the capability of an AI agent to invoke external utilities—APIs, databases, web search, calculators, or code sandboxes—to obtain real-time facts or execute real-world actions beyond the LLM’s frozen weights.',
  },
  {
    number: 52,
    chapterId: 'ch-06-tools',
    page: 6,
    pillar: 'tools-frameworks',
    question: 'What is function calling?',
    answer:
      'Function calling is the structured protocol through which an LLM picks a registered function name and emits schema-compliant JSON arguments; the application runtime executes the function and returns the result to the LLM for further reasoning.',
  },
  {
    number: 53,
    chapterId: 'ch-06-tools',
    page: 6,
    pillar: 'tools-frameworks',
    question: 'How do AI agents interact with external APIs?',
    answer:
      'Developers wrap external HTTP/REST/GraphQL APIs inside typed tool functions with clear descriptions and parameter schemas. When the LLM emits a tool call (e.g., `get_weather(city="Bengaluru")`), the runtime calls OpenWeather API and passes `"Clear, 26°C"` back to the agent.',
  },
  {
    number: 54,
    chapterId: 'ch-06-tools',
    page: 6,
    pillar: 'tools-frameworks',
    question: 'What is a tool registry?',
    answer:
      'A tool registry is a central catalog storing every tool’s unique name, natural-language description, JSON/Pydantic input schema, permission scope, and execution handler so agents can dynamically discover and invoke approved tools.',
  },
  {
    number: 55,
    chapterId: 'ch-06-tools',
    page: 6,
    pillar: 'tools-frameworks',
    question: 'What is tool selection?',
    answer:
      'Tool selection is the LLM reasoning step that matches the user’s intent and current task state against available tool descriptions and schemas to choose the most appropriate tool (or sequence of tools).',
  },
  {
    number: 56,
    chapterId: 'ch-06-tools',
    page: 6,
    pillar: 'tools-frameworks',
    question: 'What is tool execution?',
    answer:
      'Tool execution is the runtime lifecycle: Select Tool → Prepare & Validate Arguments → Execute External Call → Capture Structured Output or Error → Return Observation to the Agent.',
  },
  {
    number: 57,
    chapterId: 'ch-06-tools',
    page: 6,
    pillar: 'tools-frameworks',
    question: 'How does an agent handle tool execution errors?',
    answer:
      'Resilient agents detect failures (timeouts, 4xx/5xx API errors, invalid schemas), feed structured error context back to the LLM to retry with corrected arguments, switch to a fallback tool, or inform the user cleanly when recovery fails.',
  },
  {
    number: 58,
    chapterId: 'ch-06-tools',
    page: 6,
    pillar: 'tools-frameworks',
    question: 'What is the difference between tools and plugins?',
    answer:
      'Tools are individual callable functions targeting a single action, whereas plugins are packaged integrations bundling multiple related tools, authentication, and resources together.',
    comparisonTable: {
      id: 'tbl-tools-vs-plugins',
      title: 'Tools vs. Plugins',
      chapterPage: 6,
      questionNumber: 58,
      headers: ['Dimension', 'Tools', 'Plugins'],
      rows: [
        ['Meaning', 'Callable function or atomic action', 'Packaged third-party integration bundle'],
        ['Scope', 'Specific and tightly focused', 'Broader collection of tools, auth, and resources'],
        ['Example', 'get_weather(), run_sql(), search()', 'Web-browsing plugin or GitHub integration plugin'],
      ],
    },
  },
  {
    number: 59,
    chapterId: 'ch-06-tools',
    page: 6,
    pillar: 'tools-frameworks',
    question: 'How do you build custom tools for AI agents?',
    answer:
      'Follow a repeatable five-step contract so the LLM invokes custom tools reliably.',
    bullets: [
      '1. Define clear purpose and exact boundaries of when the tool should be called.',
      '2. Implement the deterministic execution function with clean error messages.',
      '3. Define a strict typed input schema (Pydantic / JSON Schema) with field descriptions.',
      '4. Register the tool in the agent’s tool registry with auth/timeout config.',
      '5. Test with realistic user queries, missing fields, and edge-case failure scenarios.',
    ],
  },
  {
    number: 60,
    chapterId: 'ch-06-tools',
    page: 6,
    pillar: 'tools-frameworks',
    question: 'How do you implement secure tool execution?',
    answer:
      'Treat every LLM-generated tool argument as untrusted input and enforce defense in depth.',
    bullets: [
      'Validate and sanitize all parameters against strict allowlists and schemas.',
      'Use scoped, least-privilege API tokens (read-only where writes are unnecessary).',
      'Enforce strict execution timeouts, rate limits, and step/cost budgets.',
      'Run code or shell tools inside isolated sandboxes (containers/microVMs).',
      'Record immutable audit logs and alerts for every sensitive tool invocation.',
    ],
  },

  // ================= PAGE 7: Q61–Q70 (RAG & Knowledge Retrieval) =================
  {
    number: 61,
    chapterId: 'ch-07-rag',
    page: 7,
    pillar: 'memory-rag',
    question: 'What is RAG (Retrieval-Augmented Generation)?',
    answer:
      'RAG combines retrieving relevant passages from an external knowledge base with LLM generation so the model produces accurate, up-to-date, and source-grounded answers without modifying model weights.',
  },
  {
    number: 62,
    chapterId: 'ch-07-rag',
    page: 7,
    pillar: 'memory-rag',
    question: 'Why do AI agents need RAG?',
    answer:
      'RAG equips agents with dynamic, private, and verifiable knowledge at runtime.',
    bullets: [
      'Access domain-specific enterprise docs and continuously updated information.',
      'Dramatically reduce hallucinations by grounding answers in retrieved evidence.',
      'Enable citations and source attribution for auditability.',
      'Scale to millions of documents far larger than any single context window.',
    ],
  },
  {
    number: 63,
    chapterId: 'ch-07-rag',
    page: 7,
    pillar: 'memory-rag',
    question: 'What is a vector database?',
    answer:
      'A vector database is a specialized datastore optimized for indexing and querying high-dimensional numeric embeddings using approximate nearest-neighbor (ANN) algorithms (such as HNSW or IVF) for fast semantic similarity search.',
  },
  {
    number: 64,
    chapterId: 'ch-07-rag',
    page: 7,
    pillar: 'memory-rag',
    question: 'What are embeddings?',
    answer:
      'Embeddings are dense floating-point vectors generated by an encoder model that map text, code, or images into a high-dimensional semantic space where conceptually similar items lie close together.',
  },
  {
    number: 65,
    chapterId: 'ch-07-rag',
    page: 7,
    pillar: 'memory-rag',
    question: 'What is semantic search?',
    answer:
      'Semantic search retrieves documents based on conceptual meaning and context (measuring cosine similarity or dot product between query and document embeddings) rather than relying solely on exact keyword overlap.',
  },
  {
    number: 66,
    chapterId: 'ch-07-rag',
    page: 7,
    pillar: 'memory-rag',
    question: 'What is hybrid search?',
    answer:
      'Hybrid search fuses dense semantic vector search with sparse lexical/keyword search (such as BM25) using rank fusion (e.g., Reciprocal Rank Fusion) to capture both conceptual intent and exact identifiers, error codes, or acronyms.',
  },
  {
    number: 67,
    chapterId: 'ch-07-rag',
    page: 7,
    pillar: 'memory-rag',
    question: 'What is a retriever?',
    answer:
      'A retriever is the component responsible for taking a query, searching one or more knowledge stores (vector DBs, search indexes, SQL tables), and returning the top-k candidate chunks most relevant to answering the query.',
  },
  {
    number: 68,
    chapterId: 'ch-07-rag',
    page: 7,
    pillar: 'memory-rag',
    question: 'What is a reranker?',
    answer:
      'A reranker (typically a cross-encoder model) jointly scores the query against each initially retrieved candidate chunk and re-orders them by fine-grained relevance so only the highest-signal context enters the LLM prompt.',
  },
  {
    number: 69,
    chapterId: 'ch-07-rag',
    page: 7,
    pillar: 'memory-rag',
    question: 'What is Agentic RAG?',
    answer:
      'Agentic RAG embeds retrieval inside an autonomous agent loop: the agent actively rewrites queries, chooses among multiple search/DB/API tools, grades retrieved evidence, runs follow-up searches if context is weak, and then synthesizes a verified response.',
  },
  {
    number: 70,
    chapterId: 'ch-07-rag',
    page: 7,
    pillar: 'memory-rag',
    question: 'What is the difference between Traditional RAG and Agentic RAG?',
    answer:
      'Traditional RAG runs a fixed single-pass retrieve-then-generate pipeline, whereas Agentic RAG lets an agent plan, iterate, verify, and orchestrate multiple tools across complex multi-source queries.',
    comparisonTable: {
      id: 'tbl-traditional-vs-agentic-rag',
      title: 'Traditional RAG vs. Agentic RAG',
      chapterPage: 7,
      questionNumber: 70,
      headers: ['Dimension', 'Traditional RAG', 'Agentic RAG'],
      rows: [
        ['Approach', 'Fixed Retrieve → Generate', 'Plan → Retrieve → Verify → Reason → Generate'],
        ['Control Flow', 'Single linear pipeline', 'Agent-driven multi-step adaptive loop'],
        ['Tool Usage', 'Mostly single vector store search', 'Vector DB, SQL, web search, and external APIs'],
        ['Best Use Case', 'Simple FAQ and single-doc Q&A', 'Complex multi-source research and synthesis'],
        ['Example', 'Company policy FAQ bot', 'Autonomous market or technical research agent'],
      ],
    },
  },

  // ================= PAGE 8: Q71–Q80 (LangChain & LangGraph) =================
  {
    number: 71,
    chapterId: 'ch-08-langchain-langgraph',
    page: 8,
    pillar: 'tools-frameworks',
    question: 'What is LangChain?',
    answer:
      'LangChain is an open-source framework for building LLM applications by composing standardized abstractions for chat models, prompt templates, output parsers, retrievers, tools, memory, and chains.',
  },
  {
    number: 72,
    chapterId: 'ch-08-langchain-langgraph',
    page: 8,
    pillar: 'tools-frameworks',
    question: 'What are chains in LangChain?',
    answer:
      'Chains are deterministic, composable sequences of components (e.g., User Input → Prompt Template → LLM → Structured Output Parser → Response) that wire LLM calls and data transformations together.',
  },
  {
    number: 73,
    chapterId: 'ch-08-langchain-langgraph',
    page: 8,
    pillar: 'tools-frameworks',
    question: 'What is an agent executor?',
    answer:
      'An agent executor is the runtime harness that drives the agent loop—passing context to the LLM, parsing requested tool calls, executing tools, feeding observations back into the prompt, and enforcing max-iteration safeguards.',
  },
  {
    number: 74,
    chapterId: 'ch-08-langchain-langgraph',
    page: 8,
    pillar: 'tools-frameworks',
    question: 'What is LangGraph?',
    answer:
      'LangGraph is a graph-based orchestration framework built on the LangChain ecosystem for designing stateful, cyclic, controllable multi-step and multi-agent workflows modeled explicitly as nodes and edges.',
  },
  {
    number: 75,
    chapterId: 'ch-08-langchain-langgraph',
    page: 8,
    pillar: 'tools-frameworks',
    question: 'What are nodes in LangGraph?',
    answer:
      'Nodes are discrete Python/TypeScript functions in a LangGraph workflow that receive the current shared state, perform a single responsibility (planning, calling an LLM, executing tools, verifying output), and return state updates.',
  },
  {
    number: 76,
    chapterId: 'ch-08-langchain-langgraph',
    page: 8,
    pillar: 'tools-frameworks',
    question: 'What are edges in LangGraph?',
    answer:
      'Edges define control-flow transitions between nodes—either unconditional direct edges (Node A always goes to Node B) or conditional edges that inspect shared state to choose the next node dynamically.',
  },
  {
    number: 77,
    chapterId: 'ch-08-langchain-langgraph',
    page: 8,
    pillar: 'tools-frameworks',
    question: 'What is conditional routing in LangGraph?',
    answer:
      'Conditional routing uses a routing function evaluated after a node completes to choose the next branch—for example, routing from the LLM node to a Tool Execution node when tool calls are present, or directly to Final Response when done.',
  },
  {
    number: 78,
    chapterId: 'ch-08-langchain-langgraph',
    page: 8,
    pillar: 'tools-frameworks',
    question: 'What is state management in LangGraph?',
    answer:
      'State management maintains a typed shared state schema (holding messages, active plan, retrieved context, tool results, and retry counters) that flows through every node and merges updates via reducers across graph iterations.',
  },
  {
    number: 79,
    chapterId: 'ch-08-langchain-langgraph',
    page: 8,
    pillar: 'tools-frameworks',
    question: 'What are checkpoints in LangGraph?',
    answer:
      'Checkpoints are persisted snapshots of graph state saved at step boundaries, enabling durable crash recovery, human-in-the-loop pause/resume approvals, multi-turn thread memory, and time-travel replay debugging.',
  },
  {
    number: 80,
    chapterId: 'ch-08-langchain-langgraph',
    page: 8,
    pillar: 'tools-frameworks',
    question: 'What is the difference between LangChain and LangGraph?',
    answer:
      'LangChain is best suited for linear chains and rapid LLM prototyping, whereas LangGraph provides explicit stateful graphs, loops, conditional routing, and checkpoints for production agents.',
    comparisonTable: {
      id: 'tbl-langchain-vs-langgraph',
      title: 'LangChain vs. LangGraph',
      chapterPage: 8,
      questionNumber: 80,
      headers: ['Dimension', 'LangChain', 'LangGraph'],
      rows: [
        ['Primary Purpose', 'Composable LLM apps, RAG & chains', 'Stateful, cyclic agent & multi-agent workflows'],
        ['Control Flow', 'Linear pipelines & standard executors', 'Fine-grained custom branching, cycles & routing'],
        ['State Model', 'Implicit / lightweight session memory', 'Explicit typed shared state with checkpoints'],
        ['Best Fit', 'Quick prototypes and linear tasks', 'Complex, auditable production agent systems'],
      ],
    },
  },

  // ================= PAGE 9: Q81–Q90 (Multi-Agent Systems) =================
  {
    number: 81,
    chapterId: 'ch-09-multi-agent',
    page: 9,
    pillar: 'multi-agent',
    question: 'What is a multi-agent system (MAS)?',
    answer:
      'A multi-agent system consists of multiple specialized AI agents (e.g., Research Agent, Analysis Agent, Writing Agent) that collaborate or work independently toward a shared or related objective.',
  },
  {
    number: 82,
    chapterId: 'ch-09-multi-agent',
    page: 9,
    pillar: 'multi-agent',
    question: 'What is multi-agent collaboration?',
    answer:
      'Multi-agent collaboration is the ability of distinct agents to divide work, exchange structured messages or shared context, critique each other’s outputs, and combine results to solve tasks too broad for a single prompt.',
  },
  {
    number: 83,
    chapterId: 'ch-09-multi-agent',
    page: 9,
    pillar: 'multi-agent',
    question: 'What is an agent supervisor?',
    answer:
      'An agent supervisor is a coordinating manager agent that inspects the overall goal, assigns subtasks to specialist worker agents, monitors intermediate progress, handles escalations, and decides when the workflow is complete.',
  },
  {
    number: 84,
    chapterId: 'ch-09-multi-agent',
    page: 9,
    pillar: 'multi-agent',
    question: 'What is an orchestrator agent?',
    answer:
      'An orchestrator agent plans the end-to-end execution graph, delegates discrete subtasks to specialized agents (Search, Analyze, Generate), manages execution order and dependencies, and aggregates the final output.',
  },
  {
    number: 85,
    chapterId: 'ch-09-multi-agent',
    page: 9,
    pillar: 'multi-agent',
    question: 'What is agent delegation?',
    answer:
      'Agent delegation is handing off a specific subtask to a specialist agent whose system prompt, model tier, and toolset are tailored for that responsibility (for example, delegating research → analysis → technical writing).',
  },
  {
    number: 86,
    chapterId: 'ch-09-multi-agent',
    page: 9,
    pillar: 'multi-agent',
    question: 'What is agent-to-agent communication?',
    answer:
      'Agent-to-agent communication is how agents exchange instructions, evidence, and structured results—implemented via typed JSON message passing, shared state stores, event queues, or standardized agent protocols.',
  },
  {
    number: 87,
    chapterId: 'ch-09-multi-agent',
    page: 9,
    pillar: 'multi-agent',
    question: 'What is a shared memory system in MAS?',
    answer:
      'A shared memory system is a common state store (vector DB, Redis cache, or graph state object) accessible to participating agents so discoveries, artifacts, and constraints produced by one agent are immediately usable by others.',
  },
  {
    number: 88,
    chapterId: 'ch-09-multi-agent',
    page: 9,
    pillar: 'multi-agent',
    question: 'What is the difference between centralized and decentralized agents?',
    answer:
      'Centralized architectures route coordination through a single orchestrator/supervisor for clarity and debuggability, whereas decentralized agents communicate peer-to-peer for higher horizontal scalability at the cost of coordination complexity.',
    comparisonTable: {
      id: 'tbl-centralized-vs-decentralized',
      title: 'Centralized vs. Decentralized Multi-Agent Systems',
      chapterPage: 9,
      questionNumber: 88,
      headers: ['Dimension', 'Centralized MAS', 'Decentralized MAS'],
      rows: [
        ['Control', 'Single orchestrator / supervisor', 'Peer-to-peer autonomous coordination'],
        ['Coordination', 'Managed centrally with clear handoffs', 'Distributed protocols and local decisions'],
        ['Simplicity', 'Easier to design, trace, and debug', 'Higher complexity and emergent behavior'],
        ['Scalability', 'Moderate (orchestrator can bottleneck)', 'Higher horizontal scalability'],
      ],
    },
  },
  {
    number: 89,
    chapterId: 'ch-09-multi-agent',
    page: 9,
    pillar: 'multi-agent',
    question: 'What are the main challenges of multi-agent systems?',
    answer:
      'Adding more agents introduces distributed-systems and LLM-coordination failure modes.',
    bullets: [
      'Coordination conflicts and redundant loops when role boundaries overlap.',
      'Higher end-to-end latency and multiplied token consumption across handoffs.',
      'Shared-state consistency and stale context between concurrent agents.',
      'Partial failures when one specialist times out or emits malformed payloads.',
      'Inter-agent security, trust boundaries, and scoped privilege enforcement.',
    ],
  },
  {
    number: 90,
    chapterId: 'ch-09-multi-agent',
    page: 9,
    pillar: 'multi-agent',
    question: 'How do you design a collaborative multi-agent architecture?',
    answer:
      'Design multi-agent workflows deliberately in five engineering steps.',
    bullets: [
      '1. Define the top-level goal and decompose non-overlapping subtasks.',
      '2. Assign specialized agent roles with scoped tools and clear output contracts.',
      '3. Introduce an orchestrator/supervisor (or explicit graph routing) for control.',
      '4. Provision shared memory and structured JSON message passing.',
      '5. Add timeouts, retries, fallbacks, observability traces, and final aggregation checks.',
    ],
  },

  // ================= PAGE 10: Q91–Q100 (Agent Observability & Evaluation) =================
  {
    number: 91,
    chapterId: 'ch-10-observability-eval',
    page: 10,
    pillar: 'safety-ops',
    question: 'Why is observability important in AI agents?',
    answer:
      'Because agents make non-deterministic multi-step decisions and call external tools, observability is essential to inspect every prompt, reasoning trace, tool payload, latency spike, and failure mode so teams can debug and improve reliability.',
  },
  {
    number: 92,
    chapterId: 'ch-10-observability-eval',
    page: 10,
    pillar: 'safety-ops',
    question: 'What are the key components of agent observability?',
    answer:
      'Effective agent observability relies on four complementary signals.',
    bullets: [
      'Tracing: End-to-end span trees across prompts, LLM calls, retrievals, and tool executions.',
      'Logging: Structured event records of inputs, tool arguments, errors, and guardrail triggers.',
      'Metrics: Aggregated time-series KPIs (latency, error rate, token spend, success rate).',
      'Evaluation: Automated and human scoring of output correctness and grounding.',
    ],
  },
  {
    number: 93,
    chapterId: 'ch-10-observability-eval',
    page: 10,
    pillar: 'safety-ops',
    question: 'What is tracing in Agentic AI?',
    answer:
      'Tracing captures the full hierarchical execution path of a single user request—recording every prompt, retrieved chunk, LLM thought, tool invocation, retry, token count, and latency span from start to final answer.',
  },
  {
    number: 94,
    chapterId: 'ch-10-observability-eval',
    page: 10,
    pillar: 'safety-ops',
    question: 'What metrics are used to evaluate AI agents?',
    answer:
      'Evaluate production agents across quality, tool correctness, and operational efficiency.',
    bullets: [
      'Task Success Rate: Percentage of goals completed accurately end to end.',
      'Response Quality: Correctness, faithfulness, completeness, and clarity.',
      'Tool Usage Accuracy: Right tool chosen with valid, properly grounded arguments.',
      'Latency: Time-to-first-token (TTFT) and full multi-step completion time.',
      'Cost: Total prompt + completion tokens plus external API charges per task.',
    ],
  },
  {
    number: 95,
    chapterId: 'ch-10-observability-eval',
    page: 10,
    pillar: 'safety-ops',
    question: 'How do you evaluate an agent’s response quality?',
    answer:
      'Combine three complementary evaluation methods: automated frameworks (RAGAS, TruLens, LLM-as-a-judge), deterministic task/assertion checks (unit tests, SQL/schema verification), and human expert review on sampled production traces.',
  },
  {
    number: 96,
    chapterId: 'ch-10-observability-eval',
    page: 10,
    pillar: 'safety-ops',
    question: 'What is LLM-as-a-judge?',
    answer:
      'LLM-as-a-judge uses a strong, well-calibrated evaluator LLM prompted with an explicit grading rubric (correctness, groundedness, helpfulness, policy safety) to automatically score another agent’s traces and outputs at scale.',
  },
  {
    number: 97,
    chapterId: 'ch-10-observability-eval',
    page: 10,
    pillar: 'safety-ops',
    question: 'What is RAGAS?',
    answer:
      'RAGAS (Retrieval-Augmented Generation Assessment) is an evaluation framework for RAG and agentic pipelines that quantifies faithfulness, answer relevance, context precision, and context recall without requiring manual ground-truth labels for every metric.',
  },
  {
    number: 98,
    chapterId: 'ch-10-observability-eval',
    page: 10,
    pillar: 'safety-ops',
    question: 'How do you monitor an agent in production?',
    answer:
      'Stream real-time traces and logs to observability platforms (LangSmith, Arize Phoenix, OpenTelemetry), track latency/success/token-cost KPIs, monitor tool error and timeout rates, run continuous online quality evals on sampled traffic, and fire anomaly alerts.',
  },
  {
    number: 99,
    chapterId: 'ch-10-observability-eval',
    page: 10,
    pillar: 'safety-ops',
    question: 'What are popular tools for agent observability and evaluation?',
    answer:
      'Leading production platforms include LangSmith (tracing & evals for LangChain/LangGraph), TruLens (RAG/agent feedback functions), Arize Phoenix (open-source LLM tracing & drift), Weights & Biases Weave, PromptLayer, and OpenTelemetry for vendor-neutral telemetry.',
  },
  {
    number: 100,
    chapterId: 'ch-10-observability-eval',
    page: 10,
    pillar: 'safety-ops',
    question: 'Describe an end-to-end evaluation pipeline for AI agents.',
    answer:
      'A production evaluation pipeline runs continuously in CI and online traffic in four stages: (1) Run Agent on curated benchmark tasks and edge cases, (2) Collect full execution traces, tool calls, and final outputs, (3) Score outputs via deterministic checks, RAGAS, and LLM-as-a-judge, and (4) Track regressions on dashboards before promoting prompt, model, or tool changes.',
  },
];
