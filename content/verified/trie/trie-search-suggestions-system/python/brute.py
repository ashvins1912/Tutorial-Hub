def solve(products, word):
    prods = sorted(set(products))
    out = []
    for k in range(1, len(word) + 1):
        p = word[:k]
        out.append([x for x in prods if x.startswith(p)][:3])
    return out
