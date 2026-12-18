def solve(n):
    zeros = 0
    for i in range(1, n + 1):
        x = i
        while x % 5 == 0:
            zeros += 1
            x //= 5
    return zeros
