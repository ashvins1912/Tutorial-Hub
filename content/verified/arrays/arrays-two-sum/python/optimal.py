def solve(nums, target):
    seen = {}  # value -> index of an earlier occurrence
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []
