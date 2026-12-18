def solve(net):
    n = len(net)
    total = 0
    tank = 0
    start = 0
    for i, x in enumerate(net):
        total += x
        tank += x
        if tank < 0:
            start = i + 1
            tank = 0
    return start if n > 0 and total >= 0 and start < n else -1
