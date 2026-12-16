import { curriculum, type Topic } from '../features/library/designCurriculum';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, ChevronRight, Code2, Cpu, Database, Layers, Search, Target } from 'lucide-react';
import { SYSTEM_DFD_PATTERNS } from '../data/systemDfdLibraryData';
import {
  HANDBOOK_TOPIC_ENRICHMENTS,
} from '../data/systemDesignHandbookData';
import { useAccountState } from '../hooks/useAccountState';
import { usePatternForgeStore } from '../store/usePatternForgeStore';
import { DatabaseVisualAnimator } from './database/DatabaseVisualAnimator';

export interface SystemDesignLearningAcademyProps {
  externalTarget?: { categoryId: string; topicId: string } | null;
  onConsumeExternalTarget?: () => void;
  onOpenDfdPattern?: (patternId: string) => void;
  onOpenLabProblem?: (problemId: string) => void;
}

const TOPIC_TO_SYSTEM_DFD: Record<string, string> = {
  'cache-layers': 'cache-aside-read',
  'redis-memcached': 'cache-aside-read',
  'cache-aside': 'cache-aside-read',
  'read-write-through': 'cache-aside-read',
  eviction: 'cache-aside-read',
  'invalidation-ttl': 'cache-aside-read',
  stampede: 'cache-aside-read',
  'write-behind': 'write-behind-queue',
  queues: 'write-behind-queue',
  kafka: 'write-behind-queue',
  dlq: 'write-behind-queue',
  eda: 'write-behind-queue',
  cqrs: 'write-behind-queue',
  'event-sourcing': 'write-behind-queue',
  sharding: 'sharded-db-routing',
  partitioning: 'sharded-db-routing',
  replication: 'sharded-db-routing',
  'multi-leader': 'sharded-db-routing',
  'sync-async': 'sharded-db-routing',
  'consistent-hash': 'sharded-db-routing',
  'rate-limit': 'rate-limiter-gateway',
  'circuit-retry': 'rate-limiter-gateway',
  'api-gateway': 'rate-limiter-gateway',
  'lb-l4-l7': 'rate-limiter-gateway',
  'lb-algorithms': 'rate-limiter-gateway',
  bloom: 'bloom-url-shortener',
  'unique-ids': 'bloom-url-shortener',
  websocket: 'realtime-chat-fanout',
  pubsub: 'realtime-chat-fanout',
  'sse-polling': 'realtime-chat-fanout',
};

const CATEGORY_TO_SYSTEM_DFD: Record<string, string> = {
  foundations: 'rate-limiter-gateway',
  pillars: 'cache-aside-read',
  network: 'realtime-chat-fanout',
  traffic: 'rate-limiter-gateway',
  data: 'sharded-db-routing',
  dbscale: 'sharded-db-routing',
  cache: 'cache-aside-read',
  distributed: 'write-behind-queue',
  architecture: 'write-behind-queue',
  'algo-ds-production': 'bloom-url-shortener',
  'lld-solid-patterns': 'cache-aside-read',
  'arch-security-dr': 'rate-limiter-gateway',
  'case-studies-walkthroughs': 'write-behind-queue',
};

const TOPIC_TO_DB_DFD: Record<string, string> = {
  relational: 'query-pipeline-dfd',
  document: 'query-pipeline-dfd',
  'key-value': 'lsm-tree-dfd',
  'wide-column': 'lsm-tree-dfd',
  graph: 'query-pipeline-dfd',
  timeseries: 'lsm-tree-dfd',
  'search-engine': 'rls-cdc-rag-dfd',
  'object-storage': 'rls-cdc-rag-dfd',
  'btree-lsm': 'btree-index-visual',
  replication: 'distributed-quorum-raft',
  'multi-leader': 'distributed-quorum-raft',
  'sync-async': 'mvcc-aries-dfd',
  partitioning: 'btree-index-visual',
  sharding: 'distributed-quorum-raft',
  'consistent-hash': 'distributed-quorum-raft',
  'connection-pool': 'query-pipeline-dfd',
  normalization: 'query-pipeline-dfd',
  '2pc-saga': 'mvcc-aries-dfd',
  cap: 'distributed-quorum-raft',
  pacelc: 'distributed-quorum-raft',
  'consistency-models': 'distributed-quorum-raft',
  'acid-base': 'mvcc-aries-dfd',
  consensus: 'distributed-quorum-raft',
  bloom: 'lsm-tree-dfd',
  kafka: 'rls-cdc-rag-dfd',
  eda: 'rls-cdc-rag-dfd',
  cqrs: 'rls-cdc-rag-dfd',
  'event-sourcing': 'rls-cdc-rag-dfd',
};

const storageKey = 'patternforge-system-design-academy-v1';
type Progress = Record<string, { done: boolean; note: string }>;
export function SystemDesignLearningAcademy({
  externalTarget,
  onConsumeExternalTarget,
  onOpenDfdPattern,
  onOpenLabProblem,
}: SystemDesignLearningAcademyProps) {
  const openAlgorithm = usePatternForgeStore((s) => s.openAlgorithm);
  const selectProblem = usePatternForgeStore((s) => s.selectProblem);
  const setActiveView = usePatternForgeStore((s) => s.setActiveView);

  const [categoryId, setCategoryId] = useState(curriculum[0].id);
  const [topicId, setTopicId] = useState(curriculum[0].topics[0].id);
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('All');
  const [opened, setOpened] = useState('model');
  const [showAnswer, setShowAnswer] = useState(false);
  const [activeStage, setActiveStage] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedDbFlowId, setSelectedDbFlowId] = useState<string>('query-pipeline-dfd');
  const [progress, setProgress] = useAccountState<Progress>(
    'system-design-academy-progress',
    {},
    storageKey
  );

  useEffect(() => {
    if (!externalTarget) return;
    const cat = curriculum.find((c) => c.id === externalTarget.categoryId);
    if (cat) {
      setCategoryId(cat.id);
      const foundTopic = cat.topics.find((x) => x.id === externalTarget.topicId) ?? cat.topics[0];
      if (foundTopic) setTopicId(foundTopic.id);
      setShowAnswer(false);
      setOpened('model');
      setActiveStage(0);
      setIsPlaying(false);
    }
    onConsumeExternalTarget?.();
  }, [externalTarget, onConsumeExternalTarget]);

  const category = curriculum.find(c => c.id === categoryId) ?? curriculum[0];
  const rawTopic = category.topics.find(x => x.id === topicId) ?? category.topics[0];
  const enrichment = HANDBOOK_TOPIC_ENRICHMENTS[rawTopic.id];
  const topic: Topic = enrichment
    ? {
        ...rawTopic,
        prerequisites: rawTopic.prerequisites ?? enrichment.prerequisites,
        realLifeAnalogy: rawTopic.realLifeAnalogy ?? enrichment.realLifeAnalogy,
        masteryTest: rawTopic.masteryTest ?? enrichment.masteryTest,
      }
    : rawTopic;
  const matchedDbFlowId = TOPIC_TO_DB_DFD[topic.id];
  const matchedSystemDfdId = TOPIC_TO_SYSTEM_DFD[topic.id] ?? CATEGORY_TO_SYSTEM_DFD[category.id] ?? 'cache-aside-read';
  const matchedSystemDfd = SYSTEM_DFD_PATTERNS.find((p) => p.id === matchedSystemDfdId) ?? SYSTEM_DFD_PATTERNS[0];
  const handleOpenProblem = (problemId: string) => {
    if (onOpenLabProblem) {
      onOpenLabProblem(problemId);
      return;
    }
    selectProblem(problemId);
    setActiveView('workspace');
  };
  const allTopics = useMemo(() => curriculum.flatMap(c => c.topics.map(x => ({...x, categoryId:c.id, categoryTitle:c.title}))), []);
  const filtered = allTopics.filter(x => (level === 'All' || x.level === level) && (x.title + ' ' + x.categoryTitle + ' ' + x.model + ' ' + x.use).toLowerCase().includes(query.toLowerCase()));
  const doneCount = allTopics.filter(x => progress[x.id]?.done).length;
  const setTopic = (catId:string,id:string) => { setCategoryId(catId); setTopicId(id); setShowAnswer(false); setOpened('model'); setActiveStage(0); setIsPlaying(false); };
  const stages = [
    { id:'mental-model', title:'1. Understand the concept', label:'MENTAL MODEL', body:topic.model, question:'What problem does this concept solve?' },
    { id:'mechanism', title:'2. Explore the internals', label:'HOW IT WORKS', body:topic.internals, question:'What happens inside the system, step by step?' },
    { id:'application', title:'3. Identify where to use it', label:'WHEN TO APPLY', body:topic.use + ' ' + topic.example, question:'Which workload or product requirement makes this useful?' },
    { id:'tradeoffs', title:'4. Stress-test trade-offs', label:'FAILURE MODES', body:topic.tradeoff, question:'What breaks first, and what is the fallback?' },
    { id:'practice', title:'5. Apply and explain', label:'HANDS-ON / INTERVIEW', body:topic.exercise + ' ' + topic.interview + ' Expected reasoning: ' + topic.answer, question:'Can you defend the design and explain its trade-offs?' },
  ];
  useEffect(() => {
    setActiveStage(0);
    setIsPlaying(false);
    if (matchedDbFlowId) {
      setSelectedDbFlowId(matchedDbFlowId);
    }
  }, [topic.id, matchedDbFlowId]);
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => setActiveStage(current => (current + 1) % stages.length), 2600);
    return () => window.clearInterval(timer);
  }, [isPlaying, topic.id, stages.length]);
  const updateProgress = (id:string, patch:Partial<{done:boolean;note:string}>) => setProgress(old => {
    const next = {...old, [id]: {...old[id], done:old[id]?.done ?? false, note:old[id]?.note ?? '', ...patch}};
    return next;
  });
  const sections = [
    ['model','Mental model',topic.model],
    ['internals','How it works internally',topic.internals],
    ['use','When to use it',topic.use],
    ['tradeoff','Trade-offs and failure modes',topic.tradeoff],
    ['example','Production example',topic.example],
    ['interview','Interview deep dive',topic.interview],
    ['exercise','Hands-on exercise',topic.exercise],
  ];
  return <div className="space-y-5">
    <section className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-6 text-white sm:p-8">
      <div className="text-xs font-bold uppercase tracking-widest text-indigo-300">System design · structured depth academy</div>
      <h2 className="mt-3 text-2xl font-bold sm:text-3xl">Understand the why, internals and trade-offs</h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">Study each concept in small steps: mental model → internals → use cases → trade-offs → production example → interview reasoning → hands-on exercise. Mark topics complete only when you can explain and apply them.</p>
      <div className="mt-5 flex flex-wrap items-end gap-6"><div><div className="text-xs text-slate-400">Topics mastered</div><div className="mt-1 text-3xl font-bold tabular-nums">{doneCount}<span className="text-base text-slate-400"> / {allTopics.length}</span></div></div><div className="min-w-48 flex-1"><div className="mb-2 flex justify-between text-xs text-slate-400"><span>Overall progress</span><span>{Math.round(doneCount/allTopics.length*100)}%</span></div><div className="h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-indigo-400" style={{width:(doneCount/allTopics.length*100)+'%'}} /></div></div></div>
    </section>
    <div className="grid items-start gap-5 xl:grid-cols-[330px_minmax(0,1fr)]">
      <aside className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 xl:sticky xl:top-24">
        <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search  topics..." className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-950"/></div>
        <select value={level} onChange={e=>setLevel(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"><option>All</option><option>Foundation</option><option>Intermediate</option><option>Advanced</option></select>
        <div className="max-h-[72vh] space-y-3 overflow-y-auto pr-1">
          {curriculum.map(cat => <div key={cat.id}>
            <button onClick={()=>{setCategoryId(cat.id);setTopicId(cat.topics[0].id);}} className="w-full rounded-lg bg-slate-100 px-3 py-2 text-left text-xs font-bold dark:bg-slate-800">{cat.title}<span className="float-right font-normal text-slate-500">{cat.topics.filter(x=>progress[x.id]?.done).length}/{cat.topics.length}</span></button>
            <div className="mt-1 space-y-1">{cat.topics.filter(x=>(level==='All'||x.level===level)&&(x.title+' '+cat.title+' '+x.model+' '+x.use).toLowerCase().includes(query.toLowerCase())).map(x=><button key={x.id} onClick={()=>setTopic(cat.id,x.id)} aria-current={x.id===topic.id?'page':undefined} className={'flex w-full items-start gap-2 rounded-lg p-2.5 text-left text-xs '+(x.id===topic.id?'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-200 dark:ring-indigo-900':'hover:bg-slate-50 dark:hover:bg-slate-800')}><span className="mt-0.5">{progress[x.id]?.done?<CheckCircle2 className="h-3.5 w-3.5 text-emerald-500"/>:<span className="block h-3.5 w-3.5 rounded-full border border-slate-300"/>}</span><span className="min-w-0 flex-1"><span className="block font-semibold">{x.title}</span><span className="mt-0.5 block text-[10px] opacity-65">{x.level}</span></span></button>)}</div>
          </div>)}
          {filtered.length===0&&<p className="p-4 text-center text-xs text-slate-500">No topics match. Try another search or level.</p>}
        </div>
      </aside>
      <main className="min-w-0 space-y-4">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="text-xs font-bold uppercase tracking-wider text-indigo-600">{category.title} · {topic.level}</div><h3 className="mt-2 text-2xl font-bold">{topic.title}</h3><p className="mt-2 text-xs text-slate-500">{category.outcome}</p></div><Target className="h-7 w-7 text-indigo-500"/></div>
          <div className="mt-4 rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/20 p-3.5 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-sky-800 dark:text-sky-300">
                <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Connected DFD Simulator &amp; Algorithmic Practice
              </span>
              {onOpenDfdPattern && (
                <button
                  type="button"
                  onClick={() => onOpenDfdPattern(matchedSystemDfd.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap"
                >
                  Open {matchedSystemDfd.shortTitle} DFD
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {matchedSystemDfd.linkedAlgorithms.map((algo) => (
                <button
                  key={algo.algoId}
                  type="button"
                  onClick={() => openAlgorithm(algo.algoId, 'mental')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[11px] font-medium text-slate-800 dark:text-slate-200 hover:border-indigo-500 transition-colors"
                >
                  <Cpu className="w-3 h-3 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                  {algo.label}
                </button>
              ))}
              {matchedSystemDfd.linkedProblems.map((prob) => (
                <button
                  key={prob.problemId}
                  type="button"
                  onClick={() => handleOpenProblem(prob.problemId)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[11px] font-medium text-slate-800 dark:text-slate-200 hover:border-amber-500 transition-colors"
                >
                  <Code2 className="w-3 h-3 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  #{prob.number} {prob.title}
                </button>
              ))}
            </div>
          </div>
          {(topic.realLifeAnalogy || topic.prerequisites) && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {topic.realLifeAnalogy && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-1">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    Plain-English real-life analogy
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {topic.realLifeAnalogy}
                  </p>
                </div>
              )}
              {topic.prerequisites && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-1">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    Prerequisites &amp; mastery self-check
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    <span className="font-medium text-slate-800 dark:text-slate-200">Prerequisites:</span>{' '}
                    {topic.prerequisites}
                  </p>
                  {topic.masteryTest && (
                    <p className="text-sky-700 dark:text-sky-400 leading-relaxed pt-1">
                      <span className="font-medium">Check:</span> {topic.masteryTest}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
          <div className="mt-5 space-y-2">{sections.map(([id,title,body])=><section key={id} className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"><button onClick={()=>setOpened(opened===id?'':id)} aria-expanded={opened===id} className="flex w-full items-center justify-between gap-3 p-4 text-left"><span className="text-sm font-semibold">{title}</span>{opened===id?<ChevronDown className="h-4 w-4"/>:<ChevronRight className="h-4 w-4"/>}</button>{opened===id&&<div className="border-t border-slate-100 p-4 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:text-slate-300">{body}</div>}</section>)}</div>
        </section>
        <section className="rounded-2xl border border-sky-200 bg-white p-5 dark:border-sky-900 dark:bg-slate-900 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><div className="text-[10px] font-bold uppercase tracking-widest text-sky-600">Active Lab · 5-stage topic journey</div><h3 className="mt-1 text-xl font-bold">{topic.title}</h3><p className="mt-1 text-xs text-slate-500">Work through all five stages. The diagram highlights each stage as the walkthrough advances.</p></div>
            <div className="flex gap-2"><button type="button" onClick={()=>setIsPlaying(x=>!x)} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white dark:bg-sky-500 dark:text-slate-950">{isPlaying?'Pause animation':'Play animation'}</button><button type="button" onClick={()=>{setIsPlaying(false);setActiveStage(0);}} className="rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700">Replay</button></div>
          </div>
          <div className="mt-5 grid grid-cols-5 gap-1.5">
            {stages.map((stage,index)=><button key={stage.id} type="button" onClick={()=>{setActiveStage(index);setIsPlaying(false);}} className={`rounded-lg border p-2 text-left transition-all ${activeStage===index?'border-sky-500 bg-sky-50 shadow-sm dark:bg-sky-950/40':'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-950'}`}><span className="block text-[10px] font-bold text-slate-400">STAGE 0{index+1}</span><span className="mt-1 block text-[10px] font-semibold leading-snug">{stage.title.replace(/^[0-9]+[.] /,'')}</span></button>)}
          </div>
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-950">
            <svg viewBox="0 0 900 150" role="img" aria-label={`Five stage learning animation for ${topic.title}`} className="min-w-[650px] w-full">
              <defs><marker id="topic-stage-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0 L0 6 L6 3 z" fill="#94a3b8"/></marker></defs>
              {stages.map((stage,index)=>{const x=12+index*178;const active=activeStage===index;const passed=index<activeStage;return <g key={stage.id}><rect x={x} y="34" width="150" height="68" rx="10" fill={active?'#dbeafe':passed?'#dcfce7':'#ffffff'} stroke={active?'#0284c7':passed?'#16a34a':'#cbd5e1'} strokeWidth={active?3:1.5}/><text x={x+75} y="60" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">{['Understand','Internals','Apply','Stress-test','Demonstrate'][index]}</text><text x={x+75} y="79" textAnchor="middle" fontSize="9" fill="#475569">{['Mental model','Mechanism','Use cases','Trade-offs','Practice'][index]}</text>{active&&<circle cx={x+135} cy="45" r="5" fill="#0284c7"><animate attributeName="r" values="4;7;4" dur="1.2s" repeatCount="indefinite"/></circle>}{index<4&&<path d={`M ${x+151} 68 H ${x+174}`} stroke="#94a3b8" strokeWidth="2" markerEnd="url(#topic-stage-arrow)"/>}</g>})}
              <text x="12" y="128" fontSize="10" fill="#64748b">Blue = current stage · Green = completed stage · Select a stage or play the walkthrough</text>
            </svg>
          </div>
          <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50/60 p-4 dark:border-sky-900 dark:bg-sky-950/20">
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">{stages[activeStage].label}</div>
            <h4 className="mt-1 text-base font-bold">{stages[activeStage].title}</h4>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">{stages[activeStage].body}</p>
            <p className="mt-3 text-xs font-semibold text-sky-800 dark:text-sky-200">Think about: {stages[activeStage].question}</p>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2"><button type="button" onClick={()=>{setIsPlaying(false);setActiveStage(s=>(s+stages.length-1)%stages.length);}} className="rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700">Previous stage</button><span className="text-[11px] text-slate-500">Stage {activeStage+1} of 5</span><button type="button" onClick={()=>{setIsPlaying(false);setActiveStage(s=>(s+1)%stages.length);}} className="rounded-lg bg-sky-600 px-3 py-2 text-xs font-semibold text-white">Next stage</button></div>
        </section>
        {matchedDbFlowId && (
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-sky-700 dark:text-sky-400">
              <Database className="w-4 h-4 shrink-0" aria-hidden="true" />
              INTERACTIVE DB DFD VISUALIZATION, ANIMATION &amp; EXPLANATION FOR {topic.title.toUpperCase()}
            </div>
            <DatabaseVisualAnimator
              selectedFlowId={selectedDbFlowId}
              onSelectFlowId={setSelectedDbFlowId}
            />
          </section>
        )}
        <section className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 dark:border-indigo-900 dark:bg-indigo-950/20">
          <div className="flex items-center gap-2 text-sm font-bold"><Code2 className="h-4 w-4 text-indigo-600"/> Interview checkpoint</div><p className="mt-2 text-sm leading-relaxed">{topic.interview}</p><button onClick={()=>setShowAnswer(x=>!x)} className="mt-3 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white">{showAnswer?'Hide explanation':'Reveal expected reasoning'}</button>{showAnswer&&<p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{topic.answer}</p>}
          <div className="mt-4 border-t border-indigo-200 pt-4 dark:border-indigo-900"><div className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">Apply it</div><p className="mt-2 text-sm">{topic.exercise}</p></div>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={progress[topic.id]?.done??false} onChange={e=>updateProgress(topic.id,{done:e.target.checked})} className="h-4 w-4 accent-indigo-600"/> I can explain and apply this topic independently</label>
          <label className="mt-4 block text-xs font-semibold text-slate-500" htmlFor="system-design-notes">My notes / doubts</label><textarea id="system-design-notes" rows={4} value={progress[topic.id]?.note??''} onChange={e=>updateProgress(topic.id,{note:e.target.value})} placeholder="Write your own explanation, trade-off, example or question..." className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-950"/>
          <p className="mt-2 text-[11px] text-slate-400">Progress and notes are stored in this browser only.</p>
        </section>
      </main>
    </div>
  </div>;
}
