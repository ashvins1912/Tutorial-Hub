def solve(matrix):
    m, n = len(matrix), len(matrix[0])
    zero_rows = [False] * m
    zero_cols = [False] * n
    for i in range(m):
        for j in range(n):
            if matrix[i][j] == 0:
                zero_rows[i] = True
                zero_cols[j] = True
    out = [row[:] for row in matrix]
    for i in range(m):
        for j in range(n):
            if zero_rows[i] or zero_cols[j]:
                out[i][j] = 0
    return out
