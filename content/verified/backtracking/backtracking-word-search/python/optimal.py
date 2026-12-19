def solve(board, word):
    grid = [list(row) for row in board]

    def dfs(r, c, k):
        if grid[r][c] != word[k]:
            return False
        if k == len(word) - 1:
            return True
        saved = grid[r][c]
        grid[r][c] = '#'
        found = False
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < len(grid) and 0 <= nc < len(grid[nr]) and dfs(nr, nc, k + 1):
                found = True
                break
        grid[r][c] = saved
        return found

    for r in range(len(grid)):
        for c in range(len(grid[r])):
            if dfs(r, c, 0):
                return True
    return False
