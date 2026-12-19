def solve(head):
    if head is None:
        return None
    cur = head
    while cur is not None:
        cp = RandomNode(cur.val)
        cp.next = cur.next
        cur.next = cp
        cur = cp.next
    cur = head
    while cur is not None:
        if cur.random is not None:
            cur.next.random = cur.random.next
        cur = cur.next.next
    old = head
    newhead = head.next
    while old is not None:
        copy = old.next
        old.next = copy.next
        copy.next = old.next.next if old.next is not None else None
        old = old.next
    return newhead
