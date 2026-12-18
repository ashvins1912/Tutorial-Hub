def solve(n, edges):
    if len(edges) != n - 1:
        return False
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for a, c in edges:
        ra, rc = find(a), find(c)
        if ra == rc:
            return False
        parent[ra] = rc
    return True
