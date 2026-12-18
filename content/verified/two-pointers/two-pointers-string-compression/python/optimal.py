def solve(s):
    chars = list(s)
    n = len(s)
    w = 0
    i = 0
    while i < n:
        j = i
        while j < n and s[j] == s[i]:
            j += 1
        chars[w] = s[i]
        w += 1
        if j - i > 1:
            for d in str(j - i):
                chars[w] = d
                w += 1
        i = j
    return ''.join(chars[:w])
