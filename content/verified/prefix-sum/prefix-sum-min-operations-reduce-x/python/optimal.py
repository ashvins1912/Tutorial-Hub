def solve(nums, x):
    total = sum(nums)
    target = total - x
    if target < 0:
        return -1
    best = 0 if target == 0 else -1
    left = 0
    s = 0
    for right, v in enumerate(nums):
        s += v
        while s > target and left <= right:
            s -= nums[left]
            left += 1
        if s == target:
            best = max(best, right - left + 1)
    return len(nums) - best if best >= 0 else -1
