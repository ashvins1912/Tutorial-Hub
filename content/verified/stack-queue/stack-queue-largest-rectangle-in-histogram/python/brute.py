def solve(h):
    best = 0
    for i in range(len(h)):
        m = float('inf')
        for j in range(i, len(h)):
            m = min(m, h[j])
            best = max(best, m * (j - i + 1))
    return best
