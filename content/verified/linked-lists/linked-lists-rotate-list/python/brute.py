def solve(head, k):
    vals = []
    while head is not None:
        vals.append(head.val)
        head = head.next
    if not vals:
        return None
    k %= len(vals)
    rotated = vals[len(vals) - k:] + vals[:len(vals) - k]
    res = None
    for v in reversed(rotated):
        res = ListNode(v, res)
    return res
