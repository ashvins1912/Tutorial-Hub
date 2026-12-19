from itertools import product

def solve(mat, m):
    n = len(mat)
    edges = [(i, j) for i in range(n) for j in range(i + 1, n) if mat[i][j] or mat[j][i]]
    for col in product(range(m), repeat=n):
        if all(col[i] != col[j] for i, j in edges):
            return True
    return False
