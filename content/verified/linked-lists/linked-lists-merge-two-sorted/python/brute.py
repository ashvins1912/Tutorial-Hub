def solve(a, b):
    vals = []
    while a is not None:
        vals.append(a.val)
        a = a.next
    while b is not None:
        vals.append(b.val)
        b = b.next
    res = None
    for v in sorted(vals, reverse=True):
        res = ListNode(v, res)
    return res
