import itertools

def solve(s):
    out = []
    for ch, group in itertools.groupby(s):
        n = len(list(group))
        out.append(ch)
        if n > 1:
            out.append(str(n))
    return ''.join(out)
