def solve(image, sr, sc, color):
    orig = image[sr][sc]
    R, C = len(image), len(image[0])
    reached = {(sr, sc)}
    changed = True
    while changed:
        changed = False
        for r in range(R):
            for c in range(C):
                if (r, c) in reached or image[r][c] != orig:
                    continue
                if any((r + dr, c + dc) in reached for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    reached.add((r, c))
                    changed = True
    out = [row[:] for row in image]
    for r, c in reached:
        out[r][c] = color
    return out
