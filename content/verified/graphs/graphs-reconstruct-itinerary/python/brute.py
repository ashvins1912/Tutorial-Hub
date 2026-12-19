def solve(tickets):
    found = []

    def dfs(at, remaining, path):
        if not remaining:
            found.append(path)
            return
        for i, t in enumerate(remaining):
            if t[0] == at:
                dfs(t[1], remaining[:i] + remaining[i + 1:], path + [t[1]])

    dfs('A', list(tickets), ['A'])
    return min(found) if found else []
