def solve(h):
    n = len(h)
    st = []
    best = 0
    for i in range(n + 1):
        x = h[i] if i < n else 0
        while st and h[st[-1]] >= x:
            top = st.pop()
            left = st[-1] + 1 if st else 0
            best = max(best, h[top] * (i - left))
        st.append(i)
    return best
