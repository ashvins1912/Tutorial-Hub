def solve(nums):
    n = len(nums)
    if n == 0:
        return True
    seen = {0}
    frontier = [0]
    for i in frontier:
        for j in range(i + 1, min(n - 1, i + nums[i]) + 1):
            if j not in seen:
                seen.add(j)
                frontier.append(j)
    return n - 1 in seen
