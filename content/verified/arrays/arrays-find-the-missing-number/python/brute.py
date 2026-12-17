def solve(nums):
    n = len(nums)
    for candidate in range(n + 1):
        if candidate not in nums:
            return candidate
    return -1  # unreachable for valid input
