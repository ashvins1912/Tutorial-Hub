def solve(s, words):
    def go(i):
        if i == len(s):
            return True
        return any(s.startswith(w, i) and go(i + len(w)) for w in words)
    return go(0)
