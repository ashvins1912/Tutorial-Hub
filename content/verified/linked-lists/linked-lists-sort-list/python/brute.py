def solve(head):
    vals = []
    while head is not None:
        vals.append(head.val)
        head = head.next
    res = None
    for v in sorted(vals, reverse=True):
        res = ListNode(v, res)
    return res
