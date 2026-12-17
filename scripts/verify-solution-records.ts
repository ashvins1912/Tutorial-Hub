import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import vm from 'node:vm';

const root = resolve(process.argv[2] ?? '.');
const dataDir = join(root, 'src/data');
const files = readdirSync(dataDir).filter((f) => f.endsWith('.ts') && /solutionCode|referenceSolution/.test(readFileSync(join(dataDir, f), 'utf8')));

type Rec = { where: string; label: string; code: string; tests: Array<{ label?: string; args: unknown[]; expected: unknown }> };
const found: Rec[] = [];

function walk(value: unknown, where: string, seen = new Set<unknown>()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  const o = value as Record<string, unknown>;
  const code = (o.solutionCode ?? o.referenceSolution) as unknown;
  if (typeof code === 'string' && Array.isArray(o.testCases) && /^\s*function\s+\w+/.test(code)) {
    found.push({ where, label: String(o.title ?? o.name ?? o.slug ?? '?'), code, tests: o.testCases as Rec['tests'] });
  }
  for (const v of Object.values(o)) walk(v, where, seen);
  if (Array.isArray(value)) for (const v of value) walk(v, where, seen);
}

for (const f of files) {
  let mod: Record<string, unknown>;
  try {
    mod = await import(join(dataDir, f));
  } catch (e) {
    console.log(`IMPORT-FAIL ${f}: ${(e as Error).message.split('\n')[0]}`);
    continue;
  }
  for (const [name, exp] of Object.entries(mod)) walk(exp, `${f}#${name}`);
}

let pass = 0, fail = 0, noRun = 0;
const failures: string[] = [];
for (const r of found) {
  const name = /^\s*function\s+(\w+)/.exec(r.code)![1];
  for (const t of r.tests) {
    try {
      const ctx: Record<string, unknown> = { args: JSON.parse(JSON.stringify(t.args)) };
      vm.createContext(ctx);
      vm.runInContext(`${r.code}\n;globalThis.__got = ${name}(...args);`, ctx, { timeout: 2000 });
      const got = JSON.stringify(ctx.__got);
      const want = JSON.stringify(t.expected);
      if (got === want) pass++;
      else { fail++; failures.push(`WRONG ${r.where} [${r.label}] "${t.label ?? ''}": got ${got}, want ${want}`); }
    } catch (e) {
      fail++; failures.push(`THROW ${r.where} [${r.label}] "${t.label ?? ''}": ${(e as Error).message}`);
    }
  }
}
console.log(JSON.stringify({ files: files.length, solutions: found.length, testsPassed: pass, testsFailed: fail, solutionsNotCompiling: noRun }));
for (const f of failures) console.log(f);
