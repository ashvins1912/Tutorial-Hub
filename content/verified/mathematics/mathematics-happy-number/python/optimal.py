def sq(n):
    return sum(int(d) ** 2 for d in str(n))

def solve(n):
    slow = fast = n
    while True:
        slow = sq(slow)
        fast = sq(sq(fast))
        if fast == 1 or slow == fast:
            break
    return fast == 1
