def solve(iv):
    n = len(iv)
    best = 0
    for mask in range(1 << n):
        chosen = [iv[i] for i in range(n) if (mask >> i) & 1]
        ok = True
        for k in range(len(chosen)):
            for m in range(k + 1, len(chosen)):
                a, c = chosen[k], chosen[m]
                if a[0] < c[1] and c[0] < a[1]:
                    ok = False
        if ok:
            best = max(best, len(chosen))
    return n - best
