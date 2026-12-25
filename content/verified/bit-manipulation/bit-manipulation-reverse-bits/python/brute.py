def solve(n):
    bits = format(n & 0xFFFFFFFF, '032b')
    return int(bits[::-1], 2)
