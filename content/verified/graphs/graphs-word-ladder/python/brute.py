from collections import deque

def one_diff(a, c):
    return len(a) == len(c) and sum(x != y for x, y in zip(a, c)) == 1

def solve(begin, end, words):
    if end not in words:
        return 0
    nodes = set(words) | {begin}
    dist = {begin: 1}
    q = deque([begin])
    while q:
        w = q.popleft()
        if w == end:
            return dist[w]
        for x in nodes:
            if x not in dist and one_diff(w, x):
                dist[x] = dist[w] + 1
                q.append(x)
    return 0
