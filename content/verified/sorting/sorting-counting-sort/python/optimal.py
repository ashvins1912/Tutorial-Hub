def solve(nums):
    m = max(nums, default=0)
    count = [0] * (m + 1)
    for x in nums:
        count[x] += 1
    out = []
    for v, c in enumerate(count):
        out.extend([v] * c)
    return out
