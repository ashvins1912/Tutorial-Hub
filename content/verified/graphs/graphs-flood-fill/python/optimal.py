from collections import deque

def solve(image, sr, sc, color):
    orig = image[sr][sc]
    out = [row[:] for row in image]
    if orig == color:
        return out
    R, C = len(image), len(image[0])
    out[sr][sc] = color
    q = deque([(sr, sc)])
    while q:
        r, c = q.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and image[nr][nc] == orig and out[nr][nc] != color:
                out[nr][nc] = color
                q.append((nr, nc))
    return out
