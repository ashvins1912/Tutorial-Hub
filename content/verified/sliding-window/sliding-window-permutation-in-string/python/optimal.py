from collections import Counter

def solve(s1, s2):
    m = len(s1)
    if m > len(s2):
        return False
    need = Counter(s1)
    win = Counter(s2[:m])
    if win == need:
        return True
    for i in range(m, len(s2)):
        win[s2[i]] += 1
        left = s2[i - m]
        win[left] -= 1
        if win[left] == 0:
            del win[left]
        if win == need:
            return True
    return False
