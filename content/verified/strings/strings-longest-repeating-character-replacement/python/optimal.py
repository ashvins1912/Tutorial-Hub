def solve(s, k):
    counts = {}
    left = most = best = 0
    for right, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1
        most = max(most, counts[ch])
        while (right - left + 1) - most > k:   # too many replacements needed: shrink
            counts[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best
