#!/usr/bin/env python3
"""Verify authored problems under content/verified/<topic>/<slug>/.

Each problem directory holds problem.json, python/{brute,optimal}.py and
java/{Brute,Optimal}.java, each exposing solve(). The checks, in order:

1. The Python brute force matches hand-computed examples in problem.json.
   This keeps a wrong brute force from validating a wrong optimal solution.
2. The Python optimal solution matches the brute force on fixed and random cases.
3. The Java brute and optimal programs (compiled with javac, run with java)
   match the same expected outputs.

Run from the repository root:  python3 scripts/verify-verified-content.py
Exit code is 0 only if every problem passes.
"""
import importlib.util
import json
import os
import random
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'content', 'verified'))


def load_module(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def fmt(value, kind):
    """Render an answer the same way the Java programs print it."""
    if kind == 'bool':
        return 'true' if value else 'false'
    if kind == 'int':
        return str(value)
    if kind == 'int_array':
        return ','.join(str(v) for v in value)
    raise ValueError('unknown output kind: ' + kind)


def line_of(values):
    return ','.join(str(v) for v in values)


def generate_cases(spec, rng):
    cases = []
    for _ in range(spec['random_cases']):
        n = rng.randint(spec['min_len'], spec['max_len'])
        cases.append([rng.randint(spec['min'], spec['max']) for _ in range(n)])
    return cases


def run_java(problem_dir, tmp, class_name, lines):
    src = os.path.join(problem_dir, 'java', class_name + '.java')
    out_dir = os.path.join(tmp, class_name)
    os.makedirs(out_dir, exist_ok=True)
    compiled = subprocess.run(['javac', '-d', out_dir, src], capture_output=True, text=True, timeout=120)
    if compiled.returncode != 0:
        raise RuntimeError('javac failed for %s:\n%s' % (class_name, compiled.stderr))
    run = subprocess.run(
        ['java', '-cp', out_dir, class_name],
        input='\n'.join(lines) + '\n', capture_output=True, text=True, timeout=120,
    )
    if run.returncode != 0:
        raise RuntimeError('java failed for %s:\n%s' % (class_name, run.stderr))
    # JAVA_TOOL_OPTIONS may print to stderr; stdout carries only results.
    return run.stdout.split('\n')[:-1]


def verify_problem(problem_dir, slug_hint):
    with open(os.path.join(problem_dir, 'problem.json'), encoding='utf-8') as fh:
        spec = json.load(fh)
    kind = spec['output']
    failures = []

    brute = load_module(os.path.join(problem_dir, 'python', 'brute.py'), slug_hint + '_brute')
    optimal = load_module(os.path.join(problem_dir, 'python', 'optimal.py'), slug_hint + '_optimal')

    # 1. Hand-computed examples check the brute force independently.
    for ex in spec['examples']:
        got = brute.solve(list(ex['input']))
        if got != ex['output']:
            failures.append('example %r: brute gave %r, expected %r' % (ex['input'], got, ex['output']))

    # Build the case list: fixed cases first, then seeded random cases.
    rng = random.Random(12345)
    cases = [list(c) for c in spec['fixed_cases']] + generate_cases(spec['gen'], rng)
    expected = [fmt(brute.solve(list(c)), kind) for c in cases]

    # 2. Python optimal against brute force.
    for case, want in zip(cases, expected):
        got = fmt(optimal.solve(list(case)), kind)
        if got != want:
            failures.append('python optimal on %r: got %r, want %r' % (case, got, want))
            break

    # 3. Java brute and optimal against the same expected outputs.
    tmp = tempfile.mkdtemp(prefix='verify-')
    try:
        lines = [line_of(c) for c in cases]
        for class_name in ('Brute', 'Optimal'):
            got_lines = run_java(problem_dir, tmp, class_name, lines)
            if len(got_lines) != len(expected):
                failures.append('java %s: %d output lines, expected %d' % (class_name, len(got_lines), len(expected)))
                continue
            for case, got, want in zip(cases, got_lines, expected):
                if got != want:
                    failures.append('java %s on %r: got %r, want %r' % (class_name, case, got, want))
                    break
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    return len(cases), failures


def main():
    if not os.path.isdir(ROOT):
        print('no content/verified directory found at ' + ROOT)
        return 1
    problem_dirs = []
    for topic in sorted(os.listdir(ROOT)):
        topic_dir = os.path.join(ROOT, topic)
        if not os.path.isdir(topic_dir):
            continue
        for slug in sorted(os.listdir(topic_dir)):
            path = os.path.join(topic_dir, slug)
            if os.path.isfile(os.path.join(path, 'problem.json')):
                problem_dirs.append((path, slug))

    all_ok = True
    for path, slug in problem_dirs:
        cases, failures = verify_problem(path, slug.replace('-', '_'))
        status = 'PASS' if not failures else 'FAIL'
        print('%s %s (%d cases)' % (status, slug, cases))
        for f in failures[:5]:
            print('    ' + f)
        if failures:
            all_ok = False

    print('%d problem(s) checked; %s' % (len(problem_dirs), 'all passed' if all_ok else 'failures found'))
    return 0 if all_ok else 1


if __name__ == '__main__':
    sys.exit(main())
