def solve(nums, k):
    n = len(nums)
    m = min(k, n)
    total = sum(nums)
    if m == n:
        return total
    w = n - m
    cur = sum(nums[:w])
    smallest = cur
    for i in range(w, n):
        cur += nums[i] - nums[i - w]
        smallest = min(smallest, cur)
    return total - smallest
