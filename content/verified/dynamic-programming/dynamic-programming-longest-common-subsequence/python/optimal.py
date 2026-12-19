def solve(a, b):
    n = len(b)
    prev = [0] * (n + 1)
    for i in range(len(a)):
        cur = [0] * (n + 1)
        for j in range(n):
            if a[i] == b[j]:
                cur[j + 1] = prev[j] + 1
            else:
                cur[j + 1] = max(prev[j + 1], cur[j])
        prev = cur
    return prev[n]
