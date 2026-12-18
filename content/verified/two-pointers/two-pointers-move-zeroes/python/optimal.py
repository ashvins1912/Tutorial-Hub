def solve(nums):
    arr = list(nums)
    w = 0
    for i in range(len(arr)):
        if arr[i] != 0:
            arr[w] = arr[i]
            w += 1
    for i in range(w, len(arr)):
        arr[i] = 0
    return arr
