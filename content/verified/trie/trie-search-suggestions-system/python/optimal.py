import bisect

def solve(products, word):
    prods = sorted(set(products))
    out = []
    for k in range(1, len(word) + 1):
        p = word[:k]
        i = bisect.bisect_left(prods, p)
        group = []
        while i < len(prods) and len(group) < 3 and prods[i].startswith(p):
            group.append(prods[i])
            i += 1
        out.append(group)
    return out
