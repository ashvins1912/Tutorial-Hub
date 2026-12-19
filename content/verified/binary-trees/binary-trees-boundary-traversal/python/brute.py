def is_leaf(n):
    return n.left is None and n.right is None


def all_nodes(n):
    return [] if n is None else [n] + all_nodes(n.left) + all_nodes(n.right)


def solve(root):
    if root is None:
        return []
    if is_leaf(root):
        return [root.val]
    res = [root.val]
    n = root.left
    while n is not None:
        if not is_leaf(n):
            res.append(n.val)
        n = n.left if n.left is not None else n.right
    res.extend(x.val for x in all_nodes(root) if is_leaf(x))
    right = []
    n = root.right
    while n is not None:
        if not is_leaf(n):
            right.append(n.val)
        n = n.right if n.right is not None else n.left
    return res + right[::-1]
