def solve(coins, amount):
    n = len(coins)

    def ways(i, a):
        if a == 0:
            return 1
        if i == n:
            return 0
        total = 0
        k = 0
        while k * coins[i] <= a:
            total += ways(i + 1, a - k * coins[i])
            k += 1
        return total

    return ways(0, amount)
