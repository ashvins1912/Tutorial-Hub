from collections import deque

def solve(root):
    res = []
    if root is None:
        return res
    q = deque([root])
    left_to_right = True
    while q:
        row = []
        for _ in range(len(q)):
            node = q.popleft()
            row.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        res.append(row if left_to_right else row[::-1])
        left_to_right = not left_to_right
    return res
