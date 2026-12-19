class BSTIterator:
    def __init__(self, values):
        self.rest = sorted(values)

    def next(self):
        return self.rest.pop(0) if self.rest else -1

    def hasNext(self):
        return len(self.rest) > 0
