def solve(haystack, needle):
    m = len(needle)
    fail = [0] * m   # fail[i]: length of the longest proper prefix of needle[:i+1] that is also a suffix
    k = 0
    for i in range(1, m):
        while k > 0 and needle[i] != needle[k]:
            k = fail[k - 1]
        if needle[i] == needle[k]:
            k += 1
        fail[i] = k
    k = 0
    for i, ch in enumerate(haystack):
        while k > 0 and ch != needle[k]:
            k = fail[k - 1]
        if ch == needle[k]:
            k += 1
        if k == m:
            return i - m + 1
    return -1
