class MyCalendarTwo:
    def __init__(self):
        self.events = []

    def book(self, start, end):
        if start >= end:
            return True
        for t in range(start, end):
            if sum(1 for s, e in self.events if s <= t < e) >= 2:
                return False
        self.events.append((start, end))
        return True
