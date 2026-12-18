def at_most(nums, k):
    cnt = {}
    left = 0
    res = 0
    for right, x in enumerate(nums):
        cnt[x] = cnt.get(x, 0) + 1
        while len(cnt) > k:
            y = nums[left]
            cnt[y] -= 1
            if cnt[y] == 0:
                del cnt[y]
            left += 1
        res += right - left + 1
    return res

def solve(nums, k):
    if k <= 0:
        return 0
    return at_most(nums, k) - at_most(nums, k - 1)
