def solve(nums, k):
    count = 0
    for i in range(len(nums)):
        odd = 0
        for j in range(i, len(nums)):
            odd += nums[j] % 2
            if odd == k:
                count += 1
    return count
