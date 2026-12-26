import random


class RandomizedSet:
    def __init__(self):
        self.vals = []
        self.pos = {}
        self.rng = random.Random(42)

    def insert(self, val):
        if val in self.pos:
            return False
        self.pos[val] = len(self.vals)
        self.vals.append(val)
        return True

    def remove(self, val):
        if val not in self.pos:
            return False
        idx = self.pos.pop(val)
        last = self.vals.pop()
        if idx < len(self.vals):
            self.vals[idx] = last
            self.pos[last] = idx
        return True

    def getRandom(self):
        if not self.vals:
            return None
        return self.rng.choice(self.vals)
