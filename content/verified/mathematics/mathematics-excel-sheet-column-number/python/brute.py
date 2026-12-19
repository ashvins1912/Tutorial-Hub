def solve(s):
    total = 0
    for i, ch in enumerate(s):
        total += (ord(ch) - 64) * 26 ** (len(s) - 1 - i)
    return total
