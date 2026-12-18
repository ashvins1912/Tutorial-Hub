def solve(nums):
    out = []
    for v in sorted(set(nums)):
        out += [v] * min(nums.count(v), 2)
    return out
