def solve(iv, new):
    cur = [list(x) for x in iv] + [list(new[0])]
    changed = True
    while changed:
        changed = False
        for i in range(len(cur)):
            for j in range(i + 1, len(cur)):
                a, c = cur[i], cur[j]
                if a[0] <= c[1] and c[0] <= a[1]:
                    cur[i] = [min(a[0], c[0]), max(a[1], c[1])]
                    del cur[j]
                    changed = True
                    break
            if changed:
                break
    return sorted(cur)
