def solve(pattern, words):
    if len(pattern) != len(words):
        return False
    m1 = {}
    m2 = {}
    for c, w in zip(pattern, words):
        if c in m1 and m1[c] != w:
            return False
        if w in m2 and m2[w] != c:
            return False
        m1[c] = w
        m2[w] = c
    return True
