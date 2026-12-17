def solve(s, t):
    if len(s) != len(t):
        return False
    for c in set(s) | set(t):
        if s.count(c) != t.count(c):
            return False
    return True
