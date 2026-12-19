def solve(nums1, nums2):
    nxt = {}
    stack = []
    for y in nums2:
        while stack and stack[-1] < y:
            nxt[stack.pop()] = y
        stack.append(y)
    return [nxt.get(x, -1) for x in nums1]
