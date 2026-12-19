from collections import deque

def solve(heights):
    R, C = len(heights), len(heights[0])

    def climb(starts):
        seen = set(starts)
        q = deque(starts)
        while q:
            x, y = q.popleft()
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < R and 0 <= ny < C and (nx, ny) not in seen and heights[nx][ny] >= heights[x][y]:
                    seen.add((nx, ny))
                    q.append((nx, ny))
        return seen

    pac = climb(list({(r, 0) for r in range(R)} | {(0, c) for c in range(C)}))
    atl = climb(list({(r, C - 1) for r in range(R)} | {(R - 1, c) for c in range(C)}))
    return [[r, c] for r in range(R) for c in range(C) if (r, c) in pac and (r, c) in atl]
