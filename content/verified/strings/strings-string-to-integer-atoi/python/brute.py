import re

def solve(s):
    m = re.match(r' *([+-]?[0-9]+)', s)
    if not m:
        return 0
    value = int(m.group(1))
    return max(-2147483648, min(2147483647, value))
