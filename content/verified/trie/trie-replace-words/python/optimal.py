def solve(roots, sentence):
    trie = {}
    for r in roots:
        node = trie
        for ch in r:
            node = node.setdefault(ch, {})
        node['$'] = True
    out = []
    for w in sentence.split(' '):
        node = trie
        found = w
        for i, ch in enumerate(w):
            if ch not in node:
                break
            node = node[ch]
            if '$' in node:
                found = w[:i + 1]
                break
        out.append(found)
    return ' '.join(out)
