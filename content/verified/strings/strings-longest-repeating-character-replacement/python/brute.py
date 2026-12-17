def solve(s, k):
    best = 0
    for i in range(len(s)):
        for j in range(i, len(s)):
            window = s[i:j + 1]
            most = max(window.count(c) for c in set(window))
            if len(window) - most <= k:
                best = max(best, len(window))
    return best
