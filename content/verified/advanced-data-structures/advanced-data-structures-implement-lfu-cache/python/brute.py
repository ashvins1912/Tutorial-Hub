class LFUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.data = {}
        self.tick = 0
    def get(self, key):
        if key not in self.data: return -1
        v, f, _ = self.data[key]
        self.tick += 1
        self.data[key] = (v, f + 1, self.tick)
        return v
    def put(self, key, value):
        if self.cap <= 0: return
        self.tick += 1
        if key in self.data:
            _, f, _ = self.data[key]
            self.data[key] = (value, f + 1, self.tick)
            return
        if len(self.data) >= self.cap:
            evict = min(self.data, key=lambda k: (self.data[k][1], self.data[k][2]))
            del self.data[evict]
        self.data[key] = (value, 1, self.tick)
