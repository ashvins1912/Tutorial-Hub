def encode(strs):
    return ''.join(str(len(s)) + '#' + s for s in strs)

def decode(text):
    out = []
    rest = text
    while rest:
        head, rest = rest.split('#', 1)
        length = int(head)
        out.append(rest[:length])
        rest = rest[length:]
    return out

def solve(strs):
    return decode(encode(strs))
