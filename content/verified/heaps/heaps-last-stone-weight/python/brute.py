def solve(stones):
    a = list(stones)
    while len(a) > 1:
        a.sort()
        y = a.pop()
        x = a.pop()
        if y != x:
            a.append(y - x)
    return a[0] if a else 0
