def solve(nums):
    nums = sorted(nums)
    n = len(nums)
    used = [False] * n
    cur = []
    res = []

    def bt():
        if len(cur) == n:
            res.append(cur[:])
            return
        for i in range(n):
            if used[i] or (i > 0 and nums[i] == nums[i - 1] and not used[i - 1]):
                continue
            used[i] = True
            cur.append(nums[i])
            bt()
            cur.pop()
            used[i] = False

    bt()
    return res
