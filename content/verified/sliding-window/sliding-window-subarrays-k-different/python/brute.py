def solve(nums, k):
    if k <= 0:
        return 0
    return sum(1 for i in range(len(nums)) for j in range(i, len(nums)) if len(set(nums[i:j + 1])) == k)
