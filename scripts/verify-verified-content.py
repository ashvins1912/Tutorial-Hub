#!/usr/bin/env python3
"""Verify authored problems under content/verified/<topic>/<slug>/.

Each problem directory holds problem.json, python/{brute,optimal}.py and
java/{Brute,Optimal}.java. Each Python module exposes solve(*args), and each
Java class reads one case per stdin line and prints one answer per line.

Input lines: fields separated by ';' in the order of problem.json "inputs".
  int_array -> comma-separated integers (empty field = empty array)
  int       -> integer
  matrix    -> rows separated by '|', values by ','

Output kinds: bool | int | int_array | matrix | pair
  pair is an index pair checked by a validity rule ("checker": "pair_sum")
  instead of exact comparison, because several answers may be correct.

Checks, in order, for each problem:
1. The Python brute force agrees with the hand-computed examples.
2. Python optimal agrees with brute on fixed and seeded random cases.
3. Java brute and Java optimal agree with brute on the same cases.

Run from the repository root:  python3 scripts/verify-verified-content.py
"""
import copy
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
    if kind == 'bool':
        return 'true' if value else 'false'
    if kind == 'int':
        return str(value)
    if kind in ('int_array', 'pair'):
        return ','.join(str(v) for v in value)
    if kind == 'matrix':
        return '|'.join(','.join(str(v) for v in row) for row in value)
    raise ValueError('unknown output kind: ' + kind)


def encode_args(args, types):
    fields = []
    for value, kind in zip(args, types):
        if kind == 'int':
            fields.append(str(value))
        elif kind == 'int_array':
            fields.append(','.join(str(v) for v in value))
        elif kind == 'matrix':
            fields.append('|'.join(','.join(str(v) for v in row) for row in value))
        else:
            raise ValueError('unknown input kind: ' + kind)
    return ';'.join(fields)


def parse_ints(text):
    text = text.strip()
    return [] if text == '' else [int(v) for v in text.split(',')]


def gen_arg(spec, rng):
    kind = spec['kind']
    if kind in ('uniform', 'sorted_uniform'):
        n = rng.randint(spec.get('min_len', 0), spec['max_len'])
        arr = [rng.randint(spec['min'], spec['max']) for _ in range(n)]
        return sorted(arr) if kind == 'sorted_uniform' else arr
    if kind == 'int':
        return rng.randint(spec['min'], spec['max'])
    if kind == 'sample_perm':  # n distinct values from 0..n (one is missing)
        n = rng.randint(0, spec['max_len'])
        return rng.sample(range(0, n + 1), n)
    if kind == 'dup_once_or_twice':  # values 1..n, each appearing at most twice
        n = rng.randint(spec.get('min_len', 1), spec['max_len'])
        while True:
            arr = [rng.randint(1, n) for _ in range(n)]
            if all(arr.count(v) <= 2 for v in set(arr)):
                return arr
    if kind == 'matrix':
        rows = rng.randint(1, spec['max_rows'])
        cols = rng.randint(1, spec['max_cols'])
        return [[rng.randint(spec['min'], spec['max']) for _ in range(cols)] for _ in range(rows)]
    raise ValueError('unknown generator: ' + kind)


def pair_ok(args, got, exists):
    """Checker for two-sum style answers: a valid index pair, or [] when none exists."""
    nums, target = args[0], args[1]
    if not exists:
        return got == []
    if len(got) != 2:
        return False
    i, j = got
    return (0 <= i < len(nums) and 0 <= j < len(nums) and i != j
            and nums[i] + nums[j] == target)


def run_java(problem_dir, tmp, class_name, lines):
    src = os.path.join(problem_dir, 'java', class_name + '.java')
    out_dir = os.path.join(tmp, class_name)
    os.makedirs(out_dir, exist_ok=True)
    compiled = subprocess.run(['javac', '-d', out_dir, src], capture_output=True, text=True, timeout=120)
    if compiled.returncode != 0:
        raise RuntimeError('javac failed for %s:\n%s' % (class_name, compiled.stderr))
    run = subprocess.run(['java', '-cp', out_dir, class_name],
                         input='\n'.join(lines) + '\n', capture_output=True, text=True, timeout=120)
    if run.returncode != 0:
        raise RuntimeError('java failed for %s:\n%s' % (class_name, run.stderr))
    return run.stdout.split('\n')[:-1]  # JAVA_TOOL_OPTIONS notices go to stderr


def verify_problem(problem_dir, module_prefix):
    with open(os.path.join(problem_dir, 'problem.json'), encoding='utf-8') as fh:
        spec = json.load(fh)
    kind = spec['output']
    types = spec['inputs']
    checker = spec.get('checker')
    failures = []

    def same(args, got_text, want_text, exists):
        if checker == 'pair_sum':
            return pair_ok(args, parse_ints(got_text), exists)
        return got_text == want_text

    brute = load_module(os.path.join(problem_dir, 'python', 'brute.py'), module_prefix + '_brute')
    optimal = load_module(os.path.join(problem_dir, 'python', 'optimal.py'), module_prefix + '_optimal')

    # 1. Hand-computed examples check the brute force independently.
    for ex in spec['examples']:
        args = ex['input']
        want = ex['output']
        got_value = brute.solve(*copy.deepcopy(args))
        got_text = fmt(got_value, kind)
        if checker == 'pair_sum':
            ok = pair_ok(args, parse_ints(got_text), bool(want))
        else:
            ok = got_text == fmt(want, kind)
        if not ok:
            failures.append('example %r: brute gave %r, expected %r' % (args, got_text, fmt(want, kind)))

    # Cases: fixed first, then seeded random cases.
    rng = random.Random(spec.get('seed', 12345))
    cases = [list(c) for c in spec.get('fixed_cases', [])]
    for _ in range(spec['random_cases']):
        cases.append([gen_arg(g, rng) for g in spec['gen']])

    expected = []
    exists = []
    for args in cases:
        text = fmt(brute.solve(*copy.deepcopy(args)), kind)
        expected.append(text)
        exists.append(text != '')

    # 2. Python optimal against brute force.
    for args, want, has in zip(cases, expected, exists):
        got_text = fmt(optimal.solve(*copy.deepcopy(args)), kind)
        if not same(args, got_text, want, has):
            failures.append('python optimal on %r: got %r, want %r' % (args, got_text, want))
            break

    # 3. Java brute and optimal against the same cases.
    tmp = tempfile.mkdtemp(prefix='verify-')
    try:
        lines = [encode_args(args, types) for args in cases]
        for class_name in ('Brute', 'Optimal'):
            got_lines = run_java(problem_dir, tmp, class_name, lines)
            if len(got_lines) != len(cases):
                failures.append('java %s: %d output lines, expected %d' % (class_name, len(got_lines), len(cases)))
                continue
            for args, got_text, want, has in zip(cases, got_lines, expected, exists):
                if not same(args, got_text, want, has):
                    failures.append('java %s on %r: got %r, want %r' % (class_name, args, got_text, want))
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
        print('%s %s (%d cases)' % ('PASS' if not failures else 'FAIL', slug, cases))
        for f in failures[:5]:
            print('    ' + f)
        if failures:
            all_ok = False
    print('%d problem(s) checked; %s' % (len(problem_dirs), 'all passed' if all_ok else 'failures found'))
    return 0 if all_ok else 1


if __name__ == '__main__':
    sys.exit(main())
