def solve(nums):
    out = list(nums)
    if not out:
        return out
    m = max(out)
    exp = 1
    while m // exp > 0:
        buckets = [[] for _ in range(10)]
        for x in out:
            buckets[(x // exp) % 10].append(x)
        out = [x for bucket in buckets for x in bucket]
        exp *= 10
    return out
