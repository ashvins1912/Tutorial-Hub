def solve(nums):
    n = len(nums)

    def is_peak(i):
        left = nums[i - 1] if i > 0 else float('-inf')
        right = nums[i + 1] if i < n - 1 else float('-inf')
        return nums[i] > left and nums[i] > right

    for i in range(n):
        if is_peak(i):
            return i
    return -1
