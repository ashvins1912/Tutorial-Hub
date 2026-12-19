def solve(nums):
    n = len(nums)
    if n <= 1:
        return 0
    dist = [-1] * n
    dist[0] = 0
    frontier = [0]
    for i in frontier:
        for j in range(i + 1, min(n - 1, i + nums[i]) + 1):
            if dist[j] == -1:
                dist[j] = dist[i] + 1
                frontier.append(j)
    return dist[n - 1]
