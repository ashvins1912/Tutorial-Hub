def value_of(head):
    total, place = 0, 1
    while head is not None:
        total += head.val * place
        place *= 10
        head = head.next
    return total


def digit_count(head):
    n = 0
    while head is not None:
        n += 1
        head = head.next
    return n


def solve(a, b):
    s = value_of(a) + value_of(b)
    length = max(digit_count(a), digit_count(b))
    if s >= 10 ** length:
        length += 1
    digits = [(s // 10 ** i) % 10 for i in range(length)]
    res = None
    for d in reversed(digits):
        res = ListNode(d, res)
    return res
