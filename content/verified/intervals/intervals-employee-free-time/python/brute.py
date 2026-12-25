def solve(intervals):
    if not intervals:
        return []
    lo = min(a for a, _ in intervals)
    hi = max(b for _, b in intervals)
    busy = [False] * (hi - lo)
    for a, b in intervals:
        for t in range(a, b):
            busy[t - lo] = True
    out = []
    i = 0
    while i < len(busy):
        if not busy[i]:
            j = i
            while j < len(busy) and not busy[j]:
                j += 1
            out.append([lo + i, lo + j])
            i = j
        else:
            i += 1
    return out
