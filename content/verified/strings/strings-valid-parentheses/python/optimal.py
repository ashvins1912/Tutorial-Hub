PAIR = {')': '(', ']': '[', '}': '{'}

def solve(s):
    stack = []
    for ch in s:
        if ch in '([{':
            stack.append(ch)
        elif not stack or stack.pop() != PAIR[ch]:
            return False
    return not stack
