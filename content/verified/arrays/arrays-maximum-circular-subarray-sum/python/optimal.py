def solve(nums):
    if not nums:
        return 0
    total = sum(nums)
    max_k = cur_max = nums[0]
    min_k = cur_min = nums[0]
    for x in nums[1:]:
        cur_max = max(x, cur_max + x)
        max_k = max(max_k, cur_max)
        cur_min = min(x, cur_min + x)
        min_k = min(min_k, cur_min)
    if max_k < 0:            # every value is negative: wrapping cannot help
        return max_k
    return max(max_k, total - min_k)   # wrapping = total minus the smallest non-wrapping part
