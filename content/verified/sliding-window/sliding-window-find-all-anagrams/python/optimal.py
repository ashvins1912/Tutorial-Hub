from collections import Counter

def solve(s, p):
    m = len(p)
    if m > len(s):
        return []
    need = Counter(p)
    win = Counter()
    out = []
    for i, ch in enumerate(s):
        win[ch] += 1
        if i >= m:
            left = s[i - m]
            win[left] -= 1
            if win[left] == 0:
                del win[left]
        if i >= m - 1 and win == need:
            out.append(i - m + 1)
    return out
