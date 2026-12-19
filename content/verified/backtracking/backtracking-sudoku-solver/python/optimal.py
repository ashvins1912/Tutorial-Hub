def solve(board):
    g = [list(row) for row in board]
    rows = [set() for _ in range(9)]
    cols = [set() for _ in range(9)]
    boxes = [set() for _ in range(9)]
    empties = []
    for r in range(9):
        for c in range(9):
            ch = g[r][c]
            if ch == '.':
                empties.append((r, c))
            else:
                rows[r].add(ch)
                cols[c].add(ch)
                boxes[3 * (r // 3) + c // 3].add(ch)

    def bt(k):
        if k == len(empties):
            return True
        r, c = empties[k]
        b = 3 * (r // 3) + c // 3
        for ch in '123456789':
            if ch in rows[r] or ch in cols[c] or ch in boxes[b]:
                continue
            g[r][c] = ch
            rows[r].add(ch)
            cols[c].add(ch)
            boxes[b].add(ch)
            if bt(k + 1):
                return True
            rows[r].remove(ch)
            cols[c].remove(ch)
            boxes[b].remove(ch)
            g[r][c] = '.'
        return False

    bt(0)
    return [''.join(row) for row in g]
