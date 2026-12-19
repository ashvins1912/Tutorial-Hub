from collections import deque

def solve(root):
    if root is None:
        return None
    vals = []
    q = deque([root])
    while q:
        n = q.popleft()
        if n is None:
            vals.append('n')
            continue
        vals.append(str(n.val))
        q.append(n.left)
        q.append(n.right)
    head = TreeNode(int(vals[0]))
    parents = deque([head])
    i = 1
    while parents and i < len(vals):
        node = parents.popleft()
        t = vals[i]
        i += 1
        if t != 'n':
            node.left = TreeNode(int(t))
            parents.append(node.left)
        if i < len(vals):
            t = vals[i]
            i += 1
            if t != 'n':
                node.right = TreeNode(int(t))
                parents.append(node.right)
    return head
