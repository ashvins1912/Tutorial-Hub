def solve(s, p):
    m = len(p)
    return [i for i in range(len(s) - m + 1) if sorted(s[i:i + m]) == sorted(p)]
