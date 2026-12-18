def solve(nums, k):
    counts = {}
    total = 0
    best = 0
    for i, x in enumerate(nums):
        counts[x] = counts.get(x, 0) + 1
        total += x
        if i >= k:
            y = nums[i - k]
            total -= y
            counts[y] -= 1
            if counts[y] == 0:
                del counts[y]
        if i >= k - 1 and len(counts) == k:
            best = max(best, total)
    return best
