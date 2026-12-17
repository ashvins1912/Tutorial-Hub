from collections import Counter

def solve(strs):
    groups = []
    for word in strs:
        for group in groups:
            if Counter(group[0]) == Counter(word):
                group.append(word)
                break
        else:
            groups.append([word])
    return sorted(sorted(g) for g in groups)
