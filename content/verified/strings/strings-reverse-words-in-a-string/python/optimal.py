def solve(s):
    out = []
    end = len(s)
    i = len(s) - 1
    while i >= -1:
        if i == -1 or s[i] == ' ':
            if end > i + 1:
                out.append(s[i + 1:end])
            end = i
        i -= 1
    return ' '.join(out)
