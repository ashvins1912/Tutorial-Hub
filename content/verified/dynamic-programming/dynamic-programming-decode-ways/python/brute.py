def solve(s):
    n = len(s)

    def go(i):
        if i == n:
            return 1
        if s[i] == '0':
            return 0
        total = go(i + 1)
        if i + 1 < n and 10 <= int(s[i:i + 2]) <= 26:
            total += go(i + 2)
        return total

    return go(0)
