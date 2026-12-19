class MinStack:
    def __init__(self):
        self.s = []
        self.mins = []

    def push(self, x):
        self.s.append(x)
        self.mins.append(min(x, self.mins[-1]) if self.mins else x)

    def pop(self):
        if self.s:
            self.s.pop()
            self.mins.pop()

    def top(self):
        return self.s[-1] if self.s else -1

    def getMin(self):
        return self.mins[-1] if self.mins else -1
