# Probabilistic data structures: trading exactness for memory and speed

Exact answers can be expensive. A set of a billion URLs, a stream of a trillion events, or a table of distinct users can exceed memory or time. Probabilistic data structures give answers that are *approximately* right, with the error and its probability bounded in advance. This guide covers five of them, with the logic behind each and Python code that is tested against an exact reference.

Every Python block tagged `# algo: <name>` is extracted and run by `scripts/verify-probabilistic-guide.py`. The tests compare each structure with an exact version and check its stated guarantee (no false negatives, no undercounting, the error bound, the sampling distribution, or agreement with a sorted set).

---

## How to think about an approximate structure

Before you use one, write down four things:

1. **What is approximated?** Membership, frequency, distinct count, a sample, or an ordered set.
2. **Which direction can it err?** A Bloom filter can say "present" when the item is absent, but never the reverse. A count-min sketch can overestimate, but never underestimate.
3. **What is the bound?** For example "the false-positive rate is at most about 1%" or "the error is within 1% of the stream length with probability 99%".
4. **What does it cost?** Memory in bits or registers, and time per operation.

Choose the size from the bound, not from intuition. The formulas below give the size for a target error.

---

## A. Bloom filter: fast membership with no false negatives

**When:** "have I seen this item?" over a large set, when a rare false positive is acceptable and a false negative is not. Typical uses: skipping a disk lookup for keys that are certainly absent, deduplicating crawled URLs, and caching checks.

**Logic build:**
1. Keep a bit array of m bits, all 0.
2. To add an item, hash it with k independent hash functions and set those k bits to 1.
3. To test an item, check its k bits. If any is 0, the item was never added, so the answer is certainly "no". If all are 1, the item was probably added. Other items may have set those same bits, so the answer is "probably yes".
4. Adding never clears a bit, so an added item always finds its own bits set. That is why there are no false negatives.
5. Sizing: with n items, k hash functions, and m bits, the false-positive rate is about (1 − e^(−kn/m))^k. The best k is about (m/n)·ln 2. For 1% error, use about 9.6 bits per item.

```python
# algo: bloom-filter
import hashlib
import math

class BloomFilter:
    """Set membership: never a false negative, occasionally a false positive."""

    def __init__(self, m_bits, k_hashes):
        self.m = m_bits
        self.k = k_hashes
        self.bits = bytearray((m_bits + 7) // 8)

    def _positions(self, item):
        # Double hashing: two base hashes generate k positions (Kirsch-Mitzenmacher).
        digest = hashlib.sha256(str(item).encode()).digest()
        h1 = int.from_bytes(digest[:8], "big")
        h2 = int.from_bytes(digest[8:16], "big") | 1  # odd, so the steps cover the table
        return [(h1 + i * h2) % self.m for i in range(self.k)]

    def add(self, item):
        for p in self._positions(item):
            self.bits[p >> 3] |= 1 << (p & 7)

    def __contains__(self, item):
        return all((self.bits[p >> 3] >> (p & 7)) & 1 for p in self._positions(item))

    @staticmethod
    def expected_false_positive_rate(n, m, k):
        return (1 - math.exp(-k * n / m)) ** k
```

**Pitfalls:** requires `m_bits > 0` and `k_hashes > 0`. Because `_positions` converts items via `str(item)`, distinct types with the same string representation (e.g., `1` and `"1"`) share the same hash. A Bloom filter cannot delete items (clearing a bit could erase another item's evidence). Use a counting Bloom filter if you need deletes. Check the false-positive rate with the formula, not by feel. Hash quality matters: the code uses SHA-256 for clear, well-spread bits.

**Complexity:** O(k) time per operation, m bits of memory regardless of how many items are stored.

---

## B. Count-min sketch: frequency estimates in fixed memory

**When:** counting how often each key appears in a huge stream (heavy hitters, trending items, rate limits), when you can accept a small overcount.

**Logic build:**
1. Keep d rows, each with w counters, and one hash function per row.
2. To count an item, add 1 to one counter in each row, at the column the row's hash gives.
3. To estimate, read the item's counter in each row and take the minimum.
4. Collisions only add to a counter, so every counter is at least the true count, and the minimum is at least the true count. That is why it never underestimates.
5. The minimum is the least-polluted row. With w = ceil(e / ε) and d = ceil(ln(1/δ)), the overcount is at most ε·N with probability at least 1 − δ, where N is the total count.

```python
# algo: count-min-sketch
import hashlib
import math

class CountMinSketch:
    """Frequency estimates that never undercount. Overcount is bounded by eps * total
    with probability at least 1 - delta."""

    def __init__(self, width, depth):
        self.w = width
        self.d = depth
        self.table = [[0] * width for _ in range(depth)]
        self.total = 0

    def _column(self, row, item):
        digest = hashlib.blake2b(f"{row}:{item}".encode(), digest_size=8).digest()
        return int.from_bytes(digest, "big") % self.w

    def add(self, item, count=1):
        self.total += count
        for r in range(self.d):
            self.table[r][self._column(r, item)] += count

    def estimate(self, item):
        return min(self.table[r][self._column(r, item)] for r in range(self.d))

    @staticmethod
    def dimensions(eps, delta):
        return math.ceil(math.e / eps), math.ceil(math.log(1 / delta))
```

**Pitfalls:** requires `count >= 0` (negative updates break the non-undercounting guarantee). The guarantee is about the error *relative to the total count N*, not the item's own count. A rare item in a busy stream can look large. Use the width and depth from `dimensions`, not arbitrary numbers.

**Complexity:** O(d) time per update and query, O(w·d) memory.

---

## C. HyperLogLog: distinct counts in a few kilobytes

**When:** counting unique visitors, distinct queries, or distinct IPs across billions of events, when a percent-level error is fine.

**Logic build:**
1. Hash every item to a uniform 64-bit value.
2. Use the first p bits to choose one of m = 2^p registers.
3. In that register, keep the largest "rank" seen: the position of the first 1-bit in the remaining bits. A rank of r is evidence that about 2^r distinct items were hashed there.
4. Combine the registers with a harmonic mean, which is robust to a few unusually large ranks. For small counts, fall back to linear counting over the empty registers.
5. The standard error is about 1.04 / sqrt(m). With p = 10 (1024 compact 1-byte/6-bit registers, about 1 KB; Python's `list` of `int` objects uses more RAM), that is about 3.3%. The asymptotic `alpha` constant shown below assumes `7 <= p < 64` (smaller `m = 16/32/64` use fixed constants `0.673/0.697/0.709`).

```python
# algo: hyperloglog
import hashlib
import math

class HyperLogLog:
    """Approximate distinct count using 2^p registers. Standard error is about 1.04 / sqrt(m)."""

    def __init__(self, p):
        self.p = p
        self.m = 1 << p
        self.registers = [0] * self.m

    def add(self, item):
        x = int.from_bytes(hashlib.blake2b(str(item).encode(), digest_size=8).digest(), "big")
        index = x >> (64 - self.p)
        rest = x & ((1 << (64 - self.p)) - 1)
        rank = (64 - self.p) - rest.bit_length() + 1  # position of the first 1-bit
        if rank > self.registers[index]:
            self.registers[index] = rank

    def estimate(self):
        m = self.m
        alpha = 0.7213 / (1 + 1.079 / m)
        harmonic = sum(2.0 ** -r for r in self.registers)
        raw = alpha * m * m / harmonic
        zeros = self.registers.count(0)
        if raw <= 2.5 * m and zeros:
            return m * math.log(m / zeros)  # linear counting for small counts
        return raw
```

**Pitfalls:** HyperLogLog counts distinct items; it cannot tell you which items. Registers merge by taking the maximum per register, so two sketches can be combined without the raw data. The estimate is only accurate when the hash is uniform, which is why the code uses a cryptographic-quality hash.

**Complexity:** O(1) per add, O(m) memory, independent of how many distinct items are counted.

---

## D. Reservoir sampling: a uniform sample from a stream of unknown length

**When:** you must keep k random items from a stream you read only once, and you do not know its length in advance (log sampling, A/B test sampling, random lines from a file).

**Logic build:**
1. Keep the first k items.
2. For item number i (0-based, i ≥ k), keep it with probability k / (i + 1). If kept, it replaces a uniformly random slot.
3. Proof sketch: after the stream ends, every item has probability exactly k / n of being in the sample. The probability of surviving every later step cancels the probability of being chosen at its own step.

```python
# algo: reservoir-sampling
import random

def reservoir_sample(stream, k, rng):
    """A uniform random sample of k items from a stream, in one pass and O(k) memory."""
    sample = []
    for i, item in enumerate(stream):
        if i < k:
            sample.append(item)
        else:
            j = rng.randint(0, i)  # uniform over 0..i
            if j < k:
                sample[j] = item
    return sample
```

**Pitfalls:** this is uniform over the whole stream. For a time-biased sample (recent items weighted more), use a different scheme. Make sure the random generator is seeded in tests, or the tests are not repeatable.

**Complexity:** O(1) per item, O(k) memory.

---

## E. Skip list: an ordered set with expected O(log n) operations

**When:** you need a sorted set that supports insert, delete, and search, and you want a simpler, lock-friendly alternative to a balanced tree (used in Redis sorted sets and in concurrent maps).

**Logic build:**
1. A sorted linked list gives O(n) search. Add "express lanes": some nodes also appear on level 2, some on level 3, and so on.
2. When inserting, give the new node a random level: each level is kept with probability 1/2, so about half the nodes are on level 2, a quarter on level 3, and so on.
3. Search starts at the top lane, moves right while the next value is smaller, then drops a lane. Each level skips about half the nodes of the one below, so the expected number of steps is O(log n).
4. Keep, for each level, the last node before the insertion point, so the new node can be linked in on every lane it reaches.

```python
# algo: skip-list
import random

class SkipList:
    """Ordered set of distinct values with expected O(log n) insert, delete and search."""

    MAX_LEVEL = 16  # supports expected O(log n) up to ~2^16 (65,536) elements before top lane saturates
    P = 0.5

    class _Node:
        __slots__ = ("value", "next")

        def __init__(self, value, level):
            self.value = value
            self.next = [None] * level

    def __init__(self, rng=None):
        self.rng = rng or random.Random(0)
        self.head = self._Node(None, self.MAX_LEVEL)
        self.level = 1
        self.size = 0

    def _random_level(self):
        level = 1
        while level < self.MAX_LEVEL and self.rng.random() < self.P:
            level += 1
        return level

    def _path(self, value):
        """update[i] is the last node before value on lane i."""
        update = [self.head] * self.MAX_LEVEL
        node = self.head
        for i in range(self.level - 1, -1, -1):
            while node.next[i] is not None and node.next[i].value < value:
                node = node.next[i]
            update[i] = node
        return update

    def insert(self, value):
        update = self._path(value)
        nxt = update[0].next[0]
        if nxt is not None and nxt.value == value:
            return False
        level = self._random_level()
        if level > self.level:
            self.level = level  # update[] already points at the head for these lanes
        node = self._Node(value, level)
        for i in range(level):
            node.next[i] = update[i].next[i]
            update[i].next[i] = node
        self.size += 1
        return True

    def delete(self, value):
        update = self._path(value)
        node = update[0].next[0]
        if node is None or node.value != value:
            return False
        for i in range(len(node.next)):
            update[i].next[i] = node.next[i]
        while self.level > 1 and self.head.next[self.level - 1] is None:
            self.level -= 1
        self.size -= 1
        return True

    def __contains__(self, value):
        node = self.head
        for i in range(self.level - 1, -1, -1):
            while node.next[i] is not None and node.next[i].value < value:
                node = node.next[i]
        node = node.next[0]
        return node is not None and node.value == value

    def to_list(self):
        out = []
        node = self.head.next[0]
        while node is not None:
            out.append(node.value)
            node = node.next[0]
        return out
```

**Pitfalls:** the random levels are what make the bounds expected, not guaranteed. Test with a seeded generator, and expect a little variation in tree shape. Deletion must unlink the node from every lane it occupies, which is why it walks `node.next`.

**Complexity:** O(log n) expected per operation, O(n) expected memory.

---

## Choosing between them

| Question | Structure | Error direction |
|---|---|---|
| Is this item in the set? | Bloom filter | False positives only |
| How often did this item occur? | Count-min sketch | Overestimates only |
| How many distinct items? | HyperLogLog | Either direction, a few percent |
| Give me a fair random sample | Reservoir sampling | Exact distribution, random subset |
| Ordered set with inserts and deletes | Skip list | Exact (the randomness is only in the shape) |

## How this guide is tested

`python3 scripts/verify-probabilistic-guide.py` runs each block and checks its guarantee on seeded inputs: no false negatives, no undercounting, the error bound, the measured false-positive rate and HyperLogLog error against their formulas, uniform reservoir inclusion frequencies, and agreement with a sorted set for random skip-list operations.

## Not covered yet

- Java versions. The verified-content harness does not yet cover stateful structures.
- Cuckoo filters, Top-K sketches, MinHash and LSH for similarity, t-digest for quantiles, and consistent hashing.
