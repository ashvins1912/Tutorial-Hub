TABLE = [(1000, 'M'), (900, 'CM'), (500, 'D'), (400, 'CD'), (100, 'C'), (90, 'XC'),
         (50, 'L'), (40, 'XL'), (10, 'X'), (9, 'IX'), (5, 'V'), (4, 'IV'), (1, 'I')]

def to_roman(n):
    out = ''
    for value, symbol in TABLE:
        while n >= value:
            out += symbol
            n -= value
    return out

def solve(s):
    for n in range(1, 4000):
        if to_roman(n) == s:
            return n
    return -1
