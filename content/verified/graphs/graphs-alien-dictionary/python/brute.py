from itertools import permutations

def solve(words):
    letters = sorted(set(''.join(words)))
    for perm in permutations(letters):
        pos = {c: i for i, c in enumerate(perm)}
        good = True
        for w1, w2 in zip(words, words[1:]):
            for a, b in zip(w1, w2):
                if a != b:
                    if pos[a] > pos[b]:
                        good = False
                    break
            else:
                if len(w1) > len(w2):
                    good = False
            if not good:
                break
        if good:
            return ''.join(perm)
    return ''
