def solve(arr, queries):
    out = []
    for l, r in queries:
        x = 0
        for i in range(l, r + 1):
            x ^= arr[i]
        out.append(x)
    return out
