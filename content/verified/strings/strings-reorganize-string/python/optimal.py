from collections import Counter

def solve(s):
    n = len(s)
    counts = Counter(s)
    if n and max(counts.values()) > (n + 1) // 2:
        return ''                               # too many of one letter to separate
    seq = []
    for letter, _ in counts.most_common():      # most frequent letter first
        seq.extend([letter] * counts[letter])
    slots = list(range(0, n, 2)) + list(range(1, n, 2))
    out = [''] * n
    for position, letter in zip(slots, seq):
        out[position] = letter
    return ''.join(out)
