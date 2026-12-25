class UndergroundSystem:
    def __init__(self):
        self.active = {}
        self.trips = []
    def checkIn(self, id, stationName, t):
        self.active[id] = (stationName, t)
    def checkOut(self, id, stationName, t):
        if id in self.active:
            st, t0 = self.active.pop(id)
            self.trips.append((st, stationName, t - t0))
    def getAverageTimeInt(self, startStation, endStation):
        vals = [dt for a, b, dt in self.trips if a == startStation and b == endStation]
        if not vals: return -1
        return sum(vals) // len(vals)
