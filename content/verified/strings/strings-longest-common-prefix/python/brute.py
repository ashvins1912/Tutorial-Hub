def solve(strs):
    first = strs[0]
    for length in range(len(first), -1, -1):
        candidate = first[:length]
        if all(s.startswith(candidate) for s in strs):
            return candidate
    return ''
