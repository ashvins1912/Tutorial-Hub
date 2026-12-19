def solve(iv):
    arrows = 0
    last = float('-inf')
    for s, e in sorted(iv, key=lambda x: x[1]):
        if s > last:
            arrows += 1
            last = e
    return arrows
