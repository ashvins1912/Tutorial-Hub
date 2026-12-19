def solve(accounts):
    n = len(accounts)
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    owner = {}
    for i, acc in enumerate(accounts):
        for e in acc[1:]:
            if e not in owner:
                owner[e] = i
            else:
                ra, rb = find(i), find(owner[e])
                if ra != rb:
                    parent[max(ra, rb)] = min(ra, rb)
    comp = {}
    for i in range(n):
        comp.setdefault(find(i), []).append(i)
    out = []
    for idxs in comp.values():
        emails = set()
        for i in idxs:
            emails.update(accounts[i][1:])
        out.append([accounts[min(idxs)][0]] + sorted(emails))
    return out
