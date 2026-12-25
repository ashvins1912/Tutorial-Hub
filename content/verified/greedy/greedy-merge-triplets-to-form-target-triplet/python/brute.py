def solve(triplets, target):
    tx, ty, tz = target
    valid = [t for t in triplets if t[0] <= tx and t[1] <= ty and t[2] <= tz]
    states = set()
    for a, b, c in valid:
        nxt = set(states)
        nxt.add((a, b, c))
        for x, y, z in states:
            nxt.add((max(x, a), max(y, b), max(z, c)))
        states = nxt
    return (tx, ty, tz) in states
