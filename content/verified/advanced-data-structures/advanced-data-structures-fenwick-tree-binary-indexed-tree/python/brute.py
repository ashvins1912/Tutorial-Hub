class FenwickTree:
    def __init__(self, n):
        self.a = [0] * n
    def add(self, index, delta):
        self.a[index] += delta
    def prefixSum(self, index):
        return sum(self.a[:index + 1])
    def rangeSum(self, left, right):
        if left > right: left, right = right, left
        return sum(self.a[left:right + 1])
