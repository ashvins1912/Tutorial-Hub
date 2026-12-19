def solve(words):
    S = set(words)
    best = ''
    for w in words:
        if all(w[:k] in S for k in range(1, len(w) + 1)):
            if len(w) > len(best) or (len(w) == len(best) and w < best):
                best = w
    return best
