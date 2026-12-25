def solve(nums, target):
    n = len(nums)
    seen = set()
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                for l in range(k + 1, n):
                    if nums[i] + nums[j] + nums[k] + nums[l] == target:
                        seen.add(tuple(sorted((nums[i], nums[j], nums[k], nums[l]))))
    return [list(t) for t in sorted(seen)]
