import heapq

class MedianFinder:
    def __init__(self):
        self.low = []   # max-heap, stored negated
        self.high = []  # min-heap

    def addNum(self, num):
        heapq.heappush(self.low, -num)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def findMedian(self):
        if not self.low:
            return -1000
        if len(self.low) > len(self.high):
            return -2 * self.low[0]
        return -self.low[0] + self.high[0]
