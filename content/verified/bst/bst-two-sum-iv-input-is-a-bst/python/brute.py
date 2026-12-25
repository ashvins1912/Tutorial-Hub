def solve(root, k):
    vals = []
    def dfs(node):
        if not node:
            return
        vals.append(node.val)
        dfs(node.left)
        dfs(node.right)
    dfs(root)
    for i in range(len(vals)):
        for j in range(i + 1, len(vals)):
            if vals[i] + vals[j] == k:
                return True
    return False
