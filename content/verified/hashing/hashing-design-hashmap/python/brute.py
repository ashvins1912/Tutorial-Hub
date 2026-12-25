class MyHashMap:
    def __init__(self):
        self.items = []
    def put(self, key, value):
        for i, (k, _) in enumerate(self.items):
            if k == key:
                self.items[i] = (key, value)
                return
        self.items.append((key, value))
    def get(self, key):
        for k, v in self.items:
            if k == key:
                return v
        return -1
    def remove(self, key):
        self.items = [(k, v) for k, v in self.items if k != key]
