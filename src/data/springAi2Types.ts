export type SpringAiModuleId =
  | 'mod-01-chatclient'
  | 'mod-02-prompt-template'
  | 'mod-03-structured-outputs'
  | 'mod-04-advisors'
  | 'mod-05-session-memory'
  | 'mod-06-embeddings-etl'
  | 'mod-07-rag-qa-advisor'
  | 'mod-08-tool-calling'
  | 'mod-09-mcp-protocol'
  | 'mod-10-observability-eval';

export interface StoryboardFrame {
  frameNumber: 1 | 2 | 3 | 4 | 5;
  stageLabel: string;
  highlightNode: string;
  activeActor: string;
  visualMotion: string;
  memoryOrJvmState: string;
  wirePayloadPreview: string;
}

export interface SpringAiModule {
  id: SpringAiModuleId;
  number: number;
  shortTitle: string;
  title: string;
  subtitle: string;
  springApis: string[];
  springAi2Highlight: string;
  section1Analogy: {
    headline: string;
    plainEnglish: string;
    everydayAnalogy: string;
    whyItMatters: string;
    keyTakeaways: string[];
  };
  section2Diagram: {
    title: string;
    subtitle: string;
    mermaidCode: string;
  };
  section3Storyboard: StoryboardFrame[];
  section4PlaygroundSpec: {
    title: string;
    description: string;
    controlsSummary: string[];
  };
  section5Code: {
    pomXml: string;
    applicationYml: string;
    javaFileName: string;
    javaCode: string;
  };
}
