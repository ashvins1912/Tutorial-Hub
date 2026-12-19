from collections import deque

def solve(p, q):
    dq = deque([(p, q)])
    while dq:
        a, b = dq.popleft()
        if a is None or b is None:
            if a is not b:
                return False
            continue
        if a.val != b.val:
            return False
        dq.append((a.left, b.left))
        dq.append((a.right, b.right))
    return True
