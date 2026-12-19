def valid(s):
    bal = 0
    for ch in s:
        bal += 1 if ch == '(' else -1
        if bal < 0:
            return False
    return bal == 0


def solve(n):
    res = []
    for mask in range(1 << (2 * n)):
        s = ''.join('(' if ((mask >> i) & 1) == 0 else ')' for i in range(2 * n))
        if valid(s):
            res.append(s)
    return res
