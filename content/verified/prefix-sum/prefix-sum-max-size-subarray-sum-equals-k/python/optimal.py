def solve(nums, k):
    seen = {0: -1}
    s = 0
    best = 0
    for i, x in enumerate(nums):
        s += x
        if s - k in seen:
            best = max(best, i - seen[s - k])
        if s not in seen:
            seen[s] = i
    return best
