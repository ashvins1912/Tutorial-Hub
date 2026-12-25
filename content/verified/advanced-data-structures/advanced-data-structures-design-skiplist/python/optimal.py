class _Node:
    __slots__ = ('val', 'fwd')
    def __init__(self, val, level):
        self.val = val
        self.fwd = [None] * level
class Skiplist:
    MAX_LVL = 12
    def __init__(self):
        self.head = _Node(-1, self.MAX_LVL)
        self.level = 1
        self.seed = 42
    def _rand_lvl(self):
        lvl = 1
        while lvl < self.MAX_LVL:
            self.seed = (self.seed * 1103515245 + 12345) & 0x7FFFFFFF
            if (self.seed & 1) == 0: break
            lvl += 1
        return lvl
    def search(self, target):
        cur = self.head
        for i in range(self.level - 1, -1, -1):
            while cur.fwd[i] and cur.fwd[i].val < target:
                cur = cur.fwd[i]
        cur = cur.fwd[0]
        return cur is not None and cur.val == target
    def add(self, num):
        upd = [self.head] * self.MAX_LVL
        cur = self.head
        for i in range(self.level - 1, -1, -1):
            while cur.fwd[i] and cur.fwd[i].val < num:
                cur = cur.fwd[i]
            upd[i] = cur
        lvl = self._rand_lvl()
        if lvl > self.level:
            self.level = lvl
        node = _Node(num, lvl)
        for i in range(lvl):
            node.fwd[i] = upd[i].fwd[i]
            upd[i].fwd[i] = node
    def erase(self, num):
        upd = [None] * self.MAX_LVL
        cur = self.head
        for i in range(self.level - 1, -1, -1):
            while cur.fwd[i] and cur.fwd[i].val < num:
                cur = cur.fwd[i]
            upd[i] = cur
        target = cur.fwd[0]
        if target is None or target.val != num:
            return False
        for i in range(self.level):
            if upd[i].fwd[i] is not target: break
            upd[i].fwd[i] = target.fwd[i]
        while self.level > 1 and self.head.fwd[self.level - 1] is None:
            self.level -= 1
        return True
