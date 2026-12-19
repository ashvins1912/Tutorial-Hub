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
    st = []
    for t in tokens:
        if t in OPS:
            b = st.pop()
            a = st.pop()
            st.append(apply_op(t, a, b))
        else:
            st.append(int(t))
    return st[-1]
