def days_needed(weights, cap):
    days, cur = 1, 0
    for w in weights:
        if cur + w > cap:
            days += 1
            cur = 0
        cur += w
    return days

def solve(weights, days):
    if not weights:
        return 0
    if days < 1:
        return -1
    for cap in range(max(weights), sum(weights) + 1):
        if days_needed(weights, cap) <= days:
            return cap
    return -1
