def solve(nums):
    arr = list(nums)
    lo, hi = 0, len(arr) - 1
    while lo < hi:
        if arr[lo] % 2 == 0:
            lo += 1
        elif arr[hi] % 2 != 0:
            hi -= 1
        else:
            arr[lo], arr[hi] = arr[hi], arr[lo]
            lo += 1
            hi -= 1
    return arr
