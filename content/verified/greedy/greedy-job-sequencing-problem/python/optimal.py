def solve(jobs):
    if not jobs:
        return 0
    max_d = max(d for d, _ in jobs)
    parent = list(range(max_d + 1))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    total = 0
    for d, p in sorted(jobs, key=lambda j: -j[1]):
        slot = find(d)
        if slot > 0:
            total += p
            parent[slot] = find(slot - 1)
    return total
