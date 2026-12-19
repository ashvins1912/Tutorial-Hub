def has_word(board, word):
    def ext(r, c, path):
        if len(path) == len(word):
            return ''.join(board[i][j] for i, j in path) == word
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < len(board) and 0 <= nc < len(board[nr]) and (nr, nc) not in path:
                if ext(nr, nc, path + [(nr, nc)]):
                    return True
        return False

    return any(ext(r, c, [(r, c)]) for r in range(len(board)) for c in range(len(board[r])))


def solve(board, words):
    return sorted({w for w in words if has_word(board, w)})
