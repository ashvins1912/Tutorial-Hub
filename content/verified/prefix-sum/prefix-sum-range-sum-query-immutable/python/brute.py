class NumArray:
    def __init__(self, nums):
        if isinstance(nums, int): nums = [nums]
        self.nums = list(nums)
    def sumRange(self, left, right):
        if left > right: left, right = right, left
        return sum(self.nums[left:right + 1])
