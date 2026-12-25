def solve(a, b):
    mask = 0xFFFFFFFF
    a &= mask
    b &= mask
    while b != 0:
        carry = ((a & b) << 1) & mask
        a = a ^ b
        b = carry
    return a if a < 0x80000000 else a - 0x100000000
