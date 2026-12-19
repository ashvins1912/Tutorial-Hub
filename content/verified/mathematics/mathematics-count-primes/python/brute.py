def solve(n):
    count = 0
    for v in range(2, n):
        if all(v % d for d in range(2, v)):
            count += 1
    return count
