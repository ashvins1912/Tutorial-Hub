def solve(roots, sentence):
    out = []
    for w in sentence.split(' '):
        cands = [r for r in roots if w.startswith(r)]
        out.append(min(cands, key=len) if cands else w)
    return ' '.join(out)
