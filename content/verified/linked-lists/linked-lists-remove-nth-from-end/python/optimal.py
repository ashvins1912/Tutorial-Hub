def solve(head, n):
    dummy = ListNode(0, head)
    fast = dummy
    for _ in range(n):
        if fast.next is None:
            return head
        fast = fast.next
    slow = dummy
    while fast.next is not None:
        fast = fast.next
        slow = slow.next
    slow.next = slow.next.next
    return dummy.next
