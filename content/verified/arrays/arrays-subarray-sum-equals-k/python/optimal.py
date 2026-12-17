from collections import defaultdict

def solve(nums, k):
    seen = defaultdict(int)
    seen[0] = 1          # the empty prefix
    prefix = count = 0
    for x in nums:
        prefix += x
        count += seen[prefix - k]   # earlier prefixes that complete a subarray summing to k
        seen[prefix] += 1
    return count
