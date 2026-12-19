def solve(nums):
    arr = list(nums)
    k = 0
    for i in range(len(arr)):
        if i == 0 or arr[i] != arr[k - 1]:
            arr[k] = arr[i]
            k += 1
    return arr[:k]
