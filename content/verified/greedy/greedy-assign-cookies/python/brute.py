def solve(greed, sizes):
    def go(i, used):
        if i == len(greed):
            return 0
        best = go(i + 1, used)
        for j, s in enumerate(sizes):
            if not (used >> j) & 1 and s >= greed[i]:
                best = max(best, 1 + go(i + 1, used | (1 << j)))
        return best
    return go(0, 0)
