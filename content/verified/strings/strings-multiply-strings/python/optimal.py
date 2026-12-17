def solve(num1, num2):
    m, n = len(num1), len(num2)
    cells = [0] * (m + n)
    for i in range(m - 1, -1, -1):
        for j in range(n - 1, -1, -1):
            product = (ord(num1[i]) - ord('0')) * (ord(num2[j]) - ord('0'))
            total = product + cells[i + j + 1]
            cells[i + j + 1] = total % 10
            cells[i + j] += total // 10
    digits = ''.join(str(d) for d in cells).lstrip('0')
    return digits or '0'
