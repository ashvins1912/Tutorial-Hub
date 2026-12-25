def solve(jobs):
    max_d = max((d for d, _ in jobs), default=0)
    used = [False] * (max_d + 1)
    best = [0]
    def dfs(i, total):
        if i == len(jobs):
            if total > best[0]:
                best[0] = total
            return
        d, p = jobs[i]
        dfs(i + 1, total)
        for s in range(1, d + 1):
            if not used[s]:
                used[s] = True
                dfs(i + 1, total + p)
                used[s] = False
    dfs(0, 0)
    return best[0]
