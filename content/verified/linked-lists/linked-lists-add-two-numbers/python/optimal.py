def solve(a, b):
    dummy = ListNode(0)
    tail = dummy
    carry = 0
    while a is not None or b is not None or carry:
        s = carry
        if a is not None:
            s += a.val
            a = a.next
        if b is not None:
            s += b.val
            b = b.next
        carry, d = divmod(s, 10)
        tail.next = ListNode(d)
        tail = tail.next
    return dummy.next
