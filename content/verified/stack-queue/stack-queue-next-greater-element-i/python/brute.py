def solve(nums1, nums2):
    out = []
    for x in nums1:
        if x not in nums2:
            out.append(-1)
            continue
        i = nums2.index(x)
        ans = -1
        for y in nums2[i + 1:]:
            if y > x:
                ans = y
                break
        out.append(ans)
    return out
