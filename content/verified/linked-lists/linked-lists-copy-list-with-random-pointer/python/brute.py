def solve(head):
    mp = {}

    def clone(n):
        if n is None:
            return None
        if id(n) in mp:
            return mp[id(n)]
        c = RandomNode(n.val)
        mp[id(n)] = c
        c.next = clone(n.next)
        c.random = clone(n.random)
        return c

    return clone(head)
