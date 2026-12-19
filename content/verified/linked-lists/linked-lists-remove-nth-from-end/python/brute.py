def solve(head, n):
    vals = []
    while head is not None:
        vals.append(head.val)
        head = head.next
    if 1 <= n <= len(vals):
        del vals[len(vals) - n]
    res = None
    for v in reversed(vals):
        res = ListNode(v, res)
    return res
