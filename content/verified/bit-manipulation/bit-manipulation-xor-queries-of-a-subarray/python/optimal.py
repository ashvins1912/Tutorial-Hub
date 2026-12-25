def solve(arr, queries):
    pref = [0] * (len(arr) + 1)
    for i, x in enumerate(arr):
        pref[i + 1] = pref[i] ^ x
    return [pref[r + 1] ^ pref[l] for l, r in queries]
