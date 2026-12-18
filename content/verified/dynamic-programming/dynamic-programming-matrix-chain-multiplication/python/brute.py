def solve(dims):
    m = len(dims) - 1
    if m < 1:
        return 0

    def cost(i, j):
        if i == j:
            return 0
        return min(cost(i, k) + cost(k + 1, j) + dims[i] * dims[k + 1] * dims[j + 1] for k in range(i, j))

    return cost(0, m - 1)
