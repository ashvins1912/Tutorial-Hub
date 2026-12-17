def solve(s):
    changed = True
    while changed:
        changed = False
        for pair in ('()', '[]', '{}'):
            if pair in s:
                s = s.replace(pair, '')
                changed = True
    return s == ''
