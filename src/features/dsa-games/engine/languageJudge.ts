import type { DsaGameChallenge, SubmissionResult } from '../types';
import { deepEqualValues, runCodeInSandbox } from './codeSandboxRunner';
import { buildComplexityVerdict } from './complexityJudge';

export const labels = { javascript: 'JavaScript', python: 'Python', java: 'Java' };
export type Language = keyof typeof labels;
type Mission = DsaGameChallenge;
const signatures: Record<string, [string, ...string[]]> = {
  twoSum: ['int[]', 'int[] nums', 'int target'],
  isAnagram: ['boolean', 'String s', 'String t'],
  isValid: ['boolean', 'String s'],
  binarySearch: ['int', 'int[] nums', 'int target'],
  maxArea: ['int', 'int[] height'],
  lengthOfLongestSubstring: ['int', 'String s'],
  maxSubArray: ['int', 'int[] nums'],
  merge: ['int[][]', 'int[][] intervals'],
  climbStairs: ['int', 'int n'],
  numIslands: ['int', 'String[][] grid'],
  solve: ['int', 'int[] a'],
};
export function starter(c: Mission, lang: Language) {
  if (lang === 'javascript') return c.starterCode;
  const [ret, ...args] = signatures[c.functionName];
  if (lang === 'python')
    return (
      'def ' +
      c.functionName +
      '(' +
      args.map((v) => v.split(' ')[1]).join(', ') +
      '):\n    # Return your answer\n    raise NotImplementedError()\n'
    );
  return (
    'public static ' +
    ret +
    ' ' +
    c.functionName +
    '(' +
    args.join(', ') +
    ') {\n    // java.util.* is available\n    throw new UnsupportedOperationException();\n}\n'
  );
}
export function javaProgram(c: Mission, code: string, tests: Mission['testCases']) {
  const types = signatures[c.functionName].slice(1).map((v) => v.split(' ')[0]);
  const calls = tests.map((t) => {
    const literals = t.args.map((v, i) =>
      Array.isArray(v)
        ? 'new ' + types[i] + JSON.stringify(v).replaceAll('[', '{').replaceAll(']', '}')
        : JSON.stringify(v),
    );
    const call = c.functionName + '(' + literals.join(',') + ')';
    return (
      'System.out.println("__result__" + ' +
      (signatures[c.functionName][0].endsWith('[][]')
        ? 'Arrays.deepToString(' + call + ')'
        : signatures[c.functionName][0].endsWith('[]')
          ? 'Arrays.toString(' + call + ')'
          : call) +
      ');'
    );
  });
  return (
    'import java.util.*;\npublic class Main {\n' +
    code +
    '\npublic static void main(String[] args) {\n' +
    calls.join('\n') +
    '\n}\n}'
  );
}
type Runtime = {
  destroy: () => void;
  run: (code: string) => Promise<{ ok: boolean; error: string; stderr: string; stdout: string }>;
};
type Engine = { createRuntime: (options: { baseUrl: string }) => Promise<Runtime> };
let javaEngine: Promise<Engine> | undefined;
function loadJava() {
  if (!javaEngine)
    javaEngine = new Promise<Engine>((resolve, reject) => {
      const tag = document.createElement('script');
      tag.src = '/judge/java/java-wasm.iife.js';
      tag.onload = () => resolve((window as unknown as { JavaWasm: Engine }).JavaWasm);
      tag.onerror = () => {
        javaEngine = undefined;
        reject(new Error('Java runtime failed to load.'));
      };
      document.head.appendChild(tag);
    });
  return javaEngine;
}
const pythonWorker = String.raw`
onmessage=async ({data})=>{
 try{
 importScripts(data.base+'pyodide.js');
 const py=await loadPyodide({indexURL:data.base,jsglobals:Object.create(null)});
 py.globals.set('_source',data.code);
 py.globals.set('_name',data.name);
 py.globals.set('_cases',JSON.stringify(data.cases));
 const out=py.runPython([
 'import json',
 'ns={}',
 'exec(_source,ns)',
 'json.dumps([ns[_name](*args) for args in json.loads(_cases)],allow_nan=False)'
 ].join('\n'));
 postMessage({values:JSON.parse(out)});
 }catch(e){postMessage({error:String(e)})}
}`;
export async function judge(
  c: Mission,
  lang: Language,
  code: string,
  sampleOnly: boolean,
): Promise<SubmissionResult> {
  if (lang === 'javascript') return runCodeInSandbox({ challenge: c, code, sampleOnly });
  const tests = c.testCases.filter((t) => !sampleOnly || !t.hidden);
  let dispose = () => {},
    cancelled = false;
  const start = performance.now();
  const timeout = new Error('Execution timed out. Check your loops or retry after the runtime has loaded.');
  let timer: number | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = window.setTimeout(() => reject(timeout), 45000);
  });
  const run = async (): Promise<unknown[]> => {
    if (!code.trim() || code.length > 50000) throw Error('Enter a solution up to 50,000 characters.');
    if (lang === 'java') {
      const engine = await loadJava();
      if (cancelled) throw timeout;
      const runtime = await engine.createRuntime({ baseUrl: location.origin + '/judge/java/' });
      dispose = () => runtime.destroy();
      if (cancelled) {
        dispose();
        throw timeout;
      }
      const result = await runtime.run(javaProgram(c, code, tests));
      if (!result.ok) throw Error(result.error || result.stderr || 'Java program failed');
      return result.stdout
        .split(/\r?\n/)
        .filter((line) => line.startsWith('__result__'))
        .map((line) => JSON.parse(line.slice(10)));
    }
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(new Blob([pythonWorker], { type: 'text/javascript' }));
      const worker = new Worker(url);
      URL.revokeObjectURL(url);
      dispose = () => worker.terminate();
      worker.onerror = (e) => reject(Error(e.message || 'Python worker failed'));
      worker.onmessage = ({ data }) => (data.error ? reject(Error(data.error)) : resolve(data.values));
      worker.postMessage({
        base: location.origin + '/judge/python/',
        code,
        name: c.functionName,
        cases: tests.map((t) => t.args),
      });
    });
  };
  let values: unknown[] = [],
    error: string | undefined,
    timedOut = false;
  try {
    values = await Promise.race([run(), deadline]);
    if (!Array.isArray(values) || values.length !== tests.length)
      throw Error('Expected one return value per case.');
  } catch (e) {
    error = String(e).slice(-2400);
    timedOut = e === timeout;
  } finally {
    cancelled = true;
    clearTimeout(timer);
    dispose();
  }
  const testResults = tests.map((t, i) => ({
    id: t.id,
    label: t.label,
    hidden: !!t.hidden,
    durationMs: 0,
    actual: values[i],
    expected: t.expected,
    passed: !error && deepEqualValues(values[i], t.expected, t.unorderedArray),
  }));
  const passedCount = testResults.filter((t) => t.passed).length;
  const complexity = buildComplexityVerdict({
    code: '',
    functionName: c.functionName,
    targetTime: c.targetTime,
    targetSpace: c.targetSpace,
    empiricalPoints: [],
  });
  return {
    ok: !error && tests.length > 0 && passedCount === tests.length,
    runtimeError: error,
    timedOut,
    passedCount,
    totalCount: tests.length,
    testResults,
    complexity: { ...complexity, unmeasured: true, timeOptimal: false, spaceOptimal: false },
    totalRuntimeMs: Math.round(performance.now() - start),
    submittedAt: new Date().toISOString(),
  };
}
