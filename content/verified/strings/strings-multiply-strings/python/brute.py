def add(a, b):
    i, j, carry = len(a) - 1, len(b) - 1, 0
    digits = []
    while i >= 0 or j >= 0 or carry:
        total = carry
        if i >= 0:
            total += ord(a[i]) - ord('0')
            i -= 1
        if j >= 0:
            total += ord(b[j]) - ord('0')
            j -= 1
        digits.append(chr(ord('0') + total % 10))
        carry = total // 10
    return ''.join(reversed(digits)).lstrip('0') or '0'

def solve(num1, num2):
    total = '0'
    for _ in range(int(num2)):      # num2 additions of num1
        total = add(total, num1)
    return total
