def solve(nums):
    if not nums:
        return None
    mid = len(nums) // 2
    root = TreeNode(nums[mid])
    root.left = solve(nums[:mid])
    root.right = solve(nums[mid + 1:])
    return root
