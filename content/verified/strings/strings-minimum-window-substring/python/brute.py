def solve(s, t):
    best = None
    for i in range(len(s)):
        for j in range(i + 1, len(s) + 1):
            window = s[i:j]
            if all(window.count(c) >= t.count(c) for c in set(t)):
                if best is None or len(window) < len(best):
                    best = window   # strictly shorter only, so the earliest start wins ties
    return best if best is not None else ''
