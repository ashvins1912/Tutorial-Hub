class NumArray:
    def __init__(self, nums):
        if isinstance(nums, int): nums = [nums]
        self.a = list(nums)
    def update(self, index, val):
        self.a[index] = val
    def sumRange(self, left, right):
        if left > right: left, right = right, left
        return sum(self.a[left:right + 1])
