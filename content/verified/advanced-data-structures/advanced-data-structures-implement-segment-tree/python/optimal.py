class SegmentTree:
    def __init__(self, nums):
        self.n = len(nums)
        self.s = [0] * (2 * self.n)
        self.m = [-10**18] * (2 * self.n)
        for i, v in enumerate(nums):
            self.s[self.n + i] = v
            self.m[self.n + i] = v
        for i in range(self.n - 1, 0, -1):
            self.s[i] = self.s[i << 1] + self.s[i << 1 | 1]
            self.m[i] = max(self.m[i << 1], self.m[i << 1 | 1])
    def update(self, idx, val):
        i = self.n + idx
        self.s[i] = self.m[i] = val
        i >>= 1
        while i:
            self.s[i] = self.s[i << 1] + self.s[i << 1 | 1]
            self.m[i] = max(self.m[i << 1], self.m[i << 1 | 1])
            i >>= 1
    def rangeSum(self, l, r):
        if l > r: l, r = r, l
        l += self.n; r += self.n; ans = 0
        while l <= r:
            if l & 1: ans += self.s[l]; l += 1
            if not (r & 1): ans += self.s[r]; r -= 1
            l >>= 1; r >>= 1
        return ans
    def rangeMax(self, l, r):
        if l > r: l, r = r, l
        l += self.n; r += self.n; ans = -10**18
        while l <= r:
            if l & 1: ans = max(ans, self.m[l]); l += 1
            if not (r & 1): ans = max(ans, self.m[r]); r -= 1
            l >>= 1; r >>= 1
        return ans
