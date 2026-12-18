def solve(left, right):
    if left > right:
        return 0
    shift = 0
    while left != right:
        left >>= 1
        right >>= 1
        shift += 1
    return left << shift
