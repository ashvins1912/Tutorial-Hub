def solve(head):
    nodes = []
    while head is not None:
        nodes.append(head)
        head = head.next
    return nodes[len(nodes) // 2] if nodes else None
