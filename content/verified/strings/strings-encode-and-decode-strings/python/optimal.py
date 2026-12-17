def encode(strs):
    return ''.join(str(len(s)) + '#' + s for s in strs)

def decode(text):
    out = []
    i = 0
    while i < len(text):
        length = 0
        while text[i] != '#':        # read the decimal length digit by digit
            length = length * 10 + (ord(text[i]) - ord('0'))
            i += 1
        i += 1                       # skip '#'
        out.append(text[i:i + length])
        i += length                  # jump over the string itself
    return out

def solve(strs):
    return decode(encode(strs))
