def solve(a, b):
    seen = set()
    n = a
    while n is not None:
        seen.add(id(n))
        n = n.next
    n = b
    while n is not None:
        if id(n) in seen:
            return n
        n = n.next
    return None
