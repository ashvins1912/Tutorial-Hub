import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Code2,
  CreditCard,
  Database,
  ExternalLink,
  Layers,
  Lock,
  Radio,
  RotateCcw,
  ShieldCheck,
  Ticket,
  Users,
} from 'lucide-react';
import {
  BOOKMYSHOW_APIS,
  BOOKMYSHOW_CACHE_TTL_TABLE,
  BOOKMYSHOW_CHECKLIST_12,
  BOOKMYSHOW_DEFAULT_CAPACITY,
  BOOKMYSHOW_DEVOPS_STACK,
  BOOKMYSHOW_ENHANCEMENTS,
  BOOKMYSHOW_FAILURE_MATRIX,
  BOOKMYSHOW_FUNCTIONAL_REQUIREMENTS,
  BOOKMYSHOW_HLD_MERMAID,
  BOOKMYSHOW_INTERVIEW_QA,
  BOOKMYSHOW_KAFKA_TOPICS,
  BOOKMYSHOW_KPIS,
  BOOKMYSHOW_LOCK_JSON_EXAMPLE,
  BOOKMYSHOW_NON_FUNCTIONAL_REQUIREMENTS,
  BOOKMYSHOW_PDF_URL,
  BOOKMYSHOW_REDIS_LUA_SNIPPET,
  BOOKMYSHOW_ROLES,
  BOOKMYSHOW_SECURITY_THREATS,
  BOOKMYSHOW_STORAGE_BREAKDOWN,
  BOOKMYSHOW_TABLES,
  BOOKMYSHOW_TRADEOFFS,
  BOOKMYSHOW_USER_JOURNEY,
} from '../../data/bookMyShowHandbookData';
import { useAccountState } from '../../hooks/useAccountState';
import { FlightMermaidViewer } from '../flight/FlightMermaidViewer';
import { CopyButton } from '../ui';
import { InlineDesiMentalModelBanner } from '../shared/InlineDesiMentalModelBanner';

type BmsTab =
  | 'seat-simulator'
  | 'scope-capacity'
  | 'schema-apis'
  | 'kafka-caching'
  | 'scale-security'
  | 'interview-checklist';

type SeatStatus = 'AVAILABLE' | 'LOCKED_YOU' | 'LOCKED_RIVAL' | 'BOOKED';

interface SeatCell {
  id: string;
  row: string;
  col: number;
  tier: 'Silver' | 'Gold' | 'Recliner';
  price: number;
  status: SeatStatus;
}

interface SimLogEntry {
  id: number;
  tag: 'REDIS' | 'BOOKING' | 'PAYMENT' | 'KAFKA' | 'CONFLICT' | 'REFUND';
  command: string;
  detail: string;
}

const ROWS = ['A', 'B', 'C', 'D', 'E'] as const;
const COLS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

function buildInitialSeats(): SeatCell[] {
  const preBooked = new Set(['A4', 'A5', 'C4', 'C5', 'D3', 'D4', 'E4']);
  const preRivalLocked = new Set(['B6', 'B7']);
  const seats: SeatCell[] = [];
  for (const row of ROWS) {
    const tier = row === 'E' ? 'Recliner' : row === 'C' || row === 'D' ? 'Gold' : 'Silver';
    const price = tier === 'Recliner' ? 600 : tier === 'Gold' ? 380 : 250;
    for (const col of COLS) {
      const id = `${row}${col}`;
      const status: SeatStatus = preBooked.has(id)
        ? 'BOOKED'
        : preRivalLocked.has(id)
          ? 'LOCKED_RIVAL'
          : 'AVAILABLE';
      seats.push({ id, row, col, tier, price, status });
    }
  }
  return seats;
}

function formatTtl(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface BookMyShowArchitectureLabProps {
  compactHeader?: boolean;
}

export function BookMyShowArchitectureLab({
  compactHeader = false,
}: BookMyShowArchitectureLabProps) {
  const [activeTab, setActiveTab] = useState<BmsTab>('seat-simulator');

  // Interactive Seat-Locking Simulator State
  const [seats, setSeats] = useState<SeatCell[]>(() => buildInitialSeats());
  const [selectedIds, setSelectedIds] = useState<string[]>(['C2', 'C3']);
  const [activeLockToken, setActiveLockToken] = useState<string | null>(null);
  const [expiredLockToken, setExpiredLockToken] = useState<string | null>(null);
  const [ttlRemaining, setTtlRemaining] = useState<number>(0);
  const [confirmedTicket, setConfirmedTicket] = useState<{
    bookingId: string;
    seats: string[];
    total: number;
    qrCode: string;
  } | null>(null);
  const [logs, setLogs] = useState<SimLogEntry[]>([
    {
      id: 1,
      tag: 'REDIS',
      command: 'GET availability:show:101',
      detail:
        'Loaded Screen 4 (IMAX 3D · 7:30 PM) seat map in 1.8ms. Pick up to 6 available seats and acquire a 10-minute atomic Redis lock.',
    },
  ]);

  // Interactive Capacity Estimator State
  const [dauM, setDauM] = useState<number>(BOOKMYSHOW_DEFAULT_CAPACITY.dauMillions);
  const [bookingsPerUser, setBookingsPerUser] = useState<number>(
    BOOKMYSHOW_DEFAULT_CAPACITY.bookingsPerUserPerDay
  );
  const [peakMult, setPeakMult] = useState<number>(BOOKMYSHOW_DEFAULT_CAPACITY.peakMultiplier);
  const [rwRatio, setRwRatio] = useState<number>(BOOKMYSHOW_DEFAULT_CAPACITY.readToWriteRatio);

  // API Filter & Q&A Reveal State
  const [apiGroupFilter, setApiGroupFilter] = useState<'All' | (typeof BOOKMYSHOW_APIS)[number]['group']>('All');
  const [openQa, setOpenQa] = useState<Record<number, boolean>>({});
  const [checkedChecklist, setCheckedChecklist] = useAccountState<number[]>(
    'sd-bookmyshow-checklist-12',
    [],
    'patternforge_sd_bookmyshow_checklist_v1'
  );

  // Countdown timer for active Redis lock
  useEffect(() => {
    if (!activeLockToken || ttlRemaining <= 0) return;
    const timer = window.setInterval(() => {
      setTtlRemaining((prev) => {
        if (prev <= 1) {
          // Auto-expire Redis lock!
          setExpiredLockToken(activeLockToken);
          setActiveLockToken(null);
          setSeats((cur) =>
            cur.map((s) => (s.status === 'LOCKED_YOU' ? { ...s, status: 'AVAILABLE' } : s))
          );
          setLogs((prevLogs) => [
            {
              id: Date.now(),
              tag: 'REDIS',
              command: 'TTL EXPIRED (0s) -> KEYS EVICTED',
              detail:
                '10-minute Redis TTL elapsed automatically. Abandoned seats returned to AVAILABLE without manual cleanup.',
            },
            ...prevLogs.slice(0, 6),
          ]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeLockToken, ttlRemaining]);

  const yourLockedSeats = useMemo(
    () => seats.filter((s) => s.status === 'LOCKED_YOU'),
    [seats]
  );

  const selectedSeatObjects = useMemo(
    () => seats.filter((s) => selectedIds.includes(s.id) && s.status === 'AVAILABLE'),
    [seats, selectedIds]
  );

  const totalPendingPrice = useMemo(() => {
    const activeList = yourLockedSeats.length > 0 ? yourLockedSeats : selectedSeatObjects;
    return activeList.reduce((acc, s) => acc + s.price, 0);
  }, [yourLockedSeats, selectedSeatObjects]);

  const appendLog = (entry: Omit<SimLogEntry, 'id'>) => {
    setLogs((prev) => [{ id: Date.now() + Math.random(), ...entry }, ...prev.slice(0, 6)]);
  };

  const handleToggleSeat = (seat: SeatCell) => {
    if (seat.status !== 'AVAILABLE') {
      appendLog({
        tag: 'CONFLICT',
        command: `SELECT ${seat.id} -> 409 CONFLICT`,
        detail: `Seat ${seat.id} is currently ${seat.status.replace('_', ' ')}. Only AVAILABLE seats can be selected.`,
      });
      return;
    }
    if (activeLockToken) {
      appendLog({
        tag: 'BOOKING',
        command: 'ACTIVE_LOCK_SESSION_EXISTS',
        detail:
          'Release or complete your current active seat lock before picking a new batch (anti-hoarding rule: 1 active lock per user).',
      });
      return;
    }
    setSelectedIds((prev) => {
      if (prev.includes(seat.id)) return prev.filter((x) => x !== seat.id);
      if (prev.length >= 6) return prev;
      return [...prev, seat.id];
    });
  };

  const handleAcquireLock = () => {
    if (selectedSeatObjects.length === 0) return;
    const token = `lck_${Math.floor(1000 + Math.random() * 9000)}`;
    const seatNames = selectedSeatObjects.map((s) => s.id);
    setSeats((prev) =>
      prev.map((s) => (seatNames.includes(s.id) ? { ...s, status: 'LOCKED_YOU' } : s))
    );
    setActiveLockToken(token);
    setExpiredLockToken(null);
    setTtlRemaining(600);
    setConfirmedTicket(null);
    appendLog({
      tag: 'REDIS',
      command: `EVALSHA atomic_multi_lock ${seatNames.length} ${seatNames
        .map((id) => `lock:show:101:seat:${id}`)
        .join(' ')} u_you:${token} 600`,
      detail: `Atomic Lua script verified all ${seatNames.length} seats free and locked [${seatNames.join(', ')}] with 600s TTL. Created PENDING booking.`,
    });
  };

  const handleSimulateRivalContention = () => {
    if (yourLockedSeats.length > 0) {
      const target = yourLockedSeats[0];
      appendLog({
        tag: 'CONFLICT',
        command: `RIVAL u_994 -> SET lock:show:101:seat:${target.id} NX EX 600 -> (nil)`,
        detail: `Rival user clicked ${target.id} simultaneously! Redis NX rejected immediately (409 Conflict) — zero double-lock!`,
      });
      return;
    }
    const freeSeat = seats.find((s) => s.status === 'AVAILABLE' && !selectedIds.includes(s.id));
    if (!freeSeat) return;
    setSeats((prev) =>
      prev.map((s) => (s.id === freeSeat.id ? { ...s, status: 'LOCKED_RIVAL' } : s))
    );
    appendLog({
      tag: 'REDIS',
      command: `RIVAL u_994 -> SET lock:show:101:seat:${freeSeat.id} u_994 NX EX 600 -> OK`,
      detail: `Another fan grabbed seat ${freeSeat.id}. Seat map diff broadcast via WebSocket in <50ms.`,
    });
  };

  const handleFastForwardExpiry = () => {
    if (!activeLockToken) return;
    const released = yourLockedSeats.map((s) => s.id);
    setExpiredLockToken(activeLockToken);
    setActiveLockToken(null);
    setTtlRemaining(0);
    setSeats((prev) =>
      prev.map((s) => (s.status === 'LOCKED_YOU' ? { ...s, status: 'AVAILABLE' } : s))
    );
    appendLog({
      tag: 'REDIS',
      command: `FAST_FORWARD 600s -> EXPIRE ${released.join(', ')}`,
      detail: `Simulated user closing app or timeout: Redis auto-evicted [${released.join(', ')}] back to AVAILABLE. Now try clicking "Late Payment Webhook" to see fencing protection!`,
    });
  };

  const handlePaymentSuccessWebhook = () => {
    if (activeLockToken && yourLockedSeats.length > 0) {
      const bookedIds = yourLockedSeats.map((s) => s.id);
      const total = yourLockedSeats.reduce((acc, s) => acc + s.price, 0);
      const bookingId = `BMS-${Math.floor(100000 + Math.random() * 900000)}`;
      setSeats((prev) =>
        prev.map((s) => (bookedIds.includes(s.id) ? { ...s, status: 'BOOKED' } : s))
      );
      setActiveLockToken(null);
      setTtlRemaining(0);
      setSelectedIds([]);
      setConfirmedTicket({
        bookingId,
        seats: bookedIds,
        total,
        qrCode: `QR:${bookingId}:SHOW101:${bookedIds.join('-')}:HMAC9A4F`,
      });
      appendLog({
        tag: 'KAFKA',
        command: `PRODUCE booking-events { event: "BOOKING_CONFIRMED", bookingId: "${bookingId}" }`,
        detail: `HMAC webhook verified -> SQL ACID checked lock_token=${activeLockToken} -> flipped [${bookedIds.join(', ')}] to BOOKED -> Kafka triggered Email/SMS/Push QR e-ticket!`,
      });
      return;
    }

    if (expiredLockToken) {
      setExpiredLockToken(null);
      appendLog({
        tag: 'REFUND',
        command: `SQL COMMIT ABORTED (lock_token=${expiredLockToken} EXPIRED) -> POST /payments/refund`,
        detail:
          'Late payment webhook arrived AFTER 10-minute TTL expiry! Fencing token verification prevented double-booking and issued an automatic idempotent refund via Razorpay/Stripe.',
      });
    }
  };

  const handlePaymentFailed = () => {
    if (!activeLockToken || yourLockedSeats.length === 0) return;
    const released = yourLockedSeats.map((s) => s.id);
    setSeats((prev) =>
      prev.map((s) => (s.status === 'LOCKED_YOU' ? { ...s, status: 'AVAILABLE' } : s))
    );
    const oldToken = activeLockToken;
    setActiveLockToken(null);
    setTtlRemaining(0);
    appendLog({
      tag: 'PAYMENT',
      command: `EVAL safe_owner_unlock [${released.join(', ')}] u_you:${oldToken}`,
      detail: `Payment failed -> Safe Lua script verified owner token before deleting Redis keys -> [${released.join(', ')}] immediately released to AVAILABLE and booking marked CANCELLED.`,
    });
  };

  const handleResetSimulator = () => {
    setSeats(buildInitialSeats());
    setSelectedIds(['C2', 'C3']);
    setActiveLockToken(null);
    setExpiredLockToken(null);
    setTtlRemaining(0);
    setConfirmedTicket(null);
    setLogs([
      {
        id: Date.now(),
        tag: 'REDIS',
        command: 'RESET show:101',
        detail: 'Restored cinema hall layout, cleared locks, and reset Redis/Kafka trace log.',
      },
    ]);
  };

  // Capacity Math Computation
  const capacity = useMemo(() => {
    const dailyBookings = dauM * 1_000_000 * bookingsPerUser;
    const avgWriteQps = dailyBookings / 86_400;
    const peakWriteQps = avgWriteQps * peakMult;
    const peakReadQps = peakWriteQps * rwRatio;
    const dailyBookingGb = (dailyBookings * BOOKMYSHOW_DEFAULT_CAPACITY.ticketSizeKb) / (1024 * 1024);
    const yearlyBookingTb = (dailyBookingGb * 365) / 1024;
    return {
      dailyBookings,
      avgWriteQps,
      peakWriteQps,
      peakReadQps,
      dailyBookingGb,
      yearlyBookingTb,
    };
  }, [dauM, bookingsPerUser, peakMult, rwRatio]);

  const filteredApis = useMemo(
    () =>
      apiGroupFilter === 'All'
        ? BOOKMYSHOW_APIS
        : BOOKMYSHOW_APIS.filter((a) => a.group === apiGroupFilter),
    [apiGroupFilter]
  );

  const toggleChecklist = (idx: number) => {
    setCheckedChecklist((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
    );
  };

  const checklistPct = Math.round((checkedChecklist.length / BOOKMYSHOW_CHECKLIST_12.length) * 100);

  const bmsTabMeta: Record<BmsTab, { label: string; hint: string }> = {
    'seat-simulator': {
      label: 'BookMyShow Atomic Redis Seat Locking & Fencing Tokens',
      hint: 'distributed lock redis ttl seat locking bookmyshow concurrency fencing token',
    },
    'scope-capacity': {
      label: 'BookMyShow Capacity Sizing & Flash-Sale Traffic Spikes',
      hint: 'capacity estimation qps load balancer traffic spike flash sale scalability',
    },
    'schema-apis': {
      label: 'BookMyShow Relational Schema, ACID Transactions & APIs',
      hint: 'database schema acid transaction idempotency rest api booking',
    },
    'kafka-caching': {
      label: 'BookMyShow Kafka Event Bus & Multi-Layer Redis Caching',
      hint: 'kafka message queue event driven redis cache ttl invalidation',
    },
    'scale-security': {
      label: 'BookMyShow High Availability, Rate Limiting & Payment Security',
      hint: 'rate limiter circuit breaker pci security high availability sharding',
    },
    'interview-checklist': {
      label: 'BookMyShow System Design Interview Playbook & Trade-offs',
      hint: 'system design tradeoffs distributed lock caching kafka bookmyshow',
    },
  };

  return (
    <div className="space-y-6">
      <InlineDesiMentalModelBanner
        domain="cloud-system-design"
        subjectLabel={bmsTabMeta[activeTab].label}
        contextHint={bmsTabMeta[activeTab].hint}
        variant="compact"
      />
      {/* Top Header & Section Switcher */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>BookMyShow System Design Handbook</span>
              <span aria-hidden="true">·</span>
              <span>16 Architecture Sections</span>
              <span aria-hidden="true">·</span>
              <span>20M DAU · 200K+ Peak QPS · 0% Double Booking</span>
            </div>
            <h2
              className={`${
                compactHeader ? 'text-xl' : 'text-2xl'
              } font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance`}
            >
              BookMyShow Real-World Architecture &amp; Interactive Seat-Locking Lab
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Test atomic Redis Lua seat locking, TTL expiry, rival user contention, and late
              payment fencing refunds live—then explore the complete 16-section ER schema, Kafka
              event bus, caching TTLs, PCI-DSS security, and interview playbook.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
              <div className="font-sans text-slate-500 dark:text-slate-400">Design checklist</div>
              <div className="text-lg font-semibold text-sky-700 dark:text-sky-400">
                {checkedChecklist.length} / {BOOKMYSHOW_CHECKLIST_12.length} ({checklistPct}%)
              </div>
            </div>
            <a
              href={BOOKMYSHOW_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 whitespace-nowrap shrink-0 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              Open Original PDF
            </a>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="BookMyShow System Design sections"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
        >
          {(
            [
              { id: 'seat-simulator', label: '1. Live Seat-Lock Simulator', icon: Ticket },
              { id: 'scope-capacity', label: '2. Scope, Capacity & HLD', icon: Calculator },
              { id: 'schema-apis', label: '3. ER Schema, Lua & APIs', icon: Database },
              { id: 'kafka-caching', label: '4. Kafka, Search & Caching', icon: Radio },
              { id: 'scale-security', label: '5. Scale, Security & Trade-Offs', icon: ShieldCheck },
              { id: 'interview-checklist', label: '6. Q&A & 12-Item Checklist', icon: ClipboardCheck },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {t.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* ====================================================================
          TAB 1: INTERACTIVE THEATRE SEAT INVENTORY & REDIS TTL LOCKING SIMULATOR
         ==================================================================== */}
      {activeTab === 'seat-simulator' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left / Primary Stage: Interactive Theatre Hall */}
          <div className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <div className="text-xs font-mono text-sky-700 dark:text-sky-400">
                  Show #101 · IMAX 3D · Screen 4 · 7:30 PM
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  Interactive Theatre Seat Map (`show_seats` + Redis Locks)
                </h3>
              </div>

              <button
                type="button"
                onClick={handleResetSimulator}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset Hall
              </button>
            </div>

            {/* Cinema Screen Bar */}
            <div className="space-y-1 text-center">
              <div className="h-2.5 w-3/4 mx-auto rounded-full bg-slate-200 dark:bg-slate-700" />
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                SCREEN THIS WAY
              </div>
            </div>

            {/* Seat Matrix (Rows A-E) */}
            <div className="space-y-2.5 overflow-x-auto pb-1">
              {ROWS.map((row) => {
                const rowSeats = seats.filter((s) => s.row === row);
                const tier = rowSeats[0].tier;
                const price = rowSeats[0].price;
                return (
                  <div key={row} className="flex items-center gap-3 min-w-[440px]">
                    <div className="w-24 shrink-0 text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                      <span className="font-bold text-slate-900 dark:text-slate-100">Row {row}</span>{' '}
                      · ₹{price}
                      <div className="text-[10px] font-sans text-slate-400">{tier}</div>
                    </div>

                    <div className="grid grid-cols-8 gap-2 flex-1">
                      {rowSeats.map((seat) => {
                        const isPicked =
                          selectedIds.includes(seat.id) && seat.status === 'AVAILABLE';
                        let btnStyle =
                          'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-sky-500';
                        let stateLabel = 'Available';

                        if (seat.status === 'BOOKED') {
                          btnStyle =
                            'border-slate-300 dark:border-slate-800 bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed';
                          stateLabel = 'Booked';
                        } else if (seat.status === 'LOCKED_RIVAL') {
                          btnStyle =
                            'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300';
                          stateLabel = 'Locked by another user';
                        } else if (seat.status === 'LOCKED_YOU') {
                          btnStyle =
                            'border-amber-500 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 font-bold';
                          stateLabel = 'Locked by you';
                        } else if (isPicked) {
                          btnStyle =
                            'border-sky-600 bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950 font-bold';
                          stateLabel = 'Selected';
                        }

                        return (
                          <button
                            key={seat.id}
                            type="button"
                            onClick={() => handleToggleSeat(seat)}
                            aria-label={`Seat ${seat.id}, ${seat.tier} ₹${seat.price}, ${stateLabel}`}
                            className={`h-10 rounded-lg border text-xs font-mono tabular-nums transition-colors flex flex-col items-center justify-center leading-none ${btnStyle}`}
                          >
                            <span>{seat.id}</span>
                            <span className="text-[9px] mt-0.5 font-sans">
                              {seat.status === 'BOOKED'
                                ? 'Sold'
                                : seat.status === 'LOCKED_YOU'
                                  ? 'Held'
                                  : seat.status === 'LOCKED_RIVAL'
                                    ? 'Busy'
                                    : isPicked
                                      ? 'Pick'
                                      : 'Free'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Dual-Coded Legend (Text + Border/Fill — Never Color Alone) */}
            <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              <span>Free = Available</span>
              <span aria-hidden="true">·</span>
              <span className="text-sky-700 dark:text-sky-400 font-medium">Pick = Selected</span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-800 dark:text-amber-300 font-medium">
                Held = Redis Lock (You)
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-rose-700 dark:text-rose-400 font-medium">
                Busy = Rival Lock
              </span>
              <span aria-hidden="true">·</span>
              <span>Sold = Committed DB Booking</span>
            </div>
          </div>

          {/* Right Control & Redis/Kafka Telemetry Deck */}
          <div className="xl:col-span-5 space-y-4">
            {/* Live Session & Action Deck */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="grid grid-cols-3 gap-2.5 font-mono tabular-nums text-xs">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3">
                  <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                    Lock State
                  </div>
                  <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                    {activeLockToken
                      ? 'LOCKED'
                      : expiredLockToken
                        ? 'EXPIRED'
                        : confirmedTicket
                          ? 'BOOKED'
                          : 'SELECTING'}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3">
                  <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" aria-hidden="true" /> Redis TTL
                  </div>
                  <div
                    className={`font-bold mt-0.5 ${
                      activeLockToken
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {activeLockToken ? formatTtl(ttlRemaining) : '--:--'}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3">
                  <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                    Amount
                  </div>
                  <div className="font-bold text-sky-700 dark:text-sky-400 mt-0.5">
                    ₹{totalPendingPrice.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Step-by-step Workflow Controls */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleAcquireLock}
                  disabled={Boolean(activeLockToken) || selectedSeatObjects.length === 0}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 disabled:opacity-40 transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  1. Acquire Atomic Redis Lock ({selectedSeatObjects.length} seat
                  {selectedSeatObjects.length === 1 ? '' : 's'} · 600s TTL)
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleSimulateRivalContention}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 transition-colors"
                  >
                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    Simulate Rival User Race
                  </button>
                  <button
                    type="button"
                    onClick={handleFastForwardExpiry}
                    disabled={!activeLockToken}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/35 text-xs font-semibold text-amber-900 dark:text-amber-200 disabled:opacity-40 transition-colors"
                  >
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    Fast-Forward TTL Expiry
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handlePaymentSuccessWebhook}
                    disabled={!activeLockToken && !expiredLockToken}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-40 transition-colors"
                  >
                    <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                    {expiredLockToken
                      ? '2. Late Webhook (Test Refund)'
                      : '2. Confirm Payment Webhook'}
                  </button>
                  <button
                    type="button"
                    onClick={handlePaymentFailed}
                    disabled={!activeLockToken}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/35 text-xs font-semibold text-rose-800 dark:text-rose-200 disabled:opacity-40 transition-colors"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    Simulate Payment Failed
                  </button>
                </div>
              </div>

              {/* Confirmed QR E-Ticket Preview */}
              {confirmedTicket && (
                <div className="rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/25 p-4 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      E-Ticket Issued via Kafka Notification
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                      {confirmedTicket.bookingId}
                    </span>
                  </div>
                  <div className="font-mono text-slate-700 dark:text-slate-300">
                    Seats: {confirmedTicket.seats.join(', ')} · Paid: ₹
                    {confirmedTicket.total.toLocaleString()}
                  </div>
                  <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 break-all">
                    {confirmedTicket.qrCode}
                  </div>
                </div>
              )}
            </div>

            {/* Live Redis / SQL / Kafka Trace Log */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-900 dark:text-slate-100">
                Live Redis Lock, SQL Commit &amp; Kafka Trace
              </div>
              <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[320px] overflow-y-auto">
                {logs.map((entry) => (
                  <div key={entry.id} className="p-3 text-xs space-y-1">
                    <div className="font-mono text-[11px] text-sky-700 dark:text-sky-400 break-all">
                      <span className="font-bold mr-1.5">[{entry.tag}]</span>
                      {entry.command}
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {entry.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 2: SCOPE, CAPACITY ESTIMATOR & HIGH-LEVEL ARCHITECTURE
         ==================================================================== */}
      {activeTab === 'scope-capacity' && (
        <div className="space-y-5">
          {/* Roles + FR/NFR */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {BOOKMYSHOW_ROLES.map((r) => (
              <div
                key={r.role}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5"
              >
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {r.role}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {r.capabilities}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Functional Requirements
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                {BOOKMYSHOW_FUNCTIONAL_REQUIREMENTS.map((fr) => (
                  <li key={fr}>{fr}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Non-Functional Requirements
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                {BOOKMYSHOW_NON_FUNCTIONAL_REQUIREMENTS.map((nfr) => (
                  <li key={nfr}>{nfr}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interactive Capacity & Storage Estimator */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
                  Interactive BookMyShow Capacity &amp; Storage Estimator
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Preloaded with handbook targets: 20M DAU, 30M bookings/day, 200K+ peak read QPS,
                  ~22 TB/year.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDauM(BOOKMYSHOW_DEFAULT_CAPACITY.dauMillions);
                  setBookingsPerUser(BOOKMYSHOW_DEFAULT_CAPACITY.bookingsPerUserPerDay);
                  setPeakMult(BOOKMYSHOW_DEFAULT_CAPACITY.peakMultiplier);
                  setRwRatio(BOOKMYSHOW_DEFAULT_CAPACITY.readToWriteRatio);
                }}
                className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline"
              >
                Reset to Handbook Baseline
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <label className="space-y-1.5 block">
                <span className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                  <span>Daily Active Users</span>
                  <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                    {dauM}M
                  </span>
                </span>
                <input
                  type="range"
                  min={2}
                  max={60}
                  step={2}
                  value={dauM}
                  onChange={(e) => setDauM(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </label>
              <label className="space-y-1.5 block">
                <span className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                  <span>Bookings / User / Day</span>
                  <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                    {bookingsPerUser}
                  </span>
                </span>
                <input
                  type="range"
                  min={0.2}
                  max={3}
                  step={0.1}
                  value={bookingsPerUser}
                  onChange={(e) => setBookingsPerUser(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </label>
              <label className="space-y-1.5 block">
                <span className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                  <span>Blockbuster Peak Factor</span>
                  <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                    {peakMult}x
                  </span>
                </span>
                <input
                  type="range"
                  min={3}
                  max={25}
                  step={1}
                  value={peakMult}
                  onChange={(e) => setPeakMult(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </label>
              <label className="space-y-1.5 block">
                <span className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                  <span>Read : Write Ratio</span>
                  <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                    {rwRatio}:1
                  </span>
                </span>
                <input
                  type="range"
                  min={10}
                  max={120}
                  step={5}
                  value={rwRatio}
                  onChange={(e) => setRwRatio(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono tabular-nums">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                  Bookings / Day
                </div>
                <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1">
                  {(capacity.dailyBookings / 1_000_000).toFixed(1)}M
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                  Avg / Peak Booking Write QPS
                </div>
                <div className="text-base font-bold text-sky-700 dark:text-sky-400 mt-1">
                  {Math.round(capacity.avgWriteQps).toLocaleString()} /{' '}
                  {Math.round(capacity.peakWriteQps).toLocaleString()}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                  Peak Seat-Map &amp; Browse Read QPS
                </div>
                <div className="text-base font-bold text-amber-700 dark:text-amber-400 mt-1">
                  {Math.round(capacity.peakReadQps).toLocaleString()} req/s
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                  Booking Storage (Daily / Yearly)
                </div>
                <div className="text-base font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                  {capacity.dailyBookingGb.toFixed(0)} GB/d · {capacity.yearlyBookingTb.toFixed(1)}{' '}
                  TB/yr
                </div>
              </div>
            </div>

            {/* Storage Breakdown Table + 7-Step User Journey */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Storage Footprint Breakdown
                </div>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                  {BOOKMYSHOW_STORAGE_BREAKDOWN.map((row) => (
                    <div key={row.dataset} className="px-4 py-2.5 flex items-start justify-between gap-3">
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {row.dataset}
                        </div>
                        <div className="text-slate-500 dark:text-slate-400">{row.note}</div>
                      </div>
                      <span className="font-mono font-semibold tabular-nums text-sky-700 dark:text-sky-400 shrink-0">
                        {row.estimate}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  7-Step End-to-End Customer Booking Journey
                </h4>
                <ol className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {BOOKMYSHOW_USER_JOURNEY.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          {/* High-Level Architecture Mermaid Diagram */}
          <FlightMermaidViewer
            title="BookMyShow — High-Level Microservices & Storage Architecture"
            subtitle="Separates CDN + Elasticsearch read discovery from Redis Lua locking, ACID booking commits, payment webhooks, and Kafka notifications."
            mermaidCode={BOOKMYSHOW_HLD_MERMAID}
          />
        </div>
      )}

      {/* ====================================================================
          TAB 3: ER SCHEMA, REDIS LUA LOCKING & BOOKING/PAYMENT APIS
         ==================================================================== */}
      {activeTab === 'schema-apis' && (
        <div className="space-y-5">
          {/* 10 Normalized Tables */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div>
              <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
                Relational Database Schema (Normalized ER Design &amp; Indexing)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Partition `shows` and `bookings` by date; shard hot inventory (`show_seats`,
                `bookings`) by `show_id` for single-shard ACID commits.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {BOOKMYSHOW_TABLES.map((tbl) => (
                <div
                  key={tbl.name}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                      {tbl.name}
                    </span>
                    <span className="font-mono text-[11px] text-sky-700 dark:text-sky-400">
                      PK: {tbl.pk}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{tbl.purpose}</p>
                  <div className="font-mono text-[11px] text-slate-800 dark:text-slate-200 leading-relaxed">
                    {tbl.columns.join(', ')}
                  </div>
                  <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 pt-1.5 border-t border-slate-200 dark:border-slate-800">
                    Indexes: {tbl.indexes}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Redis Lua Atomic Multi-Seat Locking + Lock Payload */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  Atomic Multi-Seat Redis Lua Lock &amp; Owner-Checked Release
                </span>
                <CopyButton text={BOOKMYSHOW_REDIS_LUA_SNIPPET} label="Copy Lua" />
              </div>
              <pre className="p-4 text-xs font-mono leading-relaxed text-slate-800 dark:text-slate-200 bg-slate-50/40 dark:bg-slate-950 overflow-x-auto">
                <code>{BOOKMYSHOW_REDIS_LUA_SNIPPET}</code>
              </pre>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  `POST /api/v1/seats/lock` Response Contract
                </h4>
                <pre className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-[11px] font-mono text-slate-800 dark:text-slate-200 overflow-x-auto">
                  <code>{BOOKMYSHOW_LOCK_JSON_EXAMPLE}</code>
                </pre>
              </div>
              <div className="space-y-2 text-xs">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  State Machines
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 font-mono text-[11px] text-slate-700 dark:text-slate-300 space-y-1.5">
                  <div>Seat: AVAILABLE -&gt; LOCKED (TTL 10m) -&gt; BOOKED</div>
                  <div>Booking: CREATED -&gt; PENDING -&gt; CONFIRMED | CANCELLED</div>
                  <div>Payment: INITIATED -&gt; PENDING -&gt; SUCCESS | FAILED -&gt; REFUNDED</div>
                </div>
              </div>
            </div>
          </div>

          {/* Filterable REST API Catalog */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
                Core Booking, Payment, Search &amp; Notification APIs
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(['All', 'Booking & Inventory', 'Payment', 'Notification', 'Search & Discovery'] as const).map(
                  (grp) => (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => setApiGroupFilter(grp)}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                        apiGroupFilter === grp
                          ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-200'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {grp}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
              {filteredApis.map((api) => (
                <div
                  key={`${api.method}-${api.path}`}
                  className="p-3 grid grid-cols-1 lg:grid-cols-12 gap-2 text-xs bg-slate-50/40 dark:bg-slate-950/30"
                >
                  <div className="lg:col-span-5 font-mono font-semibold text-slate-900 dark:text-slate-100 break-all">
                    <span className="text-sky-700 dark:text-sky-400 mr-2">{api.method}</span>
                    {api.path}
                  </div>
                  <div className="lg:col-span-4 text-slate-700 dark:text-slate-300">
                    {api.purpose}
                  </div>
                  <div className="lg:col-span-3 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                    {api.note}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ====================================================================
          TAB 4: KAFKA NOTIFICATIONS, ELASTICSEARCH CATALOG & CACHING TTLS
         ==================================================================== */}
      {activeTab === 'kafka-caching' && (
        <div className="space-y-5">
          {/* Kafka Event Topics */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Apache Kafka Topics &amp; Multi-Channel Notification Pipeline
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Decouples Email (SES/SendGrid), SMS (Twilio/MSG91), and Push (FCM/APNs) with
                exponential backoff, DLQ isolation, and `notification_id` deduplication.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-4 font-semibold">Kafka Topic</th>
                    <th className="py-2.5 px-4 font-semibold">Event Types</th>
                    <th className="py-2.5 px-4 font-semibold">Downstream Consumers</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {BOOKMYSHOW_KAFKA_TOPICS.map((row) => (
                    <tr key={row.topic}>
                      <td className="py-2.5 px-4 font-mono font-semibold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                        {row.topic}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-[11px]">{row.events}</td>
                      <td className="py-2.5 px-4">{row.consumers}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Search & CDN + Stampede Mitigation */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Elasticsearch / OpenSearch Discovery &amp; CDN
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-5 leading-relaxed">
                <li>
                  Inverted index with fuzzy typo tolerance, synonyms, and faceted filtering by city,
                  date, language, genre, format (2D/3D/IMAX), and price.
                </li>
                <li>
                  Hybrid recommendations combine Content-Based (genre/cast/language) and
                  Collaborative Filtering (similar moviegoers) with popularity fallback.
                </li>
                <li>
                  Posters, trailers, and static auditorium SVGs live in S3/GCS behind CloudFront /
                  Cloudflare CDN; DB fallback activates if Search degrades.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Cache Stampede Mitigation &amp; Redis Targets
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-5 leading-relaxed">
                <li>
                  <strong>Distributed Rebuild Lock (`SET NX`):</strong> Only one app worker hits
                  PostgreSQL on a hot-key cache miss while others coalesce or read stale briefly.
                </li>
                <li>
                  <strong>Jittered TTL (±20%):</strong> Randomizes key expiration offsets so movie
                  release schedules never expire in a synchronized wave.
                </li>
                <li>
                  <strong>SLO Targets:</strong> Redis hit ratio &gt; 90% and Redis p95 latency
                  &lt; 10 ms under peak read load.
                </li>
              </ul>
            </div>
          </div>

          {/* 7-Row Redis Key & TTL Table */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Redis Caching Key Naming &amp; TTL Matrix
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-4 font-semibold">Entity</th>
                    <th className="py-2.5 px-4 font-semibold">Redis Key Pattern</th>
                    <th className="py-2.5 px-4 font-semibold">TTL Window</th>
                    <th className="py-2.5 px-4 font-semibold">Invalidation Strategy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {BOOKMYSHOW_CACHE_TTL_TABLE.map((row) => (
                    <tr key={row.entity}>
                      <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {row.entity}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-[11px] text-sky-700 dark:text-sky-400">
                        {row.redisKey}
                      </td>
                      <td className="py-2.5 px-4 font-mono tabular-nums whitespace-nowrap">
                        {row.ttl}
                      </td>
                      <td className="py-2.5 px-4">{row.invalidation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* ====================================================================
          TAB 5: SCALABILITY, SECURITY, DEVOPS, TRADE-OFFS & KPIS
         ==================================================================== */}
      {activeTab === 'scale-security' && (
        <div className="space-y-5">
          {/* KPIs Strip */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {BOOKMYSHOW_KPIS.map((kpi) => (
              <div
                key={kpi.metric}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-1"
              >
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{kpi.metric}</div>
                <div className="font-mono tabular-nums text-sm font-bold text-sky-700 dark:text-sky-400">
                  {kpi.target}
                </div>
                <div className="text-[10px] text-slate-400">{kpi.category}</div>
              </div>
            ))}
          </div>

          {/* Failure Handling Matrix */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-900 dark:text-slate-100">
              Production Failure Handling &amp; Consistency Guarantees
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              {BOOKMYSHOW_FAILURE_MATRIX.map((f) => (
                <div key={f.scenario} className="p-4 grid grid-cols-1 md:grid-cols-12 gap-2">
                  <div className="md:col-span-4 font-semibold text-slate-900 dark:text-slate-100">
                    {f.scenario}
                  </div>
                  <div className="md:col-span-8 text-slate-700 dark:text-slate-300 leading-relaxed">
                    {f.handling}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Security & Threat Mitigation Table */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-900 dark:text-slate-100">
              Security, RBAC (`USER` / `ADMIN` / `THEATRE_ADMIN` / `SUPPORT`) &amp; PCI-DSS Threat
              Matrix
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-4 font-semibold">Threat</th>
                    <th className="py-2.5 px-4 font-semibold">Attack Vector</th>
                    <th className="py-2.5 px-4 font-semibold">Production Mitigation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {BOOKMYSHOW_SECURITY_THREATS.map((row) => (
                    <tr key={row.threat}>
                      <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {row.threat}
                      </td>
                      <td className="py-2.5 px-4">{row.attackVector}</td>
                      <td className="py-2.5 px-4">{row.mitigation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Trade-offs Table */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-900 dark:text-slate-100">
              Key Architectural Trade-Offs
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-4 font-semibold">Decision Axis</th>
                    <th className="py-2.5 px-4 font-semibold">Option A</th>
                    <th className="py-2.5 px-4 font-semibold">Option B</th>
                    <th className="py-2.5 px-4 font-semibold">Chosen Architecture &amp; Why</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {BOOKMYSHOW_TRADEOFFS.map((tr) => (
                    <tr key={tr.axis}>
                      <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {tr.axis}
                      </td>
                      <td className="py-2.5 px-4">{tr.optionA}</td>
                      <td className="py-2.5 px-4">{tr.optionB}</td>
                      <td className="py-2.5 px-4">{tr.chosenRationale}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Testing, CI/CD, DevOps + Future Enhancements */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Testing, CI/CD &amp; Kubernetes DevOps Stack
              </h3>
              <div className="space-y-2.5 text-xs">
                {BOOKMYSHOW_DEVOPS_STACK.map((d) => (
                  <div key={d.area}>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {d.area}:{' '}
                    </span>
                    <span className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {d.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Future Platform Enhancements
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                {BOOKMYSHOW_ENHANCEMENTS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 6: INTERVIEW Q&A & 12-ITEM SYSTEM DESIGN CHECKLIST
         ==================================================================== */}
      {activeTab === 'interview-checklist' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* 10 Deep Interview Questions */}
          <section className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div>
              <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
                BookMyShow System Design Interview Q&amp;A
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Click any follow-up question to practice defending your architecture aloud before
                checking the model answer.
              </p>
            </div>
            <div className="space-y-2">
              {BOOKMYSHOW_INTERVIEW_QA.map((qa, idx) => {
                const open = Boolean(openQa[idx]);
                return (
                  <div
                    key={idx}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenQa((prev) => ({ ...prev, [idx]: !prev[idx] }))}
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

          {/* 12-Item Persisted Checklist */}
          <section className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 xl:sticky xl:top-20">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
                12-Item Final Design Checklist
              </h3>
              <span className="text-xs font-mono tabular-nums font-semibold text-sky-700 dark:text-sky-400">
                {checkedChecklist.length} / {BOOKMYSHOW_CHECKLIST_12.length}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Verify every architectural pillar before concluding a BookMyShow / Ticketmaster
              whiteboard interview.
            </p>
            <div className="space-y-2.5 pt-1">
              {BOOKMYSHOW_CHECKLIST_12.map((item, idx) => {
                const checked = checkedChecklist.includes(idx);
                return (
                  <label
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleChecklist(idx)}
                      className="mt-1 accent-emerald-600"
                    />
                    <span className={checked ? 'line-through text-slate-400' : ''}>{item}</span>
                  </label>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
