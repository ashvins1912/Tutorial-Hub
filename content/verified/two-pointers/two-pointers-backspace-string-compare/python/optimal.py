def clean(s):
    out = []
    for ch in s:
        if ch == '#':
            if out:
                out.pop()
        else:
            out.append(ch)
    return ''.join(out)

def solve(s, t):
    return clean(s) == clean(t)
