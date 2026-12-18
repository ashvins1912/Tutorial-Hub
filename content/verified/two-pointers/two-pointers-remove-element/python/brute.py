def solve(nums, val):
    a = list(nums)
    while val in a:
        a.remove(val)
    return a
