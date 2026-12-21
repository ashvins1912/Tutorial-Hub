import type {
  CodeTestCase,
  DsaGameChallenge,
  EmpiricalPoint,
  SubmissionResult,
  TestCaseResult,
} from '../types';
import { buildComplexityVerdict } from './complexityJudge';

const WORKER_TIMEOUT_MS = 1800;

export function deepEqualValues(a: unknown, b: unknown, unorderedArray = false): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    const used = new Set<number>();
    for (let i = 0; i < a.length; i++) {
      if (!Object.hasOwn(a, i) || !Object.hasOwn(b, i)) return false;
      if (unorderedArray) {
        const j = b.findIndex((v, k) => !used.has(k) && deepEqualValues(a[i], v));
        if (j < 0) return false;
        used.add(j);
      } else if (!deepEqualValues(a[i], b[i])) return false;
    }
    return true;
  }
  if (typeof a === 'object' && typeof b === 'object') {
    if (Object.getPrototypeOf(a) !== Object.prototype || Object.getPrototypeOf(b) !== Object.prototype)
      return false;
    const ka = Object.keys(a as Record<string, unknown>).sort();
    const kb = Object.keys(b as Record<string, unknown>).sort();
    if (ka.length !== kb.length) return false;
    return ka.every(
      (k, idx) =>
        k === kb[idx] &&
        deepEqualValues((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], false),
    );
  }
  return false;
}

function cloneArg<T>(value: T): T {
  try {
    return JSON.parse(JSON.stringify(value)) as T;
  } catch {
    return value;
  }
}

function buildWorkerScript(): string {
  return `
    "use strict";
    const __send = self.postMessage.bind(self);
    const __now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
    const __deepEqual = ${deepEqualValues.toString()};

    // Shadow network and storage globals inside the isolated worker context.
    const fetch = undefined;
    const XMLHttpRequest = undefined;
    const WebSocket = undefined;
    const EventSource = undefined;
    const importScripts = undefined;
    const indexedDB = undefined;
    const caches = undefined;

    function __clone(v) {
      try { return JSON.parse(JSON.stringify(v)); } catch (_) { return v; }
    }

    function __safePreview(v) {
      if (v === undefined) return "undefined";
      try {
        const s = JSON.stringify(v);
        return s.length > 160 ? s.slice(0, 157) + "..." : s;
      } catch (_) {
        return String(v);
      }
    }

    self.onmessage = function (ev) {
      const payload = ev.data;
      const { code, functionName, testCases, benchmark } = payload;

      let userFn;
      try {
        const factory = new Function(
          "fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "caches", "self", "postMessage",
          code + "\\n; return (typeof " + functionName + " === 'function') ? " + functionName + " : null;"
        );
        userFn = factory(
          undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined
        );
      } catch (err) {
        __send({
          compileError: err && err.message ? err.message : String(err),
          testResults: [],
          empiricalPoints: [],
          totalRuntimeMs: 0,
        });
        return;
      }

      if (typeof userFn !== "function") {
        __send({
          compileError: "Expected function named '" + functionName + "' to be defined.",
          testResults: [],
          empiricalPoints: [],
          totalRuntimeMs: 0,
        });
        return;
      }

      const testResults = [];
      let totalRuntimeMs = 0;

      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        const clonedArgs = __clone(tc.args);
        const start = __now();
        try {
          const actual = userFn.apply(null, clonedArgs);
          const durationMs = Math.max(0, __now() - start);
          totalRuntimeMs += durationMs;
          const passed = __deepEqual(actual, tc.expected, Boolean(tc.unorderedArray));
          testResults.push({
            id: tc.id,
            label: tc.label,
            hidden: Boolean(tc.hidden),
            passed,
            actual: actual === undefined ? "__UNDEFINED__" : __safePreview(actual),
            expected: __safePreview(tc.expected),
            durationMs,
          });
        } catch (err) {
          const durationMs = Math.max(0, __now() - start);
          totalRuntimeMs += durationMs;
          testResults.push({
            id: tc.id,
            label: tc.label,
            hidden: Boolean(tc.hidden),
            passed: false,
            error: err && err.message ? err.message : String(err),
            expected: __safePreview(tc.expected),
            durationMs,
          });
        }
      }

      const allPassed = testResults.length > 0 && testResults.every((r) => r.passed);
      const empiricalPoints = [];

      if (allPassed && benchmark && Array.isArray(benchmark.sizes)) {
        try {
          const genFn = new Function("N", benchmark.generatorCode);
          for (let s = 0; s < benchmark.sizes.length; s++) {
            const size = benchmark.sizes[s];
            const repeats = (benchmark.repeatsBySize && benchmark.repeatsBySize[s]) || 5;
            const args = genFn(size);
            // Warmup once
            userFn.apply(null, __clone(args));
            const t0 = __now();
            for (let r = 0; r < repeats; r++) {
              userFn.apply(null, __clone(args));
            }
            const elapsed = Math.max(0, __now() - t0);
            empiricalPoints.push({
              size,
              avgMs: elapsed / repeats,
              repeats,
            });
          }
        } catch (_) {
          // Benchmark failures stay non-fatal; static analysis still grades cleanly.
        }
      }

      __send({
        compileError: undefined,
        testResults,
        empiricalPoints,
        totalRuntimeMs,
      });
    };
  `;
}

export async function runCodeInSandbox(params: {
  challenge: DsaGameChallenge;
  code: string;
  sampleOnly?: boolean;
}): Promise<SubmissionResult> {
  const { challenge, code, sampleOnly = false } = params;
  const selectedTests: CodeTestCase[] = sampleOnly
    ? challenge.testCases.filter((tc) => !tc.hidden)
    : challenge.testCases;

  const fallbackEmptyVerdict = buildComplexityVerdict({
    code,
    functionName: challenge.functionName,
    targetTime: challenge.targetTime,
    targetSpace: challenge.targetSpace,
    empiricalPoints: [],
  });

  if(challenge.topic)fallbackEmptyVerdict.unmeasured=true;
  if (!code.trim()) {
    return {
      ok: false,
      compileError: `Please write your ${challenge.functionName}() function before running.`,
      passedCount: 0,
      totalCount: selectedTests.length,
      testResults: [],
      complexity: fallbackEmptyVerdict,
      totalRuntimeMs: 0,
      submittedAt: new Date().toISOString(),
    };
  }

  return new Promise<SubmissionResult>((resolve) => {
    let settled = false;
    let worker: Worker | null = null;
    let blobUrl: string | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      if (worker) {
        try {
          worker.terminate();
        } catch {
          // Ignore termination errors
        }
        worker = null;
      }
      if (blobUrl) {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {
          // Ignore revoke errors
        }
        blobUrl = null;
      }
    };

    try {
      const blob = new Blob([buildWorkerScript()], { type: 'application/javascript' });
      blobUrl = URL.createObjectURL(blob);
      worker = new Worker(blobUrl);
    } catch (err) {
      cleanup();
      resolve({
        ok: false,
        runtimeError:
          err instanceof Error
            ? `Sandbox worker unavailable: ${err.message}`
            : 'Sandbox worker unavailable in this browser.',
        passedCount: 0,
        totalCount: selectedTests.length,
        testResults: [],
        complexity: fallbackEmptyVerdict,
        totalRuntimeMs: 0,
        submittedAt: new Date().toISOString(),
      });
      return;
    }

    timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        ok: false,
        timedOut: true,
        runtimeError: `Execution timed out after ${WORKER_TIMEOUT_MS}ms. Check for infinite loops or exponential recursion (e.g., unmemoized O(2^N)).`,
        passedCount: 0,
        totalCount: selectedTests.length,
        testResults: [],
        complexity: fallbackEmptyVerdict,
        totalRuntimeMs: WORKER_TIMEOUT_MS,
        submittedAt: new Date().toISOString(),
      });
    }, WORKER_TIMEOUT_MS);

    worker.onmessage = (ev: MessageEvent) => {
      if (settled) return;
      settled = true;
      cleanup();
      const data = ev.data as {
        compileError?: string;
        testResults: TestCaseResult[];
        empiricalPoints: EmpiricalPoint[];
        totalRuntimeMs: number;
      };
      const results = Array.isArray(data.testResults) ? data.testResults : [];
      const passedCount = results.filter((r) => r.passed).length;
      const complexity = buildComplexityVerdict({
        code,
        functionName: challenge.functionName,
        targetTime: challenge.targetTime,
        targetSpace: challenge.targetSpace,
        empiricalPoints: Array.isArray(data.empiricalPoints) ? data.empiricalPoints : [],
      });

      resolve({
        ok: !data.compileError && selectedTests.length > 0 && results.length===selectedTests.length && results.every((r,i)=>r.id===selectedTests[i].id&&r.passed===true),
        compileError: data.compileError,
        passedCount,
        totalCount: selectedTests.length,
        testResults: results,
        complexity: challenge.topic?{...complexity,unmeasured:true,timeOptimal:false,spaceOptimal:false}:complexity,
        totalRuntimeMs: Math.round((data.totalRuntimeMs ?? 0) * 100) / 100,
        submittedAt: new Date().toISOString(),
      });
    };

    worker.onerror = (ev) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        ok: false,
        runtimeError: ev.message || 'Unexpected runtime error inside sandbox.',
        passedCount: 0,
        totalCount: selectedTests.length,
        testResults: [],
        complexity: fallbackEmptyVerdict,
        totalRuntimeMs: 0,
        submittedAt: new Date().toISOString(),
      });
    };

    worker.postMessage({
      code,
      functionName: challenge.functionName,
      testCases: selectedTests,
      benchmark: sampleOnly ? null : challenge.benchmark,
    });
  });
}

/**
 * Pure synchronous test harness used exclusively by unit tests (node:test) to verify
 * that built-in reference solutions pass every challenge's deterministic test suite.
 */
export function evaluateTrustedSolutionForTests(
  challenge: DsaGameChallenge,
  code: string,
): { passedCount: number; totalCount: number; failures: string[] } {
  const factory = new Function(`${code}\nreturn ${challenge.functionName};`) as () => (
    ...args: unknown[]
  ) => unknown;
  const fn = factory();
  const failures: string[] = [];
  let passedCount = 0;

  for (const tc of challenge.testCases) {
    const actual = fn(...cloneArg(tc.args));
    if (deepEqualValues(actual, tc.expected, Boolean(tc.unorderedArray))) {
      passedCount++;
    } else {
      failures.push(
        `${tc.id} (${tc.label}): expected ${JSON.stringify(tc.expected)}, got ${JSON.stringify(actual)}`,
      );
    }
  }

  return { passedCount, totalCount: challenge.testCases.length, failures };
}
