#!/usr/bin/env python3
"""Verify authored problems under content/verified/<topic>/<slug>/.

Each problem directory holds problem.json, python/{brute,optimal}.py and
java/{Brute,Optimal}.java. Each Python module exposes solve(*args), and each
Java class reads one case per stdin line and prints one answer per line.

Input lines: fields separated by ';' in the order of problem.json "inputs".
  int_array     comma-separated integers (empty field = empty array)
  int           an integer
  matrix        rows separated by '|', values by ','
  string        the raw text (must not contain ';' or '|')
  string_array  strings separated by '|' (no empty strings)

Output kinds: bool | int | int_array | matrix | pair | string |
              string_array | string_groups
  string_groups: groups separated by '|', items within a group by ','.

Checkers (problem.json "checker") accept any valid answer instead of one
exact answer: pair_sum (Two Sum), reorganize (Reorganize String) and
unordered_rows (3Sum: rows in any order, values in any order within a row),
parity_partition (Sort Array By Parity: a permutation with evens first),
peak_or_none (Find Peak Element: any strict peak index, or -1 when none exists).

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

ROMAN_TABLE = [(1000, 'M'), (900, 'CM'), (500, 'D'), (400, 'CD'), (100, 'C'), (90, 'XC'),
               (50, 'L'), (40, 'XL'), (10, 'X'), (9, 'IX'), (5, 'V'), (4, 'IV'), (1, 'I')]


def to_roman(n):
    """Reference used only by the roman_int generator to make valid inputs."""
    out = ''
    for value, symbol in ROMAN_TABLE:
        while n >= value:
            out += symbol
            n -= value
    return out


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
    if kind == 'string':
        return value
    if kind == 'string_array':
        return '|'.join(value)
    if kind == 'string_groups':
        return '|'.join(','.join(group) for group in value)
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
        elif kind == 'string':
            fields.append(value)
        elif kind == 'string_array':
            fields.append('|'.join(value))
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
    if kind == 'sample_perm':
        n = rng.randint(0, spec['max_len'])
        return rng.sample(range(0, n + 1), n)
    if kind == 'dup_once_or_twice':
        n = rng.randint(spec.get('min_len', 1), spec['max_len'])
        while True:
            arr = [rng.randint(1, n) for _ in range(n)]
            if all(arr.count(v) <= 2 for v in set(arr)):
                return arr
    if kind == 'matrix':
        rows = rng.randint(1, spec['max_rows'])
        cols = spec['cols'] if 'cols' in spec else rng.randint(1, spec['max_cols'])
        return [[rng.randint(spec['min'], spec['max']) for _ in range(cols)] for _ in range(rows)]
    if kind == 'string':
        n = rng.randint(spec.get('min_len', 0), spec['max_len'])
        return ''.join(rng.choice(spec['alphabet']) for _ in range(n))
    if kind == 'string_array':
        count = rng.randint(spec.get('min_count', 1), spec['max_count'])
        return [gen_arg(spec['element'], rng) for _ in range(count)]
    if kind == 'roman_int':
        return to_roman(rng.randint(1, 3999))
    if kind == 'regex_pattern':
        # Each item is a character from the alphabet, optionally followed by '*', so every '*' has a preceding character.
        n = rng.randint(spec.get('min_len', 0), spec['max_len'])
        out = []
        for _ in range(n):
            out.append(rng.choice(spec['alphabet']))
            if rng.random() < 0.4:
                out.append('*')
        return ''.join(out)
    if kind == 'sorted_distinct':
        n = rng.randint(spec.get('min_len', 0), spec['max_len'])
        return sorted(rng.sample(range(spec['min'], spec['max'] + 1), n))
    if kind == 'rotated_distinct':
        n = rng.randint(spec.get('min_len', 1), spec['max_len'])
        arr = sorted(rng.sample(range(spec['min'], spec['max'] + 1), n))
        k = rng.randrange(n)
        return arr[k:] + arr[:k]
    if kind == 'adjacent_distinct':
        while True:
            n = rng.randint(spec.get('min_len', 0), spec['max_len'])
            arr = [rng.randint(spec['min'], spec['max']) for _ in range(n)]
            if all(arr[i] != arr[i + 1] for i in range(n - 1)):
                return arr
    if kind == 'nonzero_uniform':
        n = rng.randint(spec.get('min_len', 0), spec['max_len'])
        out = []
        while len(out) < n:
            v = rng.randint(spec['min'], spec['max'])
            if v != 0:
                out.append(v)
        return out
    if kind == 'missing_one':
        n = rng.randint(spec.get('min_len', 0), spec['max_len'])
        vals = list(range(n + 1))
        vals.pop(rng.randrange(n + 1))
        rng.shuffle(vals)
        return vals
    if kind == 'single_plus_pairs':
        m = rng.randint(0, spec['max_pairs'])
        vals = rng.sample(range(spec['min'], spec['max'] + 1), m + 1)
        return sorted(vals[1:] * 2 + [vals[0]])
    if kind == 'sorted_matrix':
        rows = rng.randint(1, spec['max_rows'])
        cols = rng.randint(1, spec['max_cols'])
        vals = sorted(rng.sample(range(spec['min'], spec['max'] + 1), rows * cols))
        return [vals[r * cols:(r + 1) * cols] for r in range(rows)]
    if kind == 'digits_no_leading_zero':
        n = rng.randint(1, spec['max_len'])
        first = rng.choice('0123456789') if n == 1 else rng.choice('123456789')
        return first + ''.join(rng.choice('0123456789') for _ in range(n - 1))
    raise ValueError('unknown generator: ' + kind)


def pair_ok(args, got, exists):
    """Two Sum: any valid index pair, or [] when no pair exists."""
    nums, target = args[0], args[1]
    if not exists:
        return got == []
    if len(got) != 2:
        return False
    i, j = got
    return (0 <= i < len(nums) and 0 <= j < len(nums) and i != j
            and nums[i] + nums[j] == target)


def reorganize_ok(args, got, exists):
    """Reorganize String: a rearrangement with no equal neighbours, or '' when impossible."""
    s = args[0]
    if not exists:
        return got == ''
    if got == '' or sorted(got) != sorted(s):
        return False
    return all(got[i] != got[i + 1] for i in range(len(got) - 1))


def canonical_rows(text):
    """Rows in any order, values in any order inside each row (3Sum triplets)."""
    if text == '':
        return []
    return sorted(sorted(parse_ints(row)) for row in text.split('|'))


def parity_ok(args, got_text):
    """Sort Array By Parity: a permutation of the input with all evens before all odds."""
    got = parse_ints(got_text)
    if sorted(got) != sorted(args[0]):
        return False
    flags = [v % 2 == 0 for v in got]
    return flags == sorted(flags, reverse=True)


def peak_ok(args, got_text):
    """Find Peak Element: an index of a strict peak, or -1 only when no strict peak exists."""
    nums = args[0]
    n = len(nums)

    def is_peak(i):
        left = nums[i - 1] if i > 0 else float('-inf')
        right = nums[i + 1] if i < n - 1 else float('-inf')
        return nums[i] > left and nums[i] > right

    got = int(got_text)
    if got == -1:
        return not any(is_peak(i) for i in range(n))
    return 0 <= got < n and is_peak(got)


def ok(spec, args, got_text, want_text, exists):
    checker = spec.get('checker')
    if checker == 'peak_or_none':
        return peak_ok(args, got_text)
    if checker == 'parity_partition':
        return parity_ok(args, got_text)
    if checker == 'pair_sum':
        return pair_ok(args, parse_ints(got_text), exists)
    if checker == 'reorganize':
        return reorganize_ok(args, got_text, exists)
    if checker == 'unordered_rows':
        return canonical_rows(got_text) == canonical_rows(want_text)
    return got_text == want_text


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
    failures = []

    brute = load_module(os.path.join(problem_dir, 'python', 'brute.py'), module_prefix + '_brute')
    optimal = load_module(os.path.join(problem_dir, 'python', 'optimal.py'), module_prefix + '_optimal')

    # 1. Hand-computed examples check the brute force independently.
    for ex in spec['examples']:
        args = ex['input']
        want_text = fmt(ex['output'], kind)
        got_text = fmt(brute.solve(*copy.deepcopy(args)), kind)
        if not ok(spec, args, got_text, want_text, want_text != ''):
            failures.append('example %r: brute gave %r, expected %r' % (args, got_text, want_text))

    rng = random.Random(spec.get('seed', 12345))
    cases = [list(c) for c in spec.get('fixed_cases', [])]
    for _ in range(spec['random_cases']):
        cases.append([gen_arg(g, rng) for g in spec['gen']])

    expected = [fmt(brute.solve(*copy.deepcopy(args)), kind) for args in cases]
    exists = [text != '' for text in expected]

    # 2. Python optimal against brute force.
    for args, want, has in zip(cases, expected, exists):
        got_text = fmt(optimal.solve(*copy.deepcopy(args)), kind)
        if not ok(spec, args, got_text, want, has):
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
                if not ok(spec, args, got_text, want, has):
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
        try:
            cases, failures = verify_problem(path, slug.replace('-', '_'))
        except Exception as exc:  # a crash in one solution is a failure for that problem only
            cases, failures = 0, ['raised %s: %s' % (type(exc).__name__, exc)]
        print('%s %s (%d cases)' % ('PASS' if not failures else 'FAIL', slug, cases))
        for f in failures[:5]:
            print('    ' + f)
        if failures:
            all_ok = False
    print('%d problem(s) checked; %s' % (len(problem_dirs), 'all passed' if all_ok else 'failures found'))
    return 0 if all_ok else 1


if __name__ == '__main__':
    sys.exit(main())
