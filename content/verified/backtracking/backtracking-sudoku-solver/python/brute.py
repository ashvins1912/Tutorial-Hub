def solve(board):
    g = [list(row) for row in board]

    def ok(r, c, ch):
        for i in range(9):
            if g[r][i] == ch or g[i][c] == ch:
                return False
        br, bc = 3 * (r // 3), 3 * (c // 3)
        for i in range(br, br + 3):
            for j in range(bc, bc + 3):
                if g[i][j] == ch:
                    return False
        return True

    def bt():
        for r in range(9):
            for c in range(9):
                if g[r][c] == '.':
                    for ch in '123456789':
                        if ok(r, c, ch):
                            g[r][c] = ch
                            if bt():
                                return True
                            g[r][c] = '.'
                    return False
        return True

    bt()
    return [''.join(row) for row in g]
