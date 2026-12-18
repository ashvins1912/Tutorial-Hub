from collections import Counter

def solve(tasks, n):
    rem = Counter(tasks)
    last = {}
    t = 0
    done = 0
    while done < len(tasks):
        t += 1
        cand = [c for c in rem if rem[c] > 0 and t - last.get(c, -10 ** 9) > n]
        if cand:
            c = max(cand, key=lambda c: rem[c])
            rem[c] -= 1
            last[c] = t
            done += 1
    return t
