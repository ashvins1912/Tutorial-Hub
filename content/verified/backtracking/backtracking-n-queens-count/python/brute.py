from itertools import permutations

def solve(n):
    count = 0
    for p in permutations(range(n)):
        if all(abs(p[i] - p[j]) != j - i for i in range(n) for j in range(i + 1, n)):
            count += 1
    return count
