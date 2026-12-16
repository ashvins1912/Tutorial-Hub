import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Code2,
  Database,
  ExternalLink,
  Layers,
  Play,
  RotateCcw,
  Search,
  Server,
  ShieldAlert,
  Workflow,
} from 'lucide-react';
import {
  INTERVIEW_READINESS_CHECKLIST,
  MASTERBOOK_30_DAYS,
  MASTERBOOK_COMMON_TRADEOFFS,
  MASTERBOOK_PDF_URL,
  MASTERBOOK_PHASES,
  MASTERBOOK_REVISION_PLAN,
  MASTERBOOK_TOP_8_QUESTIONS,
  ONE_DAY_FINAL_REVISION,
  ORDER_PLATFORM_CASE_STUDY,
  type MasterbookPhaseId,
} from '../../data/backendMasterbook30DaysData';
import { useAccountState } from '../../hooks/useAccountState';
import { FlightMermaidViewer } from '../flight/FlightMermaidViewer';
import { CopyButton } from '../ui';
import { InlineDesiMentalModelBanner } from '../shared/InlineDesiMentalModelBanner';

type MasterbookMode = 'curriculum' | 'order-capstone' | 'revision-hub';
type CapstoneTab = 'requirements' | 'schema-apis' | 'saga-resilience' | 'production-stack';

interface MasterbookProgress {
  completedDays: number[];
  checkedReadiness: number[];
  checkedRevisionTasks: string[];
}

const INITIAL_PROGRESS: MasterbookProgress = {
  completedDays: [],
  checkedReadiness: [],
  checkedRevisionTasks: [],
};

interface SagaStepLog {
  id: number;
  status: 'CREATED' | 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  service: string;
  event: string;
  detail: string;
}

export function BackendMasterbook30DaysView({initialDay}:{initialDay?:number} = {}) {
  const [mode, setMode] = useState<MasterbookMode>('curriculum');
  const [phaseFilter, setPhaseFilter] = useState<'all' | MasterbookPhaseId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDayNum, setSelectedDayNum] = useState<number>(MASTERBOOK_30_DAYS.find(d=>d.day===initialDay)?.day ?? 1);
  const [revealedQaKeys, setRevealedQaKeys] = useState<Record<string, boolean>>({});
  const [progress, setProgress] = useAccountState<MasterbookProgress>(
    'sd-backend-masterbook-30d',
    INITIAL_PROGRESS,
    'patternforge_sd_backend_masterbook_30d_v1'
  );

  // Day 30 Capstone state
  const [capstoneTab, setCapstoneTab] = useState<CapstoneTab>('requirements');
  const [dauM, setDauM] = useState<number>(ORDER_PLATFORM_CASE_STUDY.defaultCapacity.dauMillions);
  const [ordersPerUser, setOrdersPerUser] = useState<number>(
    ORDER_PLATFORM_CASE_STUDY.defaultCapacity.ordersPerUserPerDay
  );
  const [peakMult, setPeakMult] = useState<number>(
    ORDER_PLATFORM_CASE_STUDY.defaultCapacity.peakMultiplier
  );
  const [orderKb, setOrderKb] = useState<number>(
    ORDER_PLATFORM_CASE_STUDY.defaultCapacity.orderSizeKb
  );

  // Day 30 Interactive Order Saga Simulator
  const [orderState, setOrderState] = useState<
    'IDLE' | 'CREATED' | 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED'
  >('IDLE');
  const [stockAvailable, setStockAvailable] = useState<number>(12);
  const [stockReserved, setStockReserved] = useState<number>(0);
  const [idempotencyHits, setIdempotencyHits] = useState<number>(0);
  const [breakerOpen, setBreakerOpen] = useState<boolean>(false);
  const [sagaLogs, setSagaLogs] = useState<SagaStepLog[]>([
    {
      id: 1,
      status: 'CREATED',
      service: 'Order Platform Ready',
      event: 'STANDBY',
      detail:
        'Run a happy-path order, payment failure compensation, duplicate retry, or gateway outage to trace the full Day 30 Saga.',
    },
  ]);

  const filteredDays = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MASTERBOOK_30_DAYS.filter((d) => {
      const matchPhase = phaseFilter === 'all' || d.phase === phaseFilter;
      const matchQuery =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q) ||
        `day ${d.day}`.includes(q) ||
        d.coreConcepts.some((c) => c.toLowerCase().includes(q));
      return matchPhase && matchQuery;
    });
  }, [phaseFilter, searchQuery]);

  const activeDay =
    MASTERBOOK_30_DAYS.find((d) => d.day === selectedDayNum) ??
    filteredDays[0] ??
    MASTERBOOK_30_DAYS[0];

  const activePhase =
    MASTERBOOK_PHASES.find((p) => p.id === activeDay.phase) ?? MASTERBOOK_PHASES[0];

  const toggleDayDone = (day: number) => {
    setProgress((prev) => ({
      ...prev,
      completedDays: prev.completedDays.includes(day)
        ? prev.completedDays.filter((x) => x !== day)
        : [...prev.completedDays, day],
    }));
  };

  const toggleReadiness = (index: number) => {
    setProgress((prev) => ({
      ...prev,
      checkedReadiness: prev.checkedReadiness.includes(index)
        ? prev.checkedReadiness.filter((x) => x !== index)
        : [...prev.checkedReadiness, index],
    }));
  };

  const toggleRevisionTask = (key: string) => {
    setProgress((prev) => ({
      ...prev,
      checkedRevisionTasks: prev.checkedRevisionTasks.includes(key)
        ? prev.checkedRevisionTasks.filter((x) => x !== key)
        : [...prev.checkedRevisionTasks, key],
    }));
  };

  const toggleQa = (key: string) => {
    setRevealedQaKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Day 30 Capacity Estimator Derived Numbers
  const orderCap = useMemo(() => {
    const ordersPerDay = dauM * 1_000_000 * ordersPerUser;
    const avgRps = ordersPerDay / 86_400;
    const peakRps = avgRps * peakMult;
    const dailyGb = (ordersPerDay * orderKb) / (1024 * 1024);
    const monthlyGb = dailyGb * 30;
    const yearlyTb = (dailyGb * 365) / 1024;
    return { ordersPerDay, avgRps, peakRps, dailyGb, monthlyGb, yearlyTb };
  }, [dauM, ordersPerUser, peakMult, orderKb]);

  // Day 30 Saga Simulation Handlers
  const runHappyPathSaga = () => {
    if (stockAvailable < 2) {
      setOrderState('FAILED');
      setSagaLogs((prev) => [
        {
          id: Date.now(),
          status: 'FAILED',
          service: 'Inventory Service',
          event: 'InventoryReservationFailed',
          detail:
            'Available stock exhausted. Reset simulator inventory to run another happy-path checkout.',
        },
        ...prev.slice(0, 6),
      ]);
      return;
    }
    setBreakerOpen(false);
    setStockAvailable((s) => s - 2);
    setOrderState('COMPLETED');
    setSagaLogs((prev) => [
      {
        id: Date.now() + 3,
        status: 'COMPLETED',
        service: 'Order + Notification Service',
        event: 'OrderCompleted',
        detail:
          'PaymentSucceeded consumed -> Order marked COMPLETED -> Confirmation email & push dispatched asynchronously.',
      },
      {
        id: Date.now() + 2,
        status: 'PENDING',
        service: 'Payment Service',
        event: 'PaymentSucceeded',
        detail:
          'Gateway captured $149.00 & verified HMAC webhook -> published PaymentSucceeded to Kafka.',
      },
      {
        id: Date.now() + 1,
        status: 'PENDING',
        service: 'Inventory Service',
        event: 'InventoryReserved',
        detail:
          'Consumed OrderCreated -> atomically decremented available_qty by 2 (checked available_qty >= 2).',
      },
      {
        id: Date.now(),
        status: 'CREATED',
        service: 'Order Service (Outbox)',
        event: 'OrderCreated',
        detail:
          'ACID Tx saved Order (PENDING) + Outbox row -> Debezium CDC relayed OrderCreated with zero dual-write risk.',
      },
      ...prev.slice(0, 3),
    ]);
  };

  const runPaymentFailureSaga = () => {
    setBreakerOpen(false);
    setStockReserved(0);
    setOrderState('CANCELLED');
    setSagaLogs((prev) => [
      {
        id: Date.now() + 3,
        status: 'CANCELLED',
        service: 'Order + Inventory (Compensated)',
        event: 'OrderCancelled',
        detail:
          'Compensation complete: Inventory Service released 2 reserved units back to available stock; Order transitioned PENDING -> CANCELLED.',
      },
      {
        id: Date.now() + 2,
        status: 'FAILED',
        service: 'Payment Service',
        event: 'PaymentFailed',
        detail:
          'Card issuer declined payment -> Payment Service emitted PaymentFailed to Kafka to trigger Saga rollback.',
      },
      {
        id: Date.now() + 1,
        status: 'PENDING',
        service: 'Inventory Service',
        event: 'InventoryReserved',
        detail:
          'Temporarily reserved 2 units for Order before payment attempt.',
      },
      ...prev.slice(0, 4),
    ]);
  };

  const runDuplicateRetry = () => {
    setIdempotencyHits((c) => c + 1);
    setSagaLogs((prev) => [
      {
        id: Date.now(),
        status: orderState === 'IDLE' ? 'COMPLETED' : orderState,
        service: 'Order Service (Idempotency Guard)',
        event: 'IDEMPOTENCY_HIT',
        detail:
          'Client retried POST /api/orders with identical X-Idempotency-Key -> UNIQUE constraint hit -> returned cached 202 response with ZERO duplicate order or double charge.',
      },
      ...prev.slice(0, 6),
    ]);
  };

  const runGatewayCircuitTrip = () => {
    setBreakerOpen(true);
    setOrderState('PENDING');
    setSagaLogs((prev) => [
      {
        id: Date.now(),
        status: 'PENDING',
        service: 'Payment Circuit Breaker',
        event: 'CIRCUIT_OPEN (30s cooldown)',
        detail:
          'External Payment Gateway p99 hit 6s (>50% timeout rate) -> Breaker tripped OPEN to protect API threads; order stays PENDING for jittered async retry.',
      },
      ...prev.slice(0, 6),
    ]);
  };

  const resetSaga = () => {
    setOrderState('IDLE');
    setStockAvailable(12);
    setStockReserved(0);
    setIdempotencyHits(0);
    setBreakerOpen(false);
    setSagaLogs([
      {
        id: Date.now(),
        status: 'CREATED',
        service: 'Order Platform Reset',
        event: 'STANDBY',
        detail: 'Restored inventory (12 units), closed circuit breaker, and cleared event log.',
      },
    ]);
  };

  const completedPct = Math.round((progress.completedDays.length / MASTERBOOK_30_DAYS.length) * 100);
  const readinessPct = Math.round(
    (progress.checkedReadiness.length / INTERVIEW_READINESS_CHECKLIST.length) * 100
  );

  const bannerSubject =
    mode === 'order-capstone'
      ? `Day 30 Capstone · Scalable Order Platform (${capstoneTab})`
      : mode === 'revision-hub'
        ? '30-Day Backend Masterbook · Final Revision & Trade-offs'
        : `Day ${activeDay.day}: ${activeDay.title}`;
  const bannerHint =
    mode === 'order-capstone'
      ? `saga outbox cdc idempotency circuit breaker kafka order platform ${capstoneTab}`
      : `${activeDay.title} ${activeDay.summary} ${activeDay.coreConcepts.join(' ')}`;

  return (
    <div className="space-y-6">
      <InlineDesiMentalModelBanner
        domain="cloud-system-design"
        subjectLabel={bannerSubject}
        contextHint={bannerHint}
        variant="compact"
      />
      {/* Top Hero & Mode Switcher */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Backend Engineering &amp; System Design Masterbook</span>
              <span aria-hidden="true">·</span>
              <span>30 Days</span>
              <span aria-hidden="true">·</span>
              <span>5 Phases + Scalable Order Platform Capstone</span>
            </div>
            <h2 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
              30 Days. 30 Production Backend &amp; Distributed Systems Concepts
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Work sequentially from HTTP, ACID isolation, caching, and sharding through Kafka,
              distributed locks, Sagas, Outbox/CDC, observability, and an end-to-end 10M DAU Order
              Platform architecture.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
              <div>
                <div className="font-sans text-slate-500 dark:text-slate-400">Days mastered</div>
                <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {progress.completedDays.length} / 30 ({completedPct}%)
                </div>
              </div>
              <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
              <div>
                <div className="font-sans text-slate-500 dark:text-slate-400">Readiness</div>
                <div className="text-lg font-semibold text-sky-700 dark:text-sky-400">
                  {readinessPct}%
                </div>
              </div>
            </div>

            <a
              href={MASTERBOOK_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 whitespace-nowrap shrink-0 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              Open Original PDF
            </a>
          </div>
        </div>

        {/* Mode Segmented Control */}
        <div
          role="tablist"
          aria-label="30-Day Backend Masterbook sections"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
        >
          {(
            [
              { id: 'curriculum', label: '30-Day Curriculum Explorer', icon: BookOpen },
              { id: 'order-capstone', label: 'Day 30: Scalable Order Platform', icon: Workflow },
              { id: 'revision-hub', label: 'Revision Plan & Readiness', icon: ClipboardCheck },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* ====================================================================
          MODE 1: 30-DAY CURRICULUM EXPLORER
         ==================================================================== */}
      {mode === 'curriculum' && (
        <div className="space-y-5">
          {/* Phase Filter + Search Bar */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPhaseFilter('all')}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                  phaseFilter === 'all'
                    ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-200'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                All 30 Days
              </button>
              {MASTERBOOK_PHASES.map((ph) => (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => {
                    setPhaseFilter(ph.id);
                    const firstInPhase = MASTERBOOK_30_DAYS.find((d) => d.phase === ph.id);
                    if (firstInPhase) setSelectedDayNum(firstInPhase.day);
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                    phaseFilter === ph.id
                      ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-200'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {ph.dayRange}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search days (Kafka, ACID, Lock, Saga)..."
                aria-label="Search 30-day masterbook"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 py-2 pl-9 pr-3 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Two-Zone Curriculum Layout */}
          <div className="grid grid-cols-1 xl:grid-cols-[340px_minmax(0,1fr)] gap-5 items-start">
            {/* Left Rail: 30-Day Index */}
            <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden xl:sticky xl:top-20">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  30-Day Study Roadmap
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {filteredDays.length} shown
                </span>
              </div>

              <div className="max-h-[640px] overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800">
                {filteredDays.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    No days match "{searchQuery}". Clear search to browse all 30 topics.
                  </div>
                ) : (
                  filteredDays.map((dayItem) => {
                    const isSelected = dayItem.day === activeDay.day;
                    const isDone = progress.completedDays.includes(dayItem.day);
                    return (
                      <button
                        key={dayItem.day}
                        type="button"
                        onClick={() => setSelectedDayNum(dayItem.day)}
                        aria-current={isSelected ? 'page' : undefined}
                        className={`w-full text-left px-4 py-3 transition-colors flex items-start justify-between gap-2.5 ${
                          isSelected
                            ? 'bg-slate-900 dark:bg-sky-500/15 text-white dark:text-sky-100'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <div className="min-w-0">
                          <div
                            className={`text-[11px] font-mono tabular-nums ${
                              isSelected
                                ? 'text-sky-300 dark:text-sky-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            Day {String(dayItem.day).padStart(2, '0')}
                          </div>
                          <div className="text-xs sm:text-sm font-semibold leading-snug mt-0.5">
                            {dayItem.title}
                          </div>
                        </div>
                        {isDone && (
                          <CheckCircle2
                            className="w-4 h-4 text-emerald-500 shrink-0 mt-1"
                            aria-label="Completed"
                          />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Right Pane: Active Day Deep Dive */}
            <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 space-y-6">
              {/* Day Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    <span className="text-sky-700 dark:text-sky-400 font-semibold">
                      Day {String(activeDay.day).padStart(2, '0')} of 30
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans">{activePhase.title}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-slate-100">
                    {activeDay.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                    {activeDay.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {activeDay.day === 30 && (
                    <button
                      type="button"
                      onClick={() => setMode('order-capstone')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-sky-400 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/50 text-xs font-semibold text-sky-800 dark:text-sky-200 hover:border-sky-500 whitespace-nowrap"
                    >
                      Open Day 30 Workbench
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleDayDone(activeDay.day)}
                    aria-pressed={progress.completedDays.includes(activeDay.day)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      progress.completedDays.includes(activeDay.day)
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-sky-400'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    {progress.completedDays.includes(activeDay.day)
                      ? 'Day Completed'
                      : 'Mark Day Complete'}
                  </button>
                </div>
              </div>

              {/* Core Mental Model & Concepts */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Core Engineering Mechanics
                </h4>
                <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeDay.coreConcepts.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-3.5"
                    >
                      <span className="font-mono tabular-nums text-xs font-semibold text-sky-700 dark:text-sky-400 pt-0.5 shrink-0">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Architecture Execution Pipeline */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  End-to-End Architecture Flow
                </h4>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2">
                  {activeDay.architectureFlow.map((hop, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 text-xs sm:text-sm font-mono text-slate-800 dark:text-slate-200"
                    >
                      <span className="text-sky-700 dark:text-sky-400 font-semibold shrink-0 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="leading-relaxed">{hop}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Optional Comparison Table */}
              {activeDay.comparisonTable && (
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {activeDay.comparisonTable.title}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                          {activeDay.comparisonTable.headers.map((h) => (
                            <th key={h} className="py-2.5 px-3 font-semibold whitespace-nowrap">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                        {activeDay.comparisonTable.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`py-2.5 px-3 leading-relaxed ${
                                  cIdx === 0
                                    ? 'font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap'
                                    : ''
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Optional Production Code Snippet */}
              {activeDay.codeBlock && (
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                      <Code2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                      <span>{activeDay.codeBlock.title}</span>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        · {activeDay.codeBlock.language}
                      </span>
                    </div>
                    <CopyButton text={activeDay.codeBlock.code} label="Copy" />
                  </div>
                  <pre className="p-4 text-xs font-mono leading-relaxed text-slate-800 dark:text-slate-200 bg-slate-50/40 dark:bg-slate-950 overflow-x-auto">
                    <code>{activeDay.codeBlock.code}</code>
                  </pre>
                  {activeDay.codeBlock.note && (
                    <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 text-xs text-slate-600 dark:text-slate-400">
                      Note: {activeDay.codeBlock.note}
                    </div>
                  )}
                </div>
              )}

              {/* Production Best Practices */}
              <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 space-y-2">
                <h4 className="text-xs font-semibold text-emerald-900 dark:text-emerald-300">
                  Production Engineering Best Practices
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 list-disc pl-5 leading-relaxed">
                  {activeDay.bestPractices.map((bp, idx) => (
                    <li key={idx}>{bp}</li>
                  ))}
                </ul>
              </div>

              {/* Interactive Interview Quick Questions */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Interview Check — Click to Reveal Model Answer
                </h4>
                <div className="space-y-2">
                  {activeDay.interviewQa.map((qa, idx) => {
                    const key = `day-${activeDay.day}-qa-${idx}`;
                    const open = Boolean(revealedQaKeys[key]);
                    return (
                      <div
                        key={key}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => toggleQa(key)}
                          aria-expanded={open}
                          className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 bg-slate-50/60 dark:bg-slate-950/50 hover:bg-slate-100/70 dark:hover:bg-slate-800/50 transition-colors"
                        >
                          <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {qa.question}
                          </span>
                          {open ? (
                            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                          )}
                        </button>
                        {open && (
                          <div className="px-4 py-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                            {qa.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Previous / Next Day Footer Controls */}
              <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  disabled={activeDay.day <= 1}
                  onClick={() => setSelectedDayNum((d) => Math.max(1, d - 1))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 disabled:opacity-40 whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  Previous Day
                </button>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  Day {activeDay.day} / 30
                </span>
                <button
                  type="button"
                  disabled={activeDay.day >= 30}
                  onClick={() => setSelectedDayNum((d) => Math.min(30, d + 1))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 disabled:opacity-40 whitespace-nowrap"
                >
                  Next Day
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODE 2: DAY 30 CAPSTONE — SCALABLE ORDER PLATFORM
         ==================================================================== */}
      {mode === 'order-capstone' && (
        <section className="space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Day 30 End-to-End Case Study · 10M DAU · 5M Orders/Day · 10x Flash Spikes
                </div>
                <h3 className="text-xl font-display font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  Scalable E-Commerce Order Platform Architecture
                </h3>
              </div>

              <div className="inline-flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                {(
                  [
                    { id: 'requirements', label: '1. Capacity & Reqs' },
                    { id: 'schema-apis', label: '2. Schema, APIs & Events' },
                    { id: 'saga-resilience', label: '3. Interactive Saga & Failures' },
                    { id: 'production-stack', label: '4. Production Stack' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setCapstoneTab(t.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      capstoneTab === t.id
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab 1: Requirements & Interactive Capacity Math */}
            {capstoneTab === 'requirements' && (
              <div className="space-y-5 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 space-y-2">
                    <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Functional Requirements
                    </h4>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                      {ORDER_PLATFORM_CASE_STUDY.functionalRequirements.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 space-y-2">
                    <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Non-Functional Requirements
                    </h4>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                      {ORDER_PLATFORM_CASE_STUDY.nonFunctionalRequirements.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Interactive Order Capacity Estimator */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Calculator className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Interactive Order Platform Capacity Estimator
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setDauM(ORDER_PLATFORM_CASE_STUDY.defaultCapacity.dauMillions);
                        setOrdersPerUser(
                          ORDER_PLATFORM_CASE_STUDY.defaultCapacity.ordersPerUserPerDay
                        );
                        setPeakMult(ORDER_PLATFORM_CASE_STUDY.defaultCapacity.peakMultiplier);
                        setOrderKb(ORDER_PLATFORM_CASE_STUDY.defaultCapacity.orderSizeKb);
                      }}
                      className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline"
                    >
                      Reset to Masterbook Baseline (10M DAU)
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                    <label className="space-y-1.5 block">
                      <span className="flex justify-between text-slate-700 dark:text-slate-200 font-medium">
                        <span>DAU</span>
                        <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                          {dauM}M
                        </span>
                      </span>
                      <input
                        type="range"
                        min={1}
                        max={50}
                        step={1}
                        value={dauM}
                        onChange={(e) => setDauM(Number(e.target.value))}
                        className="w-full accent-sky-600"
                      />
                    </label>
                    <label className="space-y-1.5 block">
                      <span className="flex justify-between text-slate-700 dark:text-slate-200 font-medium">
                        <span>Orders / User / Day</span>
                        <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                          {ordersPerUser}
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0.1}
                        max={3}
                        step={0.1}
                        value={ordersPerUser}
                        onChange={(e) => setOrdersPerUser(Number(e.target.value))}
                        className="w-full accent-sky-600"
                      />
                    </label>
                    <label className="space-y-1.5 block">
                      <span className="flex justify-between text-slate-700 dark:text-slate-200 font-medium">
                        <span>Flash Peak Multiplier</span>
                        <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                          {peakMult}x
                        </span>
                      </span>
                      <input
                        type="range"
                        min={2}
                        max={25}
                        step={1}
                        value={peakMult}
                        onChange={(e) => setPeakMult(Number(e.target.value))}
                        className="w-full accent-sky-600"
                      />
                    </label>
                    <label className="space-y-1.5 block">
                      <span className="flex justify-between text-slate-700 dark:text-slate-200 font-medium">
                        <span>Avg Order Record Size</span>
                        <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                          {orderKb} KB
                        </span>
                      </span>
                      <input
                        type="range"
                        min={1}
                        max={16}
                        step={1}
                        value={orderKb}
                        onChange={(e) => setOrderKb(Number(e.target.value))}
                        className="w-full accent-sky-600"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono tabular-nums">
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
                      <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400">
                        Daily Orders
                      </div>
                      <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1">
                        {(orderCap.ordersPerDay / 1_000_000).toFixed(1)}M / day
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
                      <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400">
                        Avg / Peak Write RPS
                      </div>
                      <div className="text-base font-bold text-sky-700 dark:text-sky-400 mt-1">
                        {Math.round(orderCap.avgRps).toLocaleString()} /{' '}
                        {Math.round(orderCap.peakRps).toLocaleString()}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
                      <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400">
                        Daily / Monthly Storage
                      </div>
                      <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1">
                        {orderCap.dailyGb.toFixed(1)} GB · {orderCap.monthlyGb.toFixed(0)} GB/mo
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
                      <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400">
                        Yearly Raw / 3x Replicated
                      </div>
                      <div className="text-base font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                        {orderCap.yearlyTb.toFixed(1)} TB / {(orderCap.yearlyTb * 3).toFixed(1)} TB
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Schema, APIs, Services & Kafka Sequence */}
            {capstoneTab === 'schema-apis' && (
              <div className="space-y-5 pt-2">
                {/* 6 Core Tables */}
                <div className="space-y-2.5">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    Relational Database Schema (6 Core Tables)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {ORDER_PLATFORM_CASE_STUDY.tables.map((t) => (
                      <div
                        key={t.name}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-3.5 space-y-2"
                      >
                        <div className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                          {t.name}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400">{t.purpose}</p>
                        <div className="font-mono text-[11px] text-slate-800 dark:text-slate-200 leading-relaxed">
                          {t.columns.join(', ')}
                        </div>
                        <div className="text-[11px] font-mono text-sky-700 dark:text-sky-400 pt-1 border-t border-slate-200 dark:border-slate-800">
                          Indexes: {t.indexes}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 5 Core REST APIs */}
                <div className="space-y-2.5">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <Server className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                    Order Platform REST APIs
                  </h4>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
                    {ORDER_PLATFORM_CASE_STUDY.apis.map((api) => (
                      <div
                        key={api.path}
                        className="p-3 grid grid-cols-1 lg:grid-cols-12 gap-2 text-xs bg-slate-50/40 dark:bg-slate-950/30"
                      >
                        <div className="lg:col-span-4 font-mono font-semibold text-slate-900 dark:text-slate-100">
                          <span className="text-sky-700 dark:text-sky-400 mr-2">{api.method}</span>
                          {api.path}
                        </div>
                        <div className="lg:col-span-4 text-slate-700 dark:text-slate-300">
                          {api.purpose}
                        </div>
                        <div className="lg:col-span-4 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                          {api.guarantee}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Microservices & Kafka Events */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                    <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Microservice Decomposition (5 Services)
                    </h4>
                    <div className="space-y-2 text-xs">
                      {ORDER_PLATFORM_CASE_STUDY.services.map((s) => (
                        <div key={s.name}>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {s.name}:{' '}
                          </span>
                          <span className="text-slate-600 dark:text-slate-300">{s.role}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                    <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Kafka Domain Events (Partitioned by order_id)
                    </h4>
                    <div className="text-xs font-mono text-slate-700 dark:text-slate-300 leading-relaxed">
                      {ORDER_PLATFORM_CASE_STUDY.kafkaEvents.join(' · ')}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 pt-2">
                      Keying Kafka partitions by order_id preserves strict causal event order per
                      order across Inventory, Payment, and Notification consumer groups.
                    </p>
                  </div>
                </div>

                <FlightMermaidViewer
                  title="Scalable Order Platform — End-to-End Outbox & Saga Sequence"
                  subtitle="Shows synchronous idempotent order creation followed by asynchronous Kafka + Inventory + Payment choreography."
                  mermaidCode={ORDER_PLATFORM_CASE_STUDY.sequenceMermaid}
                />
              </div>
            )}

            {/* Tab 3: Interactive Saga & Failure Handling Matrix */}
            {capstoneTab === 'saga-resilience' && (
              <div className="space-y-5 pt-2">
                {/* Interactive Order Saga Simulator */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 p-5 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Interactive Order Lifecycle &amp; Saga Compensation Simulator
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        State Machine: CREATED -&gt; PENDING -&gt; COMPLETED | FAILED | CANCELLED
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={resetSaga}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 self-start"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      Reset Simulator
                    </button>
                  </div>

                  {/* State Readout Strip */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono tabular-nums text-xs">
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                      <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                        Order State
                      </div>
                      <div className="text-sm font-bold text-sky-700 dark:text-sky-400 mt-0.5">
                        {orderState}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                      <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                        Available / Reserved Stock
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                        {stockAvailable} avail · {stockReserved} res
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                      <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                        Idempotent Dedupes
                      </div>
                      <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                        {idempotencyHits} blocked
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                      <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                        Payment Circuit Breaker
                      </div>
                      <div
                        className={`text-sm font-bold mt-0.5 ${
                          breakerOpen
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {breakerOpen ? 'OPEN (Fail-Fast)' : 'CLOSED (Healthy)'}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Trigger Buttons */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={runHappyPathSaga}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400"
                    >
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      Run Happy-Path Order (2 units)
                    </button>
                    <button
                      type="button"
                      onClick={runPaymentFailureSaga}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-xs font-semibold text-amber-900 dark:text-amber-200"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                      Simulate Payment Fail (Trigger Compensation)
                    </button>
                    <button
                      type="button"
                      onClick={runDuplicateRetry}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-semibold text-emerald-900 dark:text-emerald-200"
                    >
                      Send Duplicate Retry (Same Key)
                    </button>
                    <button
                      type="button"
                      onClick={runGatewayCircuitTrip}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-xs font-semibold text-rose-800 dark:text-rose-200"
                    >
                      Simulate Payment Gateway Outage
                    </button>
                  </div>

                  {/* Event Trace Log */}
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
                    {sagaLogs.map((log) => (
                      <div key={log.id} className="px-3.5 py-2.5 text-xs space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2 font-mono">
                          <span className="font-semibold text-sky-700 dark:text-sky-400">
                            {log.event}
                          </span>
                          <span aria-hidden="true" className="text-slate-400">
                            ·
                          </span>
                          <span className="text-slate-600 dark:text-slate-400">{log.service}</span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                          {log.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Failure Handling Matrix */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Production Failure Handling Matrix
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                          <th className="py-2.5 px-3 font-semibold">Failure Scenario</th>
                          <th className="py-2.5 px-3 font-semibold">Risk / Impact</th>
                          <th className="py-2.5 px-3 font-semibold">Production Mitigation</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                        {ORDER_PLATFORM_CASE_STUDY.failureMatrix.map((row) => (
                          <tr key={row.failureScenario}>
                            <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100">
                              {row.failureScenario}
                            </td>
                            <td className="py-2.5 px-3">{row.impact}</td>
                            <td className="py-2.5 px-3">{row.mitigation}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Architecture Trade-offs */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Key Architectural Trade-Offs
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                          <th className="py-2.5 px-3 font-semibold">Decision</th>
                          <th className="py-2.5 px-3 font-semibold">Option A</th>
                          <th className="py-2.5 px-3 font-semibold">Option B</th>
                          <th className="py-2.5 px-3 font-semibold">Recommended Path</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                        {ORDER_PLATFORM_CASE_STUDY.tradeoffs.map((tr) => (
                          <tr key={tr.decision}>
                            <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                              {tr.decision}
                            </td>
                            <td className="py-2.5 px-3">{tr.optionA}</td>
                            <td className="py-2.5 px-3">{tr.optionB}</td>
                            <td className="py-2.5 px-3">{tr.recommendation}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: Production Cloud Stack */}
            {capstoneTab === 'production-stack' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                {ORDER_PLATFORM_CASE_STUDY.productionStack.map((item) => (
                  <div
                    key={item.layer}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 space-y-1.5"
                  >
                    <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                      {item.layer}
                    </div>
                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                      {item.tech}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ====================================================================
          MODE 3: REVISION PLAN, TOP 8 Q&A & INTERVIEW READINESS HUB
         ==================================================================== */}
      {mode === 'revision-hub' && (
        <div className="space-y-6">
          {/* 30-Day Revision Checklist + 1-Day Sprint Schedule */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div>
                <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
                  30-Day Structured Revision Checklist
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Track weekly mastery checkpoints from HTTP fundamentals to Day 30 whiteboard runs.
                </p>
              </div>
              <div className="space-y-3">
                {MASTERBOOK_REVISION_PLAN.map((block) => (
                  <div
                    key={block.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
                        {block.period}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">{block.focus}</span>
                    </div>
                    <div className="space-y-1.5">
                      {block.tasks.map((task, tIdx) => {
                        const key = `${block.id}-${tIdx}`;
                        const checked = progress.checkedRevisionTasks.includes(key);
                        return (
                          <label
                            key={key}
                            className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleRevisionTask(key)}
                              className="mt-0.5 accent-sky-600"
                            />
                            <span className={checked ? 'line-through text-slate-400' : ''}>
                              {task}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-5">
              {/* 1-Day 9-Hour Rapid Revision Plan */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
                  1-Day Rapid Revision Plan (9-Hour Interview Sprint)
                </h3>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                  {ONE_DAY_FINAL_REVISION.map((row) => (
                    <div key={row.slot} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="font-mono font-semibold text-sky-700 dark:text-sky-400 mr-2">
                          {row.slot} ({row.duration})
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {row.topics}
                        </span>
                      </div>
                      <span className="text-slate-500 dark:text-slate-400">{row.goal}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Final Interview Readiness Checklist */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
                    Final Interview Readiness Checklist
                  </h3>
                  <span className="text-xs font-mono tabular-nums font-semibold text-sky-700 dark:text-sky-400">
                    {progress.checkedReadiness.length} / {INTERVIEW_READINESS_CHECKLIST.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {INTERVIEW_READINESS_CHECKLIST.map((item, idx) => {
                    const checked = progress.checkedReadiness.includes(idx);
                    return (
                      <label
                        key={idx}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleReadiness(idx)}
                          className="mt-1 accent-emerald-600"
                        />
                        <span className={checked ? 'line-through text-slate-400' : ''}>{item}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>

          {/* Common Trade-Offs Cheat Sheet */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Common Architecture Trade-Offs Cheat Sheet
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-4 font-semibold">Axis</th>
                    <th className="py-2.5 px-4 font-semibold">Side A</th>
                    <th className="py-2.5 px-4 font-semibold">Side B</th>
                    <th className="py-2.5 px-4 font-semibold">Interview Rule of Thumb</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {MASTERBOOK_COMMON_TRADEOFFS.map((tr) => (
                    <tr key={tr.axis}>
                      <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {tr.axis}
                      </td>
                      <td className="py-2.5 px-4">{tr.left}</td>
                      <td className="py-2.5 px-4">{tr.right}</td>
                      <td className="py-2.5 px-4">{tr.ruleOfThumb}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Top 8 System Design Interview Questions */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
              Top 8 Masterbook Interview Questions
            </h3>
            <div className="space-y-2">
              {MASTERBOOK_TOP_8_QUESTIONS.map((qa, idx) => {
                const key = `top8-${idx}`;
                const open = Boolean(revealedQaKeys[key]);
                return (
                  <div
                    key={key}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleQa(key)}
                      aria-expanded={open}
                      className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 bg-slate-50/60 dark:bg-slate-950/50 hover:bg-slate-100/70 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {qa.question}
                      </span>
                      {open ? (
                        <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                    {open && (
                      <div className="px-4 py-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                        {qa.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
