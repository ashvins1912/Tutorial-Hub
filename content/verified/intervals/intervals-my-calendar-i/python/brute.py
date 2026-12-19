class MyCalendar:
    def __init__(self):
        self.events = []

    def book(self, start, end):
        if start >= end:
            return True
        for s, e in self.events:
            if start < e and s < end:
                return False
        self.events.append((start, end))
        return True
