OPS = {'+', '-', '*', '/'}

def apply_op(op, a, b):
    if op == '+':
        return a + b
    if op == '-':
        return a - b
    if op == '*':
        return a * b
    q = abs(a) // abs(b)
    return q if (a >= 0) == (b > 0) else -q

def solve(tokens):
    toks = list(tokens)
    while len(toks) > 1:
        i = next(k for k, t in enumerate(toks) if t in OPS)
        result = apply_op(toks[i], int(toks[i - 2]), int(toks[i - 1]))
        toks[i - 2:i + 1] = [str(result)]
    return int(toks[0])
