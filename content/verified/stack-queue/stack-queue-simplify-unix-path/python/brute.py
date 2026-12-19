def solve(path):
    parts = [p for p in path.split('/') if p not in ('', '.')]
    while '..' in parts:
        i = parts.index('..')
        if i == 0:
            del parts[0]
        else:
            del parts[i - 1:i + 1]
    return '/' + '/'.join(parts)
