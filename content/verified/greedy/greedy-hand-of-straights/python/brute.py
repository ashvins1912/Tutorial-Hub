def solve(nums, g):
    a = sorted(nums)
    while a:
        first = a[0]
        for k in range(g):
            if first + k not in a:
                return False
            a.remove(first + k)
    return True
