def solve(head, k):
    vals = []
    while head is not None:
        vals.append(head.val)
        head = head.next
    out = []
    n = len(vals)
    i = 0
    while i < n:
        if i + k <= n:
            out.extend(vals[i:i + k][::-1])
        else:
            out.extend(vals[i:])
            break
        i += k
    res = None
    for v in reversed(out):
        res = ListNode(v, res)
    return res
