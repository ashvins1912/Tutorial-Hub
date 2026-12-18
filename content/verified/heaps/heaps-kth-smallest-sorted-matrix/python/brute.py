def solve(matrix, k):
    flat = sorted(v for row in matrix for v in row)
    if k < 1 or k > len(flat):
        return -1
    return flat[k - 1]
