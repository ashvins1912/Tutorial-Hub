def solve(nums, k):
    if k < 1:
        return False
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if sum(nums[i:j + 1]) % k == 0:
                return True
    return False
