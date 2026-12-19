def solve(heights):
    R, C = len(heights), len(heights[0])

    def reaches(r, c):
        seen = {(r, c)}
        stack = [(r, c)]
        pac = atl = False
        while stack:
            x, y = stack.pop()
            if x == 0 or y == 0:
                pac = True
            if x == R - 1 or y == C - 1:
                atl = True
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < R and 0 <= ny < C and (nx, ny) not in seen and heights[nx][ny] <= heights[x][y]:
                    seen.add((nx, ny))
                    stack.append((nx, ny))
        return pac and atl

    return [[r, c] for r in range(R) for c in range(C) if reaches(r, c)]
