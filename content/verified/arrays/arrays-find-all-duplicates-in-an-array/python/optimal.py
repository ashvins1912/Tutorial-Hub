def solve(nums):
    marks = list(nums)  # work on a copy; the input must not change
    result = []
    for x in nums:
        idx = abs(x) - 1
        if marks[idx] < 0:          # already marked: this is the second occurrence
            result.append(abs(x))
        else:
            marks[idx] = -marks[idx]
    return sorted(result)
