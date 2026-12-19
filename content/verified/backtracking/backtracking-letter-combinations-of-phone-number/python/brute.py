from itertools import product

KEYS = {'2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl', '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz'}


def solve(digits):
    if not digits:
        return []
    return [''.join(p) for p in product(*[KEYS[d] for d in digits])]
