from collections import Counter

def solve(tasks, n):
    if not tasks:
        return 0
    cnt = Counter(tasks)
    maxf = max(cnt.values())
    maxc = sum(1 for v in cnt.values() if v == maxf)
    return max(len(tasks), (maxf - 1) * (n + 1) + maxc)
