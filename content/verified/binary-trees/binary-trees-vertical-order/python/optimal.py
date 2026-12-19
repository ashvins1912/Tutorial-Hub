from collections import defaultdict, deque

def solve(root):
    if root is None:
        return []
    cols = defaultdict(list)
    q = deque([(root, 0, 0)])
    while q:
        n, c, d = q.popleft()
        cols[c].append((d, n.val))
        if n.left:
            q.append((n.left, c - 1, d + 1))
        if n.right:
            q.append((n.right, c + 1, d + 1))
    return [[v for _, v in sorted(cols[c])] for c in sorted(cols)]
