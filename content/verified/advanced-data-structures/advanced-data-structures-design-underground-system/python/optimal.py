class UndergroundSystem:
    def __init__(self):
        self.active = {}
        self.stats = {}
    def checkIn(self, id, stationName, t):
        self.active[id] = (stationName, t)
    def checkOut(self, id, stationName, t):
        if id in self.active:
            st, t0 = self.active.pop(id)
            key = (st, stationName)
            tot, cnt = self.stats.get(key, (0, 0))
            self.stats[key] = (tot + (t - t0), cnt + 1)
    def getAverageTimeInt(self, startStation, endStation):
        key = (startStation, endStation)
        if key not in self.stats: return -1
        tot, cnt = self.stats[key]
        return tot // cnt
