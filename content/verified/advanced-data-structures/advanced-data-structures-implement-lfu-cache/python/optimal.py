from collections import OrderedDict, defaultdict
class LFUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.key_to_val_freq = {}
        self.freq_to_keys = defaultdict(OrderedDict)
        self.min_freq = 0
    def _touch(self, key, new_val=None):
        val, freq = self.key_to_val_freq[key]
        if new_val is not None: val = new_val
        del self.freq_to_keys[freq][key]
        if not self.freq_to_keys[freq]:
            del self.freq_to_keys[freq]
            if self.min_freq == freq: self.min_freq += 1
        self.freq_to_keys[freq + 1][key] = None
        self.key_to_val_freq[key] = (val, freq + 1)
        return val
    def get(self, key):
        if key not in self.key_to_val_freq: return -1
        return self._touch(key)
    def put(self, key, value):
        if self.cap <= 0: return
        if key in self.key_to_val_freq:
            self._touch(key, value)
            return
        if len(self.key_to_val_freq) >= self.cap:
            evict, _ = self.freq_to_keys[self.min_freq].popitem(last=False)
            del self.key_to_val_freq[evict]
            if not self.freq_to_keys[self.min_freq]: del self.freq_to_keys[self.min_freq]
        self.key_to_val_freq[key] = (value, 1)
        self.freq_to_keys[1][key] = None
        self.min_freq = 1
