import heapq
from collections import defaultdict
class Twitter:
    def __init__(self):
        self.t = 0
        self.tweets = defaultdict(list)
        self.follows = defaultdict(set)
    def postTweet(self, userId, tweetId):
        self.t += 1
        self.tweets[userId].append((self.t, tweetId))
    def getNewsFeed(self, userId):
        users = self.follows[userId] | {userId}
        heap = []
        for u in users:
            lst = self.tweets.get(u)
            if lst:
                idx = len(lst) - 1
                ts, tid = lst[idx]
                heapq.heappush(heap, (-ts, tid, u, idx))
        res = []
        while heap and len(res) < 10:
            _, tid, u, idx = heapq.heappop(heap)
            res.append(tid)
            if idx > 0:
                ts, ntid = self.tweets[u][idx - 1]
                heapq.heappush(heap, (-ts, ntid, u, idx - 1))
        return res
    def follow(self, followerId, followeeId):
        if followerId != followeeId: self.follows[followerId].add(followeeId)
    def unfollow(self, followerId, followeeId):
        self.follows[followerId].discard(followeeId)
