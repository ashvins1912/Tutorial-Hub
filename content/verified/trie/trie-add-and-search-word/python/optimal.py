class WordDictionary:
    def __init__(self):
        self.root = {}

    def addWord(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node['$'] = True

    def search(self, pattern):
        return self._dfs(self.root, pattern, 0)

    def _dfs(self, node, pattern, i):
        if i == len(pattern):
            return '$' in node
        ch = pattern[i]
        if ch == '.':
            return any(self._dfs(child, pattern, i + 1) for key, child in node.items() if key != '$')
        child = node.get(ch)
        return child is not None and self._dfs(child, pattern, i + 1)
