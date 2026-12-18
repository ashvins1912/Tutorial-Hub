def solve(s):
    n = 0
    for ch in s:
        n = n * 26 + (ord(ch) - 64)
    return n
