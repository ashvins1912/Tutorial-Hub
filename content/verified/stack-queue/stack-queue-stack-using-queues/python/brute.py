class MyStack:
    def __init__(self):
        self.items = []

    def push(self, x):
        self.items.append(x)

    def pop(self):
        return self.items.pop() if self.items else -1

    def top(self):
        return self.items[-1] if self.items else -1

    def empty(self):
        return not self.items
