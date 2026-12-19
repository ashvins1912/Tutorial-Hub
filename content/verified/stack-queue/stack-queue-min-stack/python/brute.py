class MinStack:
    def __init__(self):
        self.s = []

    def push(self, x):
        self.s.append(x)

    def pop(self):
        if self.s:
            self.s.pop()

    def top(self):
        return self.s[-1] if self.s else -1

    def getMin(self):
        return min(self.s) if self.s else -1
