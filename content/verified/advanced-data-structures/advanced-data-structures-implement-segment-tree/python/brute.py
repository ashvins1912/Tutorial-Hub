class SegmentTree:
    def __init__(self, nums):
        self.a = list(nums)
    def update(self, idx, val):
        self.a[idx] = val
    def rangeSum(self, l, r):
        if l > r: l, r = r, l
        return sum(self.a[l:r + 1])
    def rangeMax(self, l, r):
        if l > r: l, r = r, l
        return max(self.a[l:r + 1])
