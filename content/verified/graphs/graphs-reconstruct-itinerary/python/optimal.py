from collections import Counter, defaultdict

def solve(tickets):
    graph = defaultdict(list)
    for t in tickets:
        graph[t[0]].append(t[1])
    for k in graph:
        graph[k].sort(reverse=True)
    stack = ['A']
    route = []
    while stack:
        top = stack[-1]
        if graph[top]:
            stack.append(graph[top].pop())
        else:
            route.append(stack.pop())
    route.reverse()
    if len(route) != len(tickets) + 1:
        return []
    left = Counter(tickets)
    for a, b in zip(route, route[1:]):
        if left[a + b] == 0:
            return []
        left[a + b] -= 1
    return route
