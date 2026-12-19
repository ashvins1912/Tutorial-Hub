def solve(lists):
    vals = []
    for head in lists:
        node = head
        while node is not None:
            vals.append(node.val)
            node = node.next
    vals.sort()
    dummy = ListNode(0)
    cur = dummy
    for v in vals:
        cur.next = ListNode(v)
        cur = cur.next
    return dummy.next
