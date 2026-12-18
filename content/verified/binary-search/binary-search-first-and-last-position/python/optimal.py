def solve(nums, target):
    n = len(nums)

    def lower(v):
        lo, hi = 0, n
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] < v:
                lo = mid + 1
            else:
                hi = mid
        return lo

    def upper(v):
        lo, hi = 0, n
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] <= v:
                lo = mid + 1
            else:
                hi = mid
        return lo

    first = lower(target)
    if first == n or nums[first] != target:
        return [-1, -1]
    return [first, upper(target) - 1]
