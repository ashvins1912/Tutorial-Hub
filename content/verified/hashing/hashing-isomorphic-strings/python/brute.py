def solve(s, t):
    if len(s) != len(t):
        return False
    n = len(s)
    for i in range(n):
        for j in range(n):
            if (s[i] == s[j]) != (t[i] == t[j]):
                return False
    return True
