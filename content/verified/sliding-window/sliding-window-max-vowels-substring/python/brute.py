def solve(s, k):
    windows = [sum(c in 'aeiou' for c in s[i:i + k]) for i in range(len(s) - k + 1)]
    return max(windows) if windows else 0
