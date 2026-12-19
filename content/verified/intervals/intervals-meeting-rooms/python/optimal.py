def solve(iv):
    items = sorted(iv)
    for k in range(1, len(items)):
        if items[k][0] < items[k - 1][1]:
            return False
    return True
