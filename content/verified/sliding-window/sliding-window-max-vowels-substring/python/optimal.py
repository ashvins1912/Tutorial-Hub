def solve(s, k):
    if k > len(s):
        return 0
    cur = sum(c in 'aeiou' for c in s[:k])
    best = cur
    for i in range(k, len(s)):
        cur += (s[i] in 'aeiou') - (s[i - k] in 'aeiou')
        best = max(best, cur)
    return best
