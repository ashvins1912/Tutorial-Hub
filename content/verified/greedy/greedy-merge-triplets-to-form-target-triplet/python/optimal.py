def solve(triplets, target):
    tx, ty, tz = target
    good = [False, False, False]
    for a, b, c in triplets:
        if a > tx or b > ty or c > tz:
            continue
        if a == tx: good[0] = True
        if b == ty: good[1] = True
        if c == tz: good[2] = True
    return good[0] and good[1] and good[2]
