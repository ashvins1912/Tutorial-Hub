import { phases, type Phase } from '../features/library/microservicesCurriculum';
import { useMemo, useState } from 'react';
import { Activity, ArrowRight, BookOpen, CheckCircle2, ChevronDown, ChevronUp, CircleHelp, Layers3, Network, Play, RotateCcw, ShieldCheck, Workflow } from 'lucide-react';
import { useAccountState } from '../hooks/useAccountState';
import { InlineDesiMentalModelBanner } from './shared/InlineDesiMentalModelBanner';

const questions = [
  { q: 'A payment event must be published only if the order transaction commits. Which pattern addresses the dual-write gap?', options: ['Circuit Breaker', 'Transactional Outbox', 'BFF'], answer: 1, explanation: 'The order row and outbox event are committed in one local database transaction; a relay publishes later.' },
  { q: 'Inventory is reserved and payment then fails. How should a Saga recover?', options: ['Globally roll back every database', 'Delete the Kafka topic', 'Run a compensating inventory release and transition the order'], answer: 2, explanation: 'Saga compensation is a new business action that counteracts a prior local commit.' },
  { q: 'Which probe should normally remove an instance from traffic without restarting its process?', options: ['Readiness', 'Liveness', 'Startup only'], answer: 0, explanation: 'Readiness controls whether the instance should receive traffic. Liveness controls restart decisions.' },
  { q: 'Why should a consumer be idempotent?', options: ['Kafka guarantees no duplicates', 'At-least-once delivery and retries can redeliver an event', 'It removes schema versioning'], answer: 1, explanation: 'Stable event IDs and deduplication prevent duplicate deliveries from repeating business effects.' },
  { q: 'Which strategy gradually exposes a release to a small production cohort?', options: ['Strangler Fig', 'Canary', 'Shared Database'], answer: 1, explanation: 'Canary deployment expands exposure only after the new version meets health and business metrics.' },
];

type Progress = { completed: string[]; notes: Record<string, string>; quizPassed: boolean };
const emptyProgress: Progress = { completed: [], notes: {}, quizPassed: false };

export function MicroservicesEngineeringAcademy({initialLesson}:{initialLesson?:string} = {}) {
  const first = phases.find(p=>p.lessons.some(l=>l.id===initialLesson))??phases[0];
  const [progress, setProgress] = useAccountState<Progress>('microservices-engineering-academy-v1', emptyProgress, 'microservices-engineering-academy-v1');
  const [phaseId, setPhaseId] = useState(first.id);
  const [lessonId, setLessonId] = useState(initialLesson ?? first.lessons[0].id);
  const [showExercise, setShowExercise] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [failureMode, setFailureMode] = useState<'healthy' | 'payment-slow' | 'payment-down' | 'broker-down'>('healthy');
  const [simulated, setSimulated] = useState(false);
  const phase = phases.find((item) => item.id === phaseId) ?? phases[0];
  const lesson = phase.lessons.find((item) => item.id === lessonId) ?? phase.lessons[0];
  const allLessons = useMemo(() => phases.flatMap((item) => item.lessons), []);
  const completedCount = progress.completed.length;
  const selectPhase = (next: Phase) => {
    setPhaseId(next.id);
    setLessonId(next.lessons[0].id);
    setShowExercise(false);
  };
  const markComplete = () => setProgress((current) => ({ ...current, completed: current.completed.includes(lesson.id) ? current.completed : [...current.completed, lesson.id] }));
  const score = questions.filter((question, index) => answers[index] === question.answer).length;
  const submitQuiz = () => {
    setSubmitted(true);
    if (score >= 4) setProgress((current) => ({ ...current, quizPassed: true }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-[1500px] space-y-5 px-4 py-6 sm:px-6">
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-6 text-white sm:p-9">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-200"><Network className="h-4 w-4" /> Engineering Academy · Systems Architecture</div>
            <div className="mt-4 grid gap-6 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
              <div>
                <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Microservices Engineering</h1>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-200 sm:text-base">Move from pattern recognition to architecture decisions. Learn service boundaries, distributed data, communication, failure containment and production operations through five implementation-focused phases.</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <div className="flex items-center justify-between text-xs text-indigo-100"><span>Learning progress</span><span>{completedCount}/{allLessons.length} lessons</span></div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-cyan-300 transition-all" style={{ width: (completedCount / allLessons.length * 100) + '%' }} /></div>
                <div className="mt-3 flex items-center gap-2 text-xs text-indigo-100"><CheckCircle2 className="h-4 w-4" /> {progress.quizPassed ? 'Architecture assessment passed' : 'Complete lessons and pass the assessment'}</div>
              </div>
            </div>
          </div>
          <div className="grid gap-3 p-4 sm:grid-cols-3 sm:p-6">
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70"><div className="text-xs text-slate-500">Curriculum</div><div className="mt-1 text-xl font-bold">5 phases · {allLessons.length} lessons</div></div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70"><div className="text-xs text-slate-500">Core method</div><div className="mt-1 text-xl font-bold">Design → Simulate → Defend</div></div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70"><div className="text-xs text-slate-500">Portfolio outcome</div><div className="mt-1 text-xl font-bold">Architecture decision record</div></div>
          </div>
        </section>

        <div className="grid gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="space-y-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex items-center gap-2 text-sm font-bold"><Layers3 className="h-4 w-4 text-indigo-500" /> Learning phases</div>
              {phases.map((item) => (
                <button key={item.id} type="button" onClick={() => selectPhase(item)} className={'mb-2 w-full rounded-xl border p-3 text-left transition ' + (phaseId === item.id ? 'border-indigo-400 bg-indigo-50 dark:border-indigo-700 dark:bg-indigo-950/40' : 'border-slate-200 hover:border-indigo-300 dark:border-slate-700')}>
                  <div className="flex items-center justify-between gap-2"><span className="text-xs font-bold text-indigo-600 dark:text-indigo-300">PHASE {item.number}</span><span className="text-[11px] text-slate-500">{item.lessons.filter((entry) => progress.completed.includes(entry.id)).length}/{item.lessons.length}</span></div>
                  <div className="mt-1 text-sm font-semibold">{item.title}</div>
                  <div className="mt-1 text-xs leading-5 text-slate-500">{item.subtitle}</div>
                </button>
              ))}
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-sm font-bold"><ShieldCheck className="h-4 w-4 text-emerald-500" /> Phase outcome</div>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{phase.outcome}</p>
              <div className="mt-3 text-xs font-semibold text-slate-500">LESSONS</div>
              <div className="mt-2 space-y-1">
                {phase.lessons.map((item) => (
                  <button key={item.id} type="button" onClick={() => { setLessonId(item.id); setShowExercise(false); }} className={'flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs ' + (lesson.id === item.id ? 'bg-slate-100 font-bold dark:bg-slate-800' : 'hover:bg-slate-50 dark:hover:bg-slate-800/60')}>
                    {progress.completed.includes(item.id) ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" /> : <BookOpen className="h-3.5 w-3.5 shrink-0 text-slate-400" />}
                    <span>{item.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <main className="min-w-0 space-y-5">
            <InlineDesiMentalModelBanner
              domain="ood-microservices"
              subjectLabel={`Phase ${phase.number} · ${lesson.title}`}
              contextHint={`${lesson.title} ${lesson.patterns.join(' ')}`}
            />
            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3"><span className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">Phase {phase.number} · {phase.title}</span><span className="text-xs text-slate-500">{phase.lessons.findIndex((item) => item.id === lesson.id) + 1} of {phase.lessons.length}</span></div>
              <h2 className="mt-4 text-2xl font-black tracking-tight">{lesson.title}</h2>
              <p className="mt-2 max-w-4xl text-sm leading-7 text-slate-600 dark:text-slate-300">{lesson.summary}</p>
              <div className="mt-5 rounded-xl border-l-4 border-indigo-500 bg-indigo-50 p-4 dark:bg-indigo-950/30"><div className="text-xs font-bold uppercase text-indigo-700 dark:text-indigo-300">Why this pattern matters</div><p className="mt-1 text-sm leading-6">{lesson.why}</p></div>
              <div className="mt-6 grid gap-5 lg:grid-cols-2">
                <div><h3 className="text-sm font-bold">Implementation sequence</h3><ol className="mt-3 space-y-2">{lesson.mechanics.map((item, index) => <li key={item} className="flex gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold dark:bg-slate-800">{index + 1}</span>{item}</li>)}</ol></div>
                <div><h3 className="text-sm font-bold">Trade-offs to defend</h3><ul className="mt-3 space-y-2">{lesson.tradeoffs.map((item) => <li key={item} className="flex gap-2 text-sm leading-6 text-slate-600 dark:text-slate-300"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />{item}</li>)}</ul><h3 className="mt-5 text-sm font-bold">Related concepts</h3><div className="mt-2 flex flex-wrap gap-2">{lesson.patterns.map((item) => <span key={item} className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-medium dark:border-slate-700">{item}</span>)}</div></div>
              </div>
              <div className="mt-6 rounded-xl border border-slate-200 p-4 dark:border-slate-700"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-bold">Failure mode / engineering warning</h3><Activity className="h-4 w-4 text-rose-500" /></div><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{lesson.failure}</p></div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3"><button type="button" onClick={() => setShowExercise((value) => !value)} className="inline-flex items-center gap-2 rounded-lg border border-indigo-300 px-4 py-2.5 text-xs font-bold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-950/40"><Play className="h-4 w-4" /> {showExercise ? 'Hide implementation exercise' : 'Open implementation exercise'}</button><button type="button" onClick={markComplete} disabled={progress.completed.includes(lesson.id)} className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-bold text-white disabled:cursor-default disabled:bg-emerald-700 dark:bg-indigo-500 dark:text-slate-950"><CheckCircle2 className="h-4 w-4" /> {progress.completed.includes(lesson.id) ? 'Lesson completed' : 'Mark lesson complete'}</button></div>
              {showExercise && <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/20"><h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-300">Hands-on design task</h3><p className="mt-2 text-sm leading-6">{lesson.exercise}</p><label className="mt-4 block text-xs font-semibold" htmlFor="microservices-lesson-notes">Your design notes / decision record</label><textarea id="microservices-lesson-notes" rows={4} value={progress.notes[lesson.id] ?? ''} onChange={(event) => setProgress((current) => ({ ...current, notes: { ...current.notes, [lesson.id]: event.target.value } }))} placeholder="Record your chosen design, assumptions, alternatives, failure handling and evidence..." className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950" /><p className="mt-2 text-[11px] text-slate-500">Notes and completion sync to the signed-in learner account when account storage is available.</p></div>}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
              <div className="flex items-center gap-2"><Workflow className="h-5 w-5 text-indigo-500" /><h2 className="text-lg font-bold">Distributed failure simulator</h2></div>
              <p className="mt-1 text-sm text-slate-500">A deterministic teaching simulation. It does not call live services or provision infrastructure.</p>
              <div className="mt-4 flex flex-wrap gap-2">{([{ id: 'healthy', label: 'Healthy' }, { id: 'payment-slow', label: 'Payment slow' }, { id: 'payment-down', label: 'Payment unavailable' }, { id: 'broker-down', label: 'Broker unavailable' }] as const).map((item) => <button key={item.id} type="button" onClick={() => { setFailureMode(item.id); setSimulated(false); }} className={'rounded-lg border px-3 py-2 text-xs font-semibold ' + (failureMode === item.id ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' : 'border-slate-200 dark:border-slate-700')}>{item.label}</button>)}</div>
              <button type="button" onClick={() => setSimulated(true)} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"><Play className="h-4 w-4" /> Run scenario</button>
              {simulated && <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800"><div className="text-xs font-semibold text-slate-500">Order Service</div><div className="mt-1 text-sm font-bold text-emerald-600">Accepts order intent</div><p className="mt-1 text-xs leading-5 text-slate-500">Persists pending state and outbox event.</p></div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800"><div className="text-xs font-semibold text-slate-500">Dependency</div><div className={'mt-1 text-sm font-bold ' + (failureMode === 'healthy' ? 'text-emerald-600' : 'text-rose-600')}>{failureMode === 'healthy' ? 'Responds normally' : failureMode === 'payment-slow' ? 'Exceeds caller deadline' : failureMode === 'payment-down' ? 'Connection refused / 5xx' : 'Publish or consume delayed'}</div><p className="mt-1 text-xs leading-5 text-slate-500">{failureMode === 'healthy' ? 'Saga advances after required acknowledgements.' : failureMode === 'broker-down' ? 'Outbox rows remain pending and relay retries; monitor outbox age.' : 'Timeout bounds waiting; breaker and bulkhead protect caller capacity.'}</p></div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800"><div className="text-xs font-semibold text-slate-500">Expected handling</div><div className="mt-1 text-sm font-bold text-indigo-600">{failureMode === 'healthy' ? 'Confirm order' : failureMode === 'broker-down' ? 'Defer event delivery' : 'Keep pending / compensate'}</div><p className="mt-1 text-xs leading-5 text-slate-500">{failureMode === 'healthy' ? 'Emit OrderConfirmed after workflow success.' : failureMode === 'broker-down' ? 'Do not lose committed events; alert on relay lag.' : 'Do not claim payment success. Reconcile ambiguous outcomes using idempotency keys.'}</p></div>
              </div>}
            </section>

            <section className="rounded-2xl border border-indigo-200 bg-white p-5 dark:border-indigo-900 dark:bg-slate-900 sm:p-6">
              <div className="flex items-center gap-2"><Layers3 className="h-5 w-5 text-indigo-500" /><h2 className="text-lg font-bold">End-to-end capstone: resilient checkout platform</h2></div>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">Turn the patterns into one defensible system. Design an order workflow across independently owned services, prove its behavior under partial failure, and produce evidence that another engineer can review. This is an architecture exercise, not a deployed application.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { name: 'Order Service', owns: 'Order lifecycle, totals snapshot, saga state and outbox' },
                  { name: 'Inventory Service', owns: 'Stock ledger, reservations, expiry and release' },
                  { name: 'Payment Service', owns: 'Payment intents, provider references and reconciliation' },
                  { name: 'Shipping Service', owns: 'Shipment requests, labels and delivery status' },
                ].map((service) => <div key={service.name} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700"><div className="text-sm font-bold">{service.name}</div><p className="mt-1 text-xs leading-5 text-slate-500">{service.owns}</p></div>)}
              </div>
              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800"><h3 className="text-sm font-bold">Workflow and invariants</h3><ol className="mt-2 list-decimal space-y-2 pl-5 text-xs leading-5 text-slate-600 dark:text-slate-300"><li>Accept an idempotent CreateOrder command; persist PENDING and an outbox event atomically.</li><li>Reserve inventory with a reservation ID and expiry; duplicate commands return the original result.</li><li>Authorize payment using a stable payment-intent key; treat timeout as UNKNOWN, not DECLINED.</li><li>Request shipment only after required checks; confirm the order after durable acknowledgements.</li><li>On terminal failure, release inventory and void/refund payment through explicit compensations.</li><li>Run reconciliation for stuck or ambiguous workflows; never silently mark them successful.</li></ol></div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800"><h3 className="text-sm font-bold">Contracts to define</h3><pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3 text-[11px] leading-5 text-slate-100"><code>{`POST /v1/orders
Idempotency-Key: <client-generated-key>

OrderCreated.v1 {
  eventId, aggregateId, aggregateVersion,
  occurredAt, traceparent,
  orderId, customerId, currency, totalMinor
}

ReserveInventory.v1 {
  commandId, sagaId, orderId,
  sku, quantity, expiresAt
}`}</code></pre><p className="mt-2 text-xs leading-5 text-slate-500">Specify compatibility, authentication scopes, validation errors, correlation IDs, retryability and ownership for every API and event.</p></div>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"><h3 className="text-sm font-bold">Failure-injection acceptance tests</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-5 text-slate-600 dark:text-slate-300"><li>Kill the order process after DB commit but before publish; outbox relay must recover.</li><li>Deliver the same event twice; consumer side effects must occur once.</li><li>Delay payment beyond deadline; state remains UNKNOWN/PENDING until reconciliation.</li><li>Exhaust inventory; no payment capture or false order confirmation.</li><li>Make broker unavailable; committed outbox rows remain durable and observable.</li><li>Replay a poison event; quarantine it without blocking unrelated partitions.</li></ul></div>
                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"><h3 className="text-sm font-bold">Security and operations gates</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-5 text-slate-600 dark:text-slate-300"><li>Authenticate workload identity; authorize service-to-service scopes and tenant boundaries.</li><li>Encrypt transport and storage; rotate secrets and redact payment/PII from logs.</li><li>Propagate trace context and immutable correlation IDs across HTTP and messages.</li><li>Set bounded queues, deadlines, retry budgets, concurrency caps and DLQ ownership.</li><li>Separate liveness from readiness; drain traffic before shutdown.</li><li>Roll out with canary analysis, rollback criteria and backward-compatible migrations.</li></ul></div>
              </div>
              <div className="mt-4 rounded-xl border border-indigo-200 p-4 dark:border-indigo-900"><h3 className="text-sm font-bold">Required portfolio evidence</h3><p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">Submit a C4 context/container diagram, domain ownership map, sequence diagram, OpenAPI and event schemas, ADRs with rejected alternatives, saga state machine, threat model, SLO/error-budget proposal, failure-injection test report, deployment/rollback runbook and a 10-minute architecture defense. Mark every assumption and distinguish measured results from estimates.</p></div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
              <div className="flex items-center gap-2"><CircleHelp className="h-5 w-5 text-indigo-500" /><h2 className="text-lg font-bold">Architecture knowledge check</h2></div>
              <p className="mt-1 text-sm text-slate-500">Five scenario-based questions. Pass threshold: 4/5. Retry any time.</p>
              <div className="mt-4 space-y-5">{questions.map((question, index) => <div key={question.q}><div className="text-sm font-semibold">{index + 1}. {question.q}</div><div className="mt-2 grid gap-2">{question.options.map((option, optionIndex) => <button key={option} type="button" disabled={submitted} onClick={() => setAnswers((current) => ({ ...current, [index]: optionIndex }))} className={'rounded-lg border px-3 py-2 text-left text-xs ' + (answers[index] === optionIndex ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40' : 'border-slate-200 dark:border-slate-700')}>{option}</button>)}</div>{submitted && <p className={'mt-2 text-xs leading-5 ' + (answers[index] === question.answer ? 'text-emerald-600' : 'text-rose-600')}>{answers[index] === question.answer ? 'Correct. ' : 'Review. '} {question.explanation}</p>}</div>)}</div>
              {submitted ? <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><div className="text-sm font-bold">{score}/5 correct {score >= 4 ? '— passed' : '— 4/5 required'}</div><button type="button" onClick={() => { setAnswers({}); setSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold dark:border-slate-700"><RotateCcw className="h-3.5 w-3.5" /> Retry assessment</button></div> : <button type="button" disabled={Object.keys(answers).length !== questions.length} onClick={submitQuiz} className="mt-5 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-40 dark:bg-indigo-500 dark:text-slate-950">Submit assessment</button>}
              {progress.quizPassed && <p className="mt-3 text-xs font-semibold text-emerald-600">Assessment pass recorded in your learning progress.</p>}
            </section>
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500"><span>Curriculum coverage: {allLessons.length} lessons across five phases.</span><span className="inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" /> Offline simulation · no external side effects</span></div>
          </main>
        </div>
      </div>
    </div>
  );
}
