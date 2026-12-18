def solve(nums, target):
    best = 0
    for i in range(len(nums)):
        for j in range(i + 1, len(nums) + 1):
            if sum(nums[i:j]) >= target:
                length = j - i
                if best == 0 or length < best:
                    best = length
    return best
