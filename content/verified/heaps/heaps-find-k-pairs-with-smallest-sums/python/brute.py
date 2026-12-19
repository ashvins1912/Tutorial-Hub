def solve(nums1, nums2, k):
    pairs = [[u, v] for u in nums1 for v in nums2]
    pairs.sort(key=lambda p: p[0] + p[1])
    return pairs[:k]
