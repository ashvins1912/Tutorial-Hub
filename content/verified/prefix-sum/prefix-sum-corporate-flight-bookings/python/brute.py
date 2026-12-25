def solve(bookings, n):
    ans = [0] * n
    for l, r, s in bookings:
        if l > r:
            l, r = r, l
        for i in range(l - 1, min(r, n)):
            ans[i] += s
    return ans
