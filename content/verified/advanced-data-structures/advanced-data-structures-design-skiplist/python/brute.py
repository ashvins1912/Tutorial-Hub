class Skiplist:
    def __init__(self):
        self.a = []
    def search(self, target):
        return target in self.a
    def add(self, num):
        self.a.append(num)
    def erase(self, num):
        if num in self.a:
            self.a.remove(num)
            return True
        return False
