class NumMatrix:
    def __init__(self, rows, cols, flat):
        self.g = [flat[r * cols:(r + 1) * cols] for r in range(rows)]
    def sumRegion(self, r1, c1, r2, c2):
        if r1 > r2: r1, r2 = r2, r1
        if c1 > c2: c1, c2 = c2, c1
        s = 0
        for r in range(r1, r2 + 1):
            for c in range(c1, c2 + 1):
                s += self.g[r][c]
        return s
