def solve(nums):
    total = sum(nums)
    if total % 2:
        return False
    n = len(nums)
    for mask in range(1 << n):
        if sum(nums[i] for i in range(n) if mask >> i & 1) == total // 2:
            return True
    return False
