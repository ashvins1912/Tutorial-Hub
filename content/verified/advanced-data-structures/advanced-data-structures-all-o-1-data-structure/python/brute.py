class AllOne:
    def __init__(self):
        self.cnt = {}
        self.order = {}
        self.tick = 0
    def inc(self, key):
        self.tick += 1
        self.cnt[key] = self.cnt.get(key, 0) + 1
        self.order[key] = self.tick
    def dec(self, key):
        if key not in self.cnt: return
        c = self.cnt[key] - 1
        if c == 0:
            del self.cnt[key]
            del self.order[key]
        else:
            self.tick += 1
            self.cnt[key] = c
            self.order[key] = self.tick
    def getMaxKey(self):
        if not self.cnt: return '_'
        mx = max(self.cnt.values())
        return min((k for k, v in self.cnt.items() if v == mx), key=lambda k: self.order[k])
    def getMinKey(self):
        if not self.cnt: return '_'
        mn = min(self.cnt.values())
        return min((k for k, v in self.cnt.items() if v == mn), key=lambda k: self.order[k])
