import re

def flat(s):
    return sum(int(x) for x in re.findall(r'[+-]?\d+', s))

def solve(text):
    s = text.replace(' ', '')
    while '(' in s:
        j = s.index(')')
        i = s.rindex('(', 0, j)
        value = flat(s[i + 1:j])
        if i >= 1 and s[i - 1] == '-':
            if i - 1 == 0 or s[i - 2] == '(':
                s = s[:i - 1] + str(-value) + s[j + 1:]   # unary minus: negate the group
            else:
                sign = '+' if value <= 0 else '-'  # X - (v): v<=0 gives '+|v|', v>0 gives '-v'
                s = s[:i - 1] + sign + str(abs(value)) + s[j + 1:]
        else:
            s = s[:i] + str(value) + s[j + 1:]
    return flat(s)
