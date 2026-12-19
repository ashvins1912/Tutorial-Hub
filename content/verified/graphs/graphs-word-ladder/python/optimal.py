from collections import defaultdict, deque

def solve(begin, end, words):
    if end not in words:
        return 0
    nodes = set(words) | {begin}
    buckets = defaultdict(list)
    for w in nodes:
        for i in range(len(w)):
            buckets[w[:i] + '*' + w[i + 1:]].append(w)
    dist = {begin: 1}
    q = deque([begin])
    while q:
        w = q.popleft()
        for i in range(len(w)):
            for x in buckets[w[:i] + '*' + w[i + 1:]]:
                if x not in dist:
                    dist[x] = dist[w] + 1
                    q.append(x)
    return dist.get(end, 0)
