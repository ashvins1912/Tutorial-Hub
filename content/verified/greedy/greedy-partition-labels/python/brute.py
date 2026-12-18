def solve(s):
    n = len(s)
    if n == 0:
        return []
    best = None
    for mask in range(1 << (n - 1)):
        pid = [0] * n
        p = 0
        for i in range(n):
            pid[i] = p
            if i < n - 1 and (mask >> i) & 1:
                p += 1
        seen = {}
        ok = True
        for i, ch in enumerate(s):
            if ch in seen and seen[ch] != pid[i]:
                ok = False
                break
            seen.setdefault(ch, pid[i])
        if ok:
            cnt = {}
            for v in pid:
                cnt[v] = cnt.get(v, 0) + 1
            sizes = [cnt[k] for k in sorted(cnt)]
            if best is None or len(sizes) > len(best):
                best = sizes
    return best
