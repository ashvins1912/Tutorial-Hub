def solve(edges):
    parent = list(range(5))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for a, c in edges:
        ra, rc = find(a), find(c)
        if ra == rc:
            return [a, c]
        parent[ra] = rc
    return []
