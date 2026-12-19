def solve(nums):
    n = len(nums)
    if n <= 1:
        return 0
    jumps = 0
    cur_end = 0
    far = 0
    for i in range(n - 1):
        far = max(far, i + nums[i])
        if i == cur_end:
            if far <= i:
                return -1
            jumps += 1
            cur_end = far
            if cur_end >= n - 1:
                break
    return jumps if cur_end >= n - 1 else -1
