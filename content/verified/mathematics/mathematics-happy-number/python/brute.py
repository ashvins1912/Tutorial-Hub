def sq(n):
    return sum(int(d) ** 2 for d in str(n))

def solve(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sq(n)
    return n == 1
