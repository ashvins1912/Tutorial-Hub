from itertools import permutations

def solve(s):
    for arrangement in permutations(s):
        if all(arrangement[i] != arrangement[i + 1] for i in range(len(arrangement) - 1)):
            return ''.join(arrangement)
    return ''
