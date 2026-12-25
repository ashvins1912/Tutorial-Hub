class FenwickTree:
    def __init__(self, n):
        self.n = n
        self.bit = [0] * (n + 1)
    def add(self, index, delta):
        i = index + 1
        while i <= self.n:
            self.bit[i] += delta
            i += i & -i
    def prefixSum(self, index):
        s = 0; i = index + 1
        while i > 0:
            s += self.bit[i]
            i -= i & -i
        return s
    def rangeSum(self, left, right):
        if left > right: left, right = right, left
        return self.prefixSum(right) - (self.prefixSum(left - 1) if left > 0 else 0)
