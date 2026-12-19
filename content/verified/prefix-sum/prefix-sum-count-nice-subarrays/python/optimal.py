def solve(nums, k):
    cnt = {0: 1}
    odd = 0
    ans = 0
    for x in nums:
        odd += x % 2
        ans += cnt.get(odd - k, 0)
        cnt[odd] = cnt.get(odd, 0) + 1
    return ans
