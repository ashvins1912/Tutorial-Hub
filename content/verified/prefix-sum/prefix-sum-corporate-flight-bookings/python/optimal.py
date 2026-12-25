def solve(bookings, n):
    diff = [0] * (n + 1)
    for l, r, s in bookings:
        if l > r:
            l, r = r, l
        diff[l - 1] += s
        if r < n:
            diff[r] -= s
    ans = [0] * n
    cur = 0
    for i in range(n):
        cur += diff[i]
        ans[i] = cur
    return ans
