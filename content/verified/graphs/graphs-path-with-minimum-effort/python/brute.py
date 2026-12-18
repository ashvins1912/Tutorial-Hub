def solve(h):
    m = len(h)
    n = len(h[0])
    diffs = {0}
    for r in range(m):
        for c in range(n):
            if r + 1 < m:
                diffs.add(abs(h[r][c] - h[r + 1][c]))
            if c + 1 < n:
                diffs.add(abs(h[r][c] - h[r][c + 1]))
    for t in sorted(diffs):
        seen = {(0, 0)}
        stack = [(0, 0)]
        while stack:
            r, c = stack.pop()
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < m and 0 <= nc < n and (nr, nc) not in seen and abs(h[r][c] - h[nr][nc]) <= t:
                    seen.add((nr, nc))
                    stack.append((nr, nc))
        if (m - 1, n - 1) in seen:
            return t
    return 0
