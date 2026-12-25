def solve(a, b):
    mask = 0xFFFFFFFF
    res = 0
    carry = 0
    for i in range(32):
        x = (a >> i) & 1
        y = (b >> i) & 1
        s = x ^ y ^ carry
        carry = (x & y) | (x & carry) | (y & carry)
        if s:
            res |= (1 << i)
    res &= mask
    return res if res < 0x80000000 else res - 0x100000000
