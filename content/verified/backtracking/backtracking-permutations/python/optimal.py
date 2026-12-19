def solve(nums):
    res = []
    a = list(nums)

    def bt(i):
        if i == len(a):
            res.append(a[:])
            return
        for j in range(i, len(a)):
            a[i], a[j] = a[j], a[i]
            bt(i + 1)
            a[i], a[j] = a[j], a[i]

    bt(0)
    return res
