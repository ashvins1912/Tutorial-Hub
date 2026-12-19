def solve(nums):
    best = 0
    mask = 0
    for bit in range(30, -1, -1):
        mask |= 1 << bit
        prefixes = {x & mask for x in nums}
        cand = best | (1 << bit)
        if any((cand ^ p) in prefixes for p in prefixes):
            best = cand
    return best
