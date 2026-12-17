def solve(matrix):
    m, n = len(matrix), len(matrix[0])
    out = [row[:] for row in matrix]
    for i in range(m):
        for j in range(n):
            if matrix[i][j] == 0:
                for c in range(n):
                    out[i][c] = 0
                for r in range(m):
                    out[r][j] = 0
    return out
