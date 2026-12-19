class MyCalendarTwo:
    def __init__(self):
        self.events = []
        self.doubles = []

    def book(self, start, end):
        if start >= end:
            return True
        for s, e in self.doubles:
            if start < e and s < end:
                return False
        for s, e in self.events:
            lo, hi = max(start, s), min(end, e)
            if lo < hi:
                self.doubles.append((lo, hi))
        self.events.append((start, end))
        return True
