def solve(adj):
    n = len(adj)
    norm_adj = [sorted(set(v % n for v in row)) for row in adj]
    clones = {}
    def dfs(u):
        if u in clones:
            return clones[u]
        clones[u] = []
        for v in norm_adj[u]:
            clones[u].append(v)
            dfs(v)
        return clones[u]
    for i in range(n):
        if i not in clones:
            dfs(i)
    return [sorted(clones[i]) for i in range(n)]
