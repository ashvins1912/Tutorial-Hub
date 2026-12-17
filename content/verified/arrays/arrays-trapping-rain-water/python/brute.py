def solve(h):
    total = 0
    for i in range(len(h)):
        left = max(h[: i + 1])
        right = max(h[i:])
        total += min(left, right) - h[i]
    return total
