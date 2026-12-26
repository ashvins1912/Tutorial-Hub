#!/usr/bin/env python3
"""Verify authored problems under content/verified/<topic>/<slug>/.

Each problem directory holds problem.json, python/{brute,optimal}.py and
java/{Brute,Optimal}.java. Each Python module exposes solve(*args) (or, for
design problems, the class named in problem.json "design"). Each Java class
reads one case per stdin line and prints one answer per line.

Input lines: fields separated by ';' in the order of problem.json "inputs".
  int_array     comma-separated integers (empty field = empty array)
  int           an integer
  matrix        rows separated by '|', values by ','
  string        the raw text (must not contain ';' or '|')
  string_array  strings separated by '|' (no empty strings)
  tree          level-order values, 'n' for a missing child (empty = no tree)
  list          comma-separated values of a singly linked list
  cyclelist     values '|' pos; the tail links to node index pos (-1 = no cycle)
  sharedlists   prefixA '|' prefixB '|' common; two lists sharing one tail
  randlist      values '|' random index per node (-1 = none)

Output kinds: bool | int | int_array | matrix | pair | string | string_array |
              string_groups | tree | list | node_val | randlist
  string_groups: groups separated by '|', items within a group by ','.
  node_val: the value of a returned list node, or -1 for none.
  randlist: copied list values '|' random index per node (-1 = none).

Checkers (problem.json "checker") accept any valid answer instead of one
exact answer: pair_sum, reorganize, unordered_rows (3Sum), parity_partition,
peak_or_none, rows_any_order (rows in any order, each row exact),
k_closest (k points nearest the origin, ties allowed), k_pairs (k smallest
pair sums, ties allowed).

Design problems ("design": "ClassName") take one string_array input: element 0
holds constructor args ('_' for none, space-separated, "1,2" for an int list,
"1,2/3,4" for a matrix), each later element is "method arg ...". The output is
one string per operation (results joined by '|'; 'null' for None, 'true'/'false'
for bools, comma-separated for lists).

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
from collections import Counter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'content', 'verified'))

ROMAN_TABLE = [(1000, 'M'), (900, 'CM'), (500, 'D'), (400, 'CD'), (100, 'C'), (90, 'XC'),
               (50, 'L'), (40, 'XL'), (10, 'X'), (9, 'IX'), (5, 'V'), (4, 'IV'), (1, 'I')]


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


class RandomNode:
    def __init__(self, val=0, next=None, random=None):
        self.val = val
        self.next = next
        self.random = random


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
    # Solutions may use these node classes by name without defining them.
    module.TreeNode = TreeNode
    module.ListNode = ListNode
    module.RandomNode = RandomNode
    spec.loader.exec_module(module)
    return module


# ---------- structures: build from values, flatten back to values ----------

def build_tree(values):
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0])
    queue = [root]
    i = 1
    while queue and i < len(values):
        node = queue.pop(0)
        v = values[i]
        i += 1
        if v is not None:
            node.left = TreeNode(v)
            queue.append(node.left)
        if i < len(values):
            v = values[i]
            i += 1
            if v is not None:
                node.right = TreeNode(v)
                queue.append(node.right)
    return root


def tree_to_list(root):
    out = []
    queue = [root]
    while queue:
        node = queue.pop(0)
        if node is None:
            out.append(None)
        else:
            out.append(node.val)
            queue.append(node.left)
            queue.append(node.right)
    while out and out[-1] is None:
        out.pop()
    return out


def build_list(values, cls=ListNode):
    head = None
    tail = None
    nodes = []
    for v in values:
        node = cls(v)
        nodes.append(node)
        if head is None:
            head = node
        else:
            tail.next = node
        tail = node
    return head, nodes


def list_values(head):
    out = []
    node = head
    while node is not None:
        out.append(node.val)
        node = node.next
    return out


def random_values(head):
    """Values and random indexes of a random-pointer list, in list order."""
    nodes = []
    node = head
    while node is not None:
        nodes.append(node)
        node = node.next
    index = {id(n): i for i, n in enumerate(nodes)}
    vals = [n.val for n in nodes]
    rands = [index[id(n.random)] if n.random is not None else -1 for n in nodes]
    return vals, rands


def prepare(args, types):
    """Turn encoded example/case values into the objects a solution receives."""
    out = []
    for value, kind in zip(args, types):
        if kind == 'tree':
            out.append(build_tree(value))
        elif kind == 'list':
            out.append(build_list(value)[0])
        elif kind == 'cyclelist':
            vals, pos = value
            head, nodes = build_list(vals)
            if pos >= 0 and nodes:
                nodes[-1].next = nodes[pos]
            out.append(head)
        elif kind == 'sharedlists':
            a_vals, b_vals, common = value
            c_head, _ = build_list(common)
            a_head, a_nodes = build_list(a_vals)
            b_head, b_nodes = build_list(b_vals)
            if a_nodes:
                a_nodes[-1].next = c_head
            else:
                a_head = c_head
            if b_nodes:
                b_nodes[-1].next = c_head
            else:
                b_head = c_head
            out.extend([a_head, b_head])
        elif kind == 'randlist':
            vals, rands = value
            head, nodes = build_list(vals, RandomNode)
            for node, r in zip(nodes, rands):
                node.random = nodes[r] if r >= 0 else None
            out.append(head)
        elif kind == 'intpair':
            out.extend([list(value[0]), list(value[1])])
        elif kind == 'list_array':
            out.append([build_list(v)[0] for v in value])
        else:
            out.append(copy.deepcopy(value))
    return out


# ---------- text formats ----------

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
    if kind == 'tree':
        vals = value if isinstance(value, list) or value is None else tree_to_list(value)
        return ','.join('n' if v is None else str(v) for v in (vals or []))
    if kind == 'list':
        vals = value if isinstance(value, list) else list_values(value)
        return ','.join(str(v) for v in vals)
    if kind == 'node_val':
        if value is None:
            return '-1'
        return str(value.val) if hasattr(value, 'val') else str(value)
    if kind == 'randlist':
        if isinstance(value, list):
            vals, rands = value
        else:
            vals, rands = random_values(value)
        return ','.join(str(v) for v in vals) + '|' + ','.join(str(r) for r in rands)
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
        elif kind == 'tree':
            fields.append(','.join('n' if v is None else str(v) for v in value))
        elif kind == 'list':
            fields.append(','.join(str(v) for v in value))
        elif kind == 'cyclelist':
            fields.append(','.join(str(v) for v in value[0]) + '|' + str(value[1]))
        elif kind == 'sharedlists':
            fields.append('|'.join(','.join(str(v) for v in part) for part in value))
        elif kind == 'randlist':
            fields.append(','.join(str(v) for v in value[0]) + '|' + ','.join(str(r) for r in value[1]))
        elif kind == 'intpair':
            fields.append(','.join(str(v) for v in value[0]) + '|' + ','.join(str(v) for v in value[1]))
        elif kind == 'list_array':
            fields.append('|'.join(','.join(str(v) for v in lst) for lst in value))
        else:
            raise ValueError('unknown input kind: ' + kind)
    return ';'.join(fields)


def parse_ints(text):
    text = text.strip()
    return [] if text == '' else [int(v) for v in text.split(',')]


# ---------- generators ----------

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
        rows = rng.randint(spec.get('min_rows', 1), spec['max_rows'])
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
    if kind == 'distinct':
        n = rng.randint(spec.get('min_len', 0), spec['max_len'])
        return rng.sample(range(spec['min'], spec['max'] + 1), n)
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
    if kind == 'triple_plus_single':
        m = rng.randint(0, spec['max_triples'])
        vals = rng.sample(range(spec['min'], spec['max'] + 1), m + 1)
        arr = vals[1:] * 3 + [vals[0]]
        rng.shuffle(arr)
        return arr
    if kind == 'two_singles_plus_pairs':
        m = rng.randint(0, spec['max_pairs'])
        vals = rng.sample(range(spec['min'], spec['max'] + 1), m + 2)
        arr = vals[2:] * 2 + vals[:2]
        rng.shuffle(arr)
        return arr
    if kind == 'index_pairs':
        rows = rng.randint(1, spec['max_rows'])
        n = spec['max_n']
        out = []
        for _ in range(rows):
            l = rng.randrange(n)
            out.append([l, rng.randint(l, n - 1)])
        return out
    if kind == 'intervals':
        rows = rng.randint(1, spec['max_rows'])
        out = []
        for _ in range(rows):
            a = rng.randint(spec['min'], spec['max'])
            out.append([a, rng.randint(a, spec['max'])])
        return out
    if kind == 'sentence':
        # space-separated words, each drawn from the element spec
        count = rng.randint(spec.get('min_count', 1), spec['max_count'])
        return ' '.join(gen_arg(spec['element'], rng) for _ in range(count))
    if kind == 'intervals_pos':
        # like 'intervals' but every interval has start < end
        rows = rng.randint(1, spec['max_rows'])
        out = []
        for _ in range(rows):
            a = rng.randint(spec['min'], spec['max'] - 1)
            out.append([a, rng.randint(a + 1, spec['max'])])
        return out
    if kind == 'disjoint_intervals':
        k = rng.randint(spec.get('min_rows', 0), spec['max_rows'])
        bounds = sorted(rng.sample(range(spec['min'], spec['max'] + 1), 2 * k))
        return [[bounds[2 * i], bounds[2 * i + 1]] for i in range(k)]
    if kind == 'sorted_matrix':
        rows = rng.randint(1, spec['max_rows'])
        cols = rng.randint(1, spec['max_cols'])
        vals = sorted(rng.sample(range(spec['min'], spec['max'] + 1), rows * cols))
        return [vals[r * cols:(r + 1) * cols] for r in range(rows)]
    if kind == 'digits_no_leading_zero':
        n = rng.randint(1, spec['max_len'])
        first = rng.choice('0123456789') if n == 1 else rng.choice('123456789')
        return first + ''.join(rng.choice('0123456789') for _ in range(n - 1))
    if kind == 'tree_random':
        n = rng.randint(0, spec['max_len'])
        vals = [None if rng.random() < 0.3 else rng.randint(spec['min'], spec['max']) for _ in range(n)]
        if vals and vals[0] is None:
            vals[0] = rng.randint(spec['min'], spec['max'])
        return vals
    if kind == 'bst_tree':
        n = rng.randint(0, spec['max_len'])
        vals = rng.sample(range(spec['min'], spec['max'] + 1), n)
        root = None
        for v in vals:
            root = bst_insert(root, v)
        return tree_to_list(root)
    if kind == 'list_random':
        n = rng.randint(spec.get('min_len', 0), spec['max_len'])
        return rng.sample(range(spec['min'], spec['max'] + 1), n) if spec.get('distinct') \
            else [rng.randint(spec['min'], spec['max']) for _ in range(n)]
    if kind == 'cyclelist_random':
        n = rng.randint(1, spec['max_len'])
        vals = rng.sample(range(spec['min'], spec['max'] + 1), n)
        return [vals, rng.randint(-1, n - 1)]
    if kind == 'sharedlists_random':
        def part(lo, hi):
            return [rng.randint(spec['min'], spec['max']) for _ in range(rng.randint(lo, hi))]
        return [part(0, spec['max_len']), part(0, spec['max_len']), part(0, spec['max_len'])]
    if kind == 'randlist_random':
        n = rng.randint(0, spec['max_len'])
        vals = [rng.randint(spec['min'], spec['max']) for _ in range(n)]
        return [vals, [rng.randint(-1, n - 1) for _ in range(n)]]
    if kind == 'list_array':
        count = rng.randint(spec.get('min_count', 1), spec['max_count'])
        return [gen_arg(spec['element'], rng) for _ in range(count)]
    if kind == 'sorted_list':
        n = rng.randint(spec.get('min_len', 0), spec['max_len'])
        return sorted(rng.randint(spec['min'], spec['max']) for _ in range(n))
    if kind == 'tree_distinct':
        n = rng.randint(1, spec['max_len'])
        values = rng.sample(range(spec['min'], spec['max'] + 1), n)
        out = []
        for v in values:
            out.append(v)
            if rng.random() < 0.3:
                out.append(None)
        if out and out[0] is None:
            out[0] = values[0]
        return out
    if kind == 'bst_swapped':
        n = rng.randint(2, spec['max_len'])
        vals = rng.sample(range(spec['min'], spec['max'] + 1), n)
        root = None
        for v in vals:
            root = bst_insert(root, v)
        nodes = []
        inorder_nodes(root, nodes)
        a, b = rng.sample(range(n), 2)
        nodes[a].val, nodes[b].val = nodes[b].val, nodes[a].val
        return tree_to_list(root)
    if kind == 'pre_in_distinct':
        n = rng.randint(1, spec['max_len'])
        vals = rng.sample(range(spec['min'], spec['max'] + 1), n)
        root = None
        for v in vals:
            root = bst_insert(root, v)
        pre, ino = [], []
        preorder(root, pre)
        inorder(root, ino)
        return [pre, ino]
    if kind == 'rpn':
        return gen_rpn(spec, rng)
    if kind == 'calc':
        return gen_calc(spec['max_depth'], rng)
    if kind == 'design_ops':
        return gen_design_ops(spec, rng)
    raise ValueError('unknown generator: ' + kind)


def inorder_nodes(node, out):
    if node is not None:
        inorder_nodes(node.left, out)
        out.append(node)
        inorder_nodes(node.right, out)


def inorder(node, out):
    if node is not None:
        inorder(node.left, out)
        out.append(node.val)
        inorder(node.right, out)


def preorder(node, out):
    if node is not None:
        out.append(node.val)
        preorder(node.left, out)
        preorder(node.right, out)


def bst_insert(root, v):
    if root is None:
        return TreeNode(v)
    if v < root.val:
        root.left = bst_insert(root.left, v)
    else:
        root.right = bst_insert(root.right, v)
    return root


def gen_rpn(spec, rng):
    """A valid reverse Polish expression over small numbers, with no zero divisors."""
    while True:
        ops_left = rng.randint(1, spec['max_ops'])
        pushes_left = ops_left + 1
        tokens = []
        st = []
        while pushes_left > 0 or ops_left > 0:
            can_push = pushes_left > 0
            can_op = ops_left > 0 and len(st) >= 2
            if can_push and (not can_op or rng.random() < 0.5):
                v = rng.randint(1, 9)
                tokens.append(str(v))
                st.append(v)
                pushes_left -= 1
            elif can_op:
                op = rng.choice('+-*/')
                b, a = st.pop(), st.pop()
                if op == '/' and b == 0:
                    op = '+'
                tokens.append(op)
                st.append(rpn_apply(op, a, b))
                ops_left -= 1
            else:
                break
        if ops_left == 0 and len(st) == 1 and rpn_valid(tokens):
            return tokens


def rpn_apply(op, a, b):
    if op == '+':
        return a + b
    if op == '-':
        return a - b
    if op == '*':
        return a * b
    return int(a / b)


def rpn_valid(tokens):
    st = []
    for t in tokens:
        if t in ('+', '-', '*', '/'):
            if len(st) < 2:
                return False
            b, a = st.pop(), st.pop()
            if t == '/' and b == 0:
                return False
            st.append(rpn_apply(t, a, b))
        else:
            st.append(int(t))
    return len(st) == 1 and abs(st[0]) < 10 ** 6


def gen_calc(max_depth, rng):
    """A valid expression with + - ( ) over small numbers; unary minus only before '('."""
    def expr(depth):
        parts = []
        for i in range(rng.randint(1, 3)):
            if i:
                parts.append(rng.choice([' + ', ' - ', '+', '-']))
            if depth < max_depth and rng.random() < 0.4:
                parts.append('(' + expr(depth + 1) + ')')
            elif depth < max_depth and i == 0 and rng.random() < 0.2:
                parts.append('-(' + expr(depth + 1) + ')')
            else:
                parts.append(str(rng.randint(0, 9)))
        return ''.join(parts)
    text = expr(0)
    return text if rng.random() < 0.7 else ' ' + text + ' '


def gen_design_ops(spec, rng):
    elements = []
    if not spec['ctor']:
        elements.append('_')
    else:
        parts = []
        for c in spec['ctor']:
            if isinstance(c, dict):
                n = rng.randint(c['min_len'], c['max_len'])
                parts.append(','.join(str(rng.randint(c['min'], c['max'])) for _ in range(n)))
            else:
                parts.append(str(rng.randint(c[0], c[1])))
        elements.append(' '.join(parts))
    weights = [o.get('weight', 1) for o in spec['ops']]
    for _ in range(spec['n']):
        op = rng.choices(spec['ops'], weights=weights)[0]
        args = []
        for a in op.get('args', []):
            if 'choice' in a:
                args.append(rng.choice(a['choice']))
            else:
                args.append(str(rng.randint(a['min'], a['max'])))
        elements.append(' '.join([op['name']] + args))
    return elements


# ---------- checkers ----------

def pair_ok(args, got, exists):
    nums, target = args[0], args[1]
    if not exists:
        return got == []
    if len(got) != 2:
        return False
    i, j = got
    return (0 <= i < len(nums) and 0 <= j < len(nums) and i != j
            and nums[i] + nums[j] == target)


def reorganize_ok(args, got, exists):
    s = args[0]
    if not exists:
        return got == ''
    if got == '' or sorted(got) != sorted(s):
        return False
    return all(got[i] != got[i + 1] for i in range(len(got) - 1))


def canonical_rows(text):
    if text == '':
        return []
    return sorted(sorted(parse_ints(row)) for row in text.split('|'))


def any_order_rows(text, kind):
    """Rows in any order; each row kept exactly as written."""
    if text == '':
        return []
    rows = text.split('|')
    if kind == 'string_array':
        return sorted((r,) for r in rows)
    return sorted(tuple(r.split(',')) if r != '' else () for r in rows)


def parity_ok(args, got_text):
    got = parse_ints(got_text)
    if sorted(got) != sorted(args[0]):
        return False
    flags = [v % 2 == 0 for v in got]
    return flags == sorted(flags, reverse=True)


def peak_ok(args, got_text):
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


def k_closest_ok(args, got_text, want_text):
    points, k = args[0], args[1]
    got = [] if got_text == '' else [[int(v) for v in r.split(',')] for r in got_text.split('|')]
    want = [] if want_text == '' else [[int(v) for v in r.split(',')] for r in want_text.split('|')]
    if len(got) != len(want):
        return False
    if Counter(map(tuple, got)) - Counter(map(tuple, points)):
        return False
    d = lambda p: p[0] * p[0] + p[1] * p[1]
    return sorted(d(p) for p in got) == sorted(d(p) for p in want)


def k_pairs_ok(args, got_text, want_text):
    nums1, nums2 = args[0], args[1]
    got = [] if got_text == '' else [[int(v) for v in r.split(',')] for r in got_text.split('|')]
    want = [] if want_text == '' else [[int(v) for v in r.split(',')] for r in want_text.split('|')]
    if len(got) != len(want):
        return False
    cart = Counter((a, b) for a in nums1 for b in nums2)
    if Counter(map(tuple, got)) - cart:
        return False
    return sorted(a + b for a, b in got) == sorted(a + b for a, b in want)


def topo_ok(args, got_text, exists):
    n, prereqs = args[0], args[1]
    if not exists:
        return got_text == ''
    order = parse_ints(got_text)
    if sorted(order) != list(range(n)):
        return False
    pos = {v: i for i, v in enumerate(order)}
    return all(pos[b] < pos[a] for a, b in prereqs)


def alien_ok(args, got_text, exists):
    words = args[0]
    if not exists:
        return got_text == ''
    letters = set(''.join(words))
    if len(got_text) != len(letters) or set(got_text) != letters:
        return False
    pos = {c: i for i, c in enumerate(got_text)}
    for w1, w2 in zip(words, words[1:]):
        for a, b in zip(w1, w2):
            if a != b:
                if pos[a] > pos[b]:
                    return False
                break
    return True


def randomized_set_ok(args, got_text):
    ops = args[0]
    parts = got_text.split('|') if got_text != '' else []
    if len(parts) != len(ops) - 1:
        return False
    live = set()
    for op, out in zip(ops[1:], parts):
        tokens = op.split()
        cmd = tokens[0]
        if cmd == 'insert':
            val = int(tokens[1])
            want = 'false' if val in live else 'true'
            if out != want:
                return False
            live.add(val)
        elif cmd == 'remove':
            val = int(tokens[1])
            want = 'true' if val in live else 'false'
            if out != want:
                return False
            live.discard(val)
        elif cmd == 'getRandom':
            if not live:
                if out != 'null':
                    return False
            else:
                try:
                    val = int(out)
                except ValueError:
                    return False
                if val not in live:
                    return False
        else:
            return False
    return True


def ok(spec, args, got_text, want_text, exists, kind):
    checker = spec.get('checker')
    if checker == 'topo_order':
        return topo_ok(args, got_text, exists)
    if checker == 'alien_order':
        return alien_ok(args, got_text, exists)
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
    if checker == 'rows_any_order':
        return any_order_rows(got_text, kind) == any_order_rows(want_text, kind)
    if checker == 'k_closest':
        return k_closest_ok(args, got_text, want_text)
    if checker == 'k_pairs':
        return k_pairs_ok(args, got_text, want_text)
    if checker == 'randomized_set':
        return randomized_set_ok(args, got_text)
    return got_text == want_text


# ---------- design problems ----------

def parse_token(t):
    if t == '_':
        return None
    if '/' in t:
        return [parse_token(row) for row in t.split('/')]
    if ',' in t:
        return [int(v) for v in t.split(',')]
    if t.lstrip('-').isdigit():
        return int(t)
    return t


def format_result(r):
    if r is None:
        return 'null'
    if isinstance(r, bool):
        return 'true' if r else 'false'
    if isinstance(r, (list, tuple)):
        return ','.join(str(v) for v in r)
    return str(r)


def run_design(cls, elements):
    ctor = elements[0].split(' ')
    obj = cls() if ctor == ['_'] else cls(*[parse_token(t) for t in ctor])
    out = []
    for el in elements[1:]:
        parts = el.split(' ')
        args = [parse_token(t) for t in parts[1:]]
        out.append(format_result(getattr(obj, parts[0])(*args)))
    return out


# ---------- Java plumbing ----------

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
    return run.stdout.split('\n')[:-1]


def verify_problem(problem_dir, module_prefix):
    with open(os.path.join(problem_dir, 'problem.json'), encoding='utf-8') as fh:
        spec = json.load(fh)
    kind = spec['output']
    types = spec['inputs']
    failures = []
    design = spec.get('design')

    brute = load_module(os.path.join(problem_dir, 'python', 'brute.py'), module_prefix + '_brute')
    optimal = load_module(os.path.join(problem_dir, 'python', 'optimal.py'), module_prefix + '_optimal')

    def run(mod, args):
        if design:
            return run_design(getattr(mod, design), args[0])
        return mod.solve(*prepare(args, types))

    def text(mod_result):
        return fmt(mod_result, kind)

    # 1. Hand-computed examples check the brute force independently.
    for ex in spec['examples']:
        args = ex['input']
        want_text = fmt(ex['output'], kind)
        got_text = text(run(brute, args)) if not design else fmt(run(brute, args), kind)
        if not ok(spec, args, got_text, want_text, want_text != '', kind):
            failures.append('example %r: brute gave %r, expected %r' % (args, got_text, want_text))

    rng = random.Random(spec.get('seed', 12345))
    cases = [list(c) for c in spec.get('fixed_cases', [])]
    for _ in range(spec['random_cases']):
        cases.append([gen_arg(g, rng) for g in spec['gen']])

    expected = [fmt(run(brute, args), kind) for args in cases]
    exists = [t != '' for t in expected]

    # 2. Python optimal against brute force.
    for args, want, has in zip(cases, expected, exists):
        got_text = fmt(run(optimal, args), kind)
        if not ok(spec, args, got_text, want, has, kind):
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
                if not ok(spec, args, got_text, want, has, kind):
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
    only = set(sys.argv[1:])  # optional topic names: verify just those topics
    for topic in sorted(os.listdir(ROOT)):
        topic_dir = os.path.join(ROOT, topic)
        if not os.path.isdir(topic_dir) or (only and topic not in only):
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
