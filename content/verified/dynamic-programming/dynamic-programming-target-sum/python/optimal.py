from collections import defaultdict

def solve(nums, target):
    ways = {0: 1}
    for x in nums:
        nxt = defaultdict(int)
        for s, c in ways.items():
            nxt[s + x] += c
            nxt[s - x] += c
        ways = nxt
    return ways.get(target, 0)
