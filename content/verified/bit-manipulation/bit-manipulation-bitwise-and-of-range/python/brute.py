def solve(left, right):
    if left > right:
        return 0
    r = left
    for v in range(left + 1, right + 1):
        r &= v
    return r
