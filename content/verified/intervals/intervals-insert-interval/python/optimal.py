def solve(iv, new):
    res = []
    s, e = new[0]
    i = 0
    n = len(iv)
    while i < n and iv[i][1] < s:
        res.append(list(iv[i]))
        i += 1
    while i < n and iv[i][0] <= e:
        s = min(s, iv[i][0])
        e = max(e, iv[i][1])
        i += 1
    res.append([s, e])
    while i < n:
        res.append(list(iv[i]))
        i += 1
    return res
