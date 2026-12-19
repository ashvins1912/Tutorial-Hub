def solve(nums):
    st = []
    for x in nums:
        alive = True
        while alive and x < 0 and st and st[-1] > 0:
            top = st[-1]
            if top < -x:
                st.pop()
            elif top == -x:
                st.pop()
                alive = False
            else:
                alive = False
        if alive:
            st.append(x)
    return st
