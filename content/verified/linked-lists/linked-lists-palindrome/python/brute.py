def solve(head):
    vals = []
    while head is not None:
        vals.append(head.val)
        head = head.next
    return vals == vals[::-1]
