from collections import deque

def solve(root):
    if root is None:
        return True
    dq = deque([(root.left, root.right)])
    while dq:
        a, b = dq.popleft()
        if a is None and b is None:
            continue
        if a is None or b is None or a.val != b.val:
            return False
        dq.append((a.left, b.right))
        dq.append((a.right, b.left))
    return True
