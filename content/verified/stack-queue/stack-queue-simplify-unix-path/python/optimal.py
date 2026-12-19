def solve(path):
    st = []
    for p in path.split('/'):
        if p in ('', '.'):
            continue
        if p == '..':
            if st:
                st.pop()
        else:
            st.append(p)
    return '/' + '/'.join(st)
