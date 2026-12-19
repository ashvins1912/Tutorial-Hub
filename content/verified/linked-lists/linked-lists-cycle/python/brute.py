def solve(head):
    seen = set()
    n = head
    while n is not None:
        if id(n) in seen:
            return True
        seen.add(id(n))
        n = n.next
    return False
