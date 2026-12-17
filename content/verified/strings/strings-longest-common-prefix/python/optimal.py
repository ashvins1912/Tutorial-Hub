def solve(strs):
    first = strs[0]
    for i in range(len(first)):
        for s in strs:
            if i >= len(s) or s[i] != first[i]:
                return first[:i]
    return first
