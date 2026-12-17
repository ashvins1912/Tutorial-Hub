def solve(nums, k):
    a = list(nums)
    if not a:
        return a
    for _ in range(k % len(a)):
        a.insert(0, a.pop())   # one right rotation
    return a
