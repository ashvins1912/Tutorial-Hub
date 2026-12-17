def solve(nums):
    for candidate in range(1, len(nums) + 2):
        if candidate not in nums:
            return candidate
    return -1  # unreachable: among 1..n+1 one value must be missing
