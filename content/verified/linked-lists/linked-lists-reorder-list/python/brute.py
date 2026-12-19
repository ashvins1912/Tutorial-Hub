def solve(head):
    vals = []
    while head is not None:
        vals.append(head.val)
        head = head.next
    out = []
    i, j = 0, len(vals) - 1
    front = True
    while i <= j:
        if front:
            out.append(vals[i])
            i += 1
        else:
            out.append(vals[j])
            j -= 1
        front = not front
    res = None
    for v in reversed(out):
        res = ListNode(v, res)
    return res
