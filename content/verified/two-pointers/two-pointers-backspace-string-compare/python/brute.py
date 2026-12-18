def clean(s):
    while '#' in s:
        i = s.index('#')
        if i == 0:
            s = s[1:]
        else:
            s = s[:i - 1] + s[i + 1:]
    return s

def solve(s, t):
    return clean(s) == clean(t)
