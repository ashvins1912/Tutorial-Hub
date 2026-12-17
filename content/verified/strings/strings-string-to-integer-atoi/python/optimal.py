def solve(s):
    i, n = 0, len(s)
    while i < n and s[i] == ' ':
        i += 1
    sign = 1
    if i < n and s[i] in '+-':
        sign = -1 if s[i] == '-' else 1
        i += 1
    value = 0
    while i < n and '0' <= s[i] <= '9':
        value = min(value * 10 + (ord(s[i]) - ord('0')), 10 ** 10)  # stop growing once far past the limit
        i += 1
    value *= sign
    return max(-2147483648, min(2147483647, value))
