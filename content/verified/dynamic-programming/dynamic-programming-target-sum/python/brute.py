def solve(nums, target):
    n = len(nums)
    count = 0
    for mask in range(1 << n):
        total = sum(-x if mask >> i & 1 else x for i, x in enumerate(nums))
        if total == target:
            count += 1
    return count
