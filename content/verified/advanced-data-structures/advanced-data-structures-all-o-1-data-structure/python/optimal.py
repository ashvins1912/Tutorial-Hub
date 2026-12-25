class _Node:
    def __init__(self, count):
        self.count = count
        self.keys = {}
        self.prev = self.next = None
class AllOne:
    def __init__(self):
        self.head = _Node(0)
        self.tail = _Node(0)
        self.head.next = self.tail
        self.tail.prev = self.head
        self.map = {}
    def _insert_after(self, node, count):
        n = _Node(count)
        n.prev = node; n.next = node.next
        node.next.prev = n; node.next = n
        return n
    def _remove(self, node):
        node.prev.next = node.next
        node.next.prev = node.prev
    def inc(self, key):
        if key not in self.map:
            nxt = self.head.next
            if nxt is self.tail or nxt.count != 1:
                nxt = self._insert_after(self.head, 1)
            nxt.keys[key] = None
            self.map[key] = nxt
            return
        cur = self.map[key]
        nxt = cur.next
        if nxt is self.tail or nxt.count != cur.count + 1:
            nxt = self._insert_after(cur, cur.count + 1)
        del cur.keys[key]
        if not cur.keys: self._remove(cur)
        nxt.keys[key] = None
        self.map[key] = nxt
    def dec(self, key):
        if key not in self.map: return
        cur = self.map[key]
        if cur.count == 1:
            del cur.keys[key]
            del self.map[key]
            if not cur.keys: self._remove(cur)
            return
        prv = cur.prev
        if prv is self.head or prv.count != cur.count - 1:
            prv = self._insert_after(cur.prev, cur.count - 1)
        del cur.keys[key]
        if not cur.keys: self._remove(cur)
        prv.keys[key] = None
        self.map[key] = prv
    def getMaxKey(self):
        if self.tail.prev is self.head: return '_'
        return next(iter(self.tail.prev.keys))
    def getMinKey(self):
        if self.head.next is self.tail: return '_'
        return next(iter(self.head.next.keys))
