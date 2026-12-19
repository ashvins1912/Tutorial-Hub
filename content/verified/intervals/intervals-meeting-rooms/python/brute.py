def solve(iv):
    for i in range(len(iv)):
        for j in range(i + 1, len(iv)):
            a, c = iv[i], iv[j]
            if a[0] < c[1] and c[0] < a[1]:
                return False
    return True
