class NumArray:
    def __init__(self, nums):
        if isinstance(nums, int): nums = [nums]
        self.n = len(nums)
        self.a = [0] * self.n
        self.bit = [0] * (self.n + 1)
        for i, v in enumerate(nums):
            self.update(i, v)
    def update(self, index, val):
        delta = val - self.a[index]
        self.a[index] = val
        i = index + 1
        while i <= self.n:
            self.bit[i] += delta
            i += i & -i
    def _pref(self, i):
        s = 0
        while i > 0:
            s += self.bit[i]
            i -= i & -i
        return s
    def sumRange(self, left, right):
        if left > right: left, right = right, left
        return self._pref(right + 1) - self._pref(left)
