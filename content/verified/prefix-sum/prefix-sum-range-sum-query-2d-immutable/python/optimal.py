class NumMatrix:
    def __init__(self, rows, cols, flat):
        self.p = [[0] * (cols + 1) for _ in range(rows + 1)]
        for r in range(rows):
            for c in range(cols):
                self.p[r + 1][c + 1] = (
                    flat[r * cols + c] + self.p[r][c + 1] + self.p[r + 1][c] - self.p[r][c]
                )
    def sumRegion(self, r1, c1, r2, c2):
        if r1 > r2: r1, r2 = r2, r1
        if c1 > c2: c1, c2 = c2, c1
        return self.p[r2 + 1][c2 + 1] - self.p[r1][c2 + 1] - self.p[r2 + 1][c1] + self.p[r1][c1]
