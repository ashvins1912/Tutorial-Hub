def solve(board, words):
    trie = {}
    for w in words:
        node = trie
        for ch in w:
            node = node.setdefault(ch, {})
        node['$'] = w
    grid = [list(row) for row in board]
    found = set()

    def dfs(r, c, node):
        ch = grid[r][c]
        if ch not in node:
            return
        nxt = node[ch]
        if '$' in nxt:
            found.add(nxt['$'])
        grid[r][c] = '#'
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < len(grid) and 0 <= nc < len(grid[nr]) and grid[nr][nc] != '#':
                dfs(nr, nc, nxt)
        grid[r][c] = ch

    for r in range(len(grid)):
        for c in range(len(grid[r])):
            dfs(r, c, trie)
    return sorted(found)
