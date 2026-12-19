def solve(nums, g):
    from collections import Counter
    c = Counter(nums)
    for x in sorted(c):
        k = c[x]
        if k <= 0:
            continue
        for d in range(g):
            if c[x + d] < k:
                return False
            c[x + d] -= k
    return True
