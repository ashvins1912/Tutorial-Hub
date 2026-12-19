class BSTIterator:
    def __init__(self, values):
        self.vals = sorted(values)
        self.i = 0

    def next(self):
        if self.i < len(self.vals):
            self.i += 1
            return self.vals[self.i - 1]
        return -1

    def hasNext(self):
        return self.i < len(self.vals)
