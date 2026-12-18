def solve(nums, k):
    if k < 1 or k > len(nums):
        return -1
    return sorted(nums, reverse=True)[k - 1]
