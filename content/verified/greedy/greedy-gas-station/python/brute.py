def solve(net):
    n = len(net)
    for s in range(n):
        tank = 0
        ok = True
        for k in range(n):
            tank += net[(s + k) % n]
            if tank < 0:
                ok = False
                break
        if ok:
            return s
    return -1
