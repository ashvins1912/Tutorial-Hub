def solve(intervals):
    if not intervals:
        return []
    iv = sorted(intervals, key=lambda x: (x[0], x[1]))
    out = []
    cur_end = iv[0][1]
    for s, e in iv[1:]:
        if s > cur_end:
            out.append([cur_end, s])
        if e > cur_end:
            cur_end = e
    return out
