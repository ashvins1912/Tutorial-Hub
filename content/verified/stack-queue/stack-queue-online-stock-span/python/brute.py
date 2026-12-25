class StockSpanner:
    def __init__(self):
        self.prices = []
    def next(self, price):
        self.prices.append(price)
        span = 0
        for p in reversed(self.prices):
            if p <= price: span += 1
            else: break
        return span
