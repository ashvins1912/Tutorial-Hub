def solve(accounts):
    groups = [({i}, set(a[1:])) for i, a in enumerate(accounts)]
    merged = True
    while merged:
        merged = False
        for x in range(len(groups)):
            for y in range(x + 1, len(groups)):
                if groups[x][1] & groups[y][1]:
                    idx = groups[x][0] | groups[y][0]
                    em = groups[x][1] | groups[y][1]
                    groups = [g for k, g in enumerate(groups) if k not in (x, y)] + [(idx, em)]
                    merged = True
                    break
            if merged:
                break
    out = []
    for idx, em in groups:
        out.append([accounts[min(idx)][0]] + sorted(em))
    return out
