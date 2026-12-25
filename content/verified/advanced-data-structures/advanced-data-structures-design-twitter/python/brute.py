from collections import defaultdict
class Twitter:
    def __init__(self):
        self.t = 0
        self.all_tweets = []
        self.follows = defaultdict(set)
    def postTweet(self, userId, tweetId):
        self.t += 1
        self.all_tweets.append((self.t, userId, tweetId))
    def getNewsFeed(self, userId):
        allowed = self.follows[userId] | {userId}
        feed = [tid for _, u, tid in reversed(self.all_tweets) if u in allowed]
        return feed[:10]
    def follow(self, followerId, followeeId):
        if followerId != followeeId: self.follows[followerId].add(followeeId)
    def unfollow(self, followerId, followeeId):
        self.follows[followerId].discard(followeeId)
