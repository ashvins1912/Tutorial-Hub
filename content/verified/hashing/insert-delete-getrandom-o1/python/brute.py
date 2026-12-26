import random


class RandomizedSet:
    def __init__(self):
        self.vals = []
        self.rng = random.Random(42)

    def insert(self, val):
        if val in self.vals:
            return False
        self.vals.append(val)
        return True

    def remove(self, val):
        if val not in self.vals:
            return False
        self.vals.remove(val)
        return True

    def getRandom(self):
        if not self.vals:
            return None
        return self.rng.choice(self.vals)
