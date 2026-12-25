class NumArray:
    def __init__(self, nums):
        if isinstance(nums, int): nums = [nums]
        self.pref = [0] * (len(nums) + 1)
        for i, x in enumerate(nums):
            self.pref[i + 1] = self.pref[i] + x
    def sumRange(self, left, right):
        if left > right: left, right = right, left
        return self.pref[right + 1] - self.pref[left]
