from itertools import permutations

def solve(n, prereqs):
    for order in permutations(range(n)):
        pos = {v: i for i, v in enumerate(order)}
        if all(pos[b] < pos[a] for a, b in prereqs):
            return list(order)
    return []
