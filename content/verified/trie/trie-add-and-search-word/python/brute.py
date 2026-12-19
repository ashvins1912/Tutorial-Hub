class WordDictionary:
    def __init__(self):
        self.words = []

    def addWord(self, word):
        self.words.append(word)

    def search(self, pattern):
        for w in self.words:
            if len(w) == len(pattern) and all(p == '.' or p == c for p, c in zip(pattern, w)):
                return True
        return False
