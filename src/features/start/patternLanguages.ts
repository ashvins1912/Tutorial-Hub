// Each pair uses the same input as its Python counterpart in patterns.ts.
// Build complete programs so the copy shown to learners is exactly what the tests run.
const heap = `class Heap {
  items = [];
  constructor(before) { this.before = before; }
  get size() { return this.items.length; }
  peek() { return this.items[0]; }
  push(value) {
    const a = this.items;
    let i = a.length;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (!this.before(value, a[parent])) break;
      a[i] = a[parent];
      i = parent;
    }
    a[i] = value;
  }
  pop() {
    const a = this.items;
    const root = a[0];
    const last = a.pop();
    if (!a.length) return root;
    let i = 0;
    while (2 * i + 1 < a.length) {
      let child = 2 * i + 1;
      if (child + 1 < a.length && this.before(a[child + 1], a[child])) child++;
      if (!this.before(a[child], last)) break;
      a[i] = a[child];
      i = child;
    }
    a[i] = last;
    return root;
  }
}`;

function pair(js: string, body: string, display?: string) {
  const javascript = js.includes('new Heap(') ? heap + '\n\n' + js : js;
  const java = `import java.util.*;

public class Main {
  public static void main(String[] args) {
${body
  .split('\n')
  .map((line) => '    ' + line)
  .join('\n')}
  }
}`;
  return { javascript, java, display };
}

export const translations: Record<string, ReturnType<typeof pair>> = {
  'hashmap-hashset-lookup': pair(
    `const seen = new Set();
for (const badge of [4, 7, 4]) {
  if (seen.has(badge)) {
    console.log(badge);
    break;
  }
  seen.add(badge);
}`,
    `Set<Integer> seen = new HashSet<>();
for (int badge : new int[]{4, 7, 4}) {
  if (!seen.add(badge)) {
    System.out.println(badge);
    break;
  }
}`,
  ),
  'prefix-sum-difference-array': pair(
    `const prefix = [0];
for (const x of [3, 5, 2]) {
  prefix.push(prefix.at(-1) + x);
}
console.log(prefix[3] - prefix[1]);`,
    `int[] a = {3, 5, 2};
int[] prefix = new int[a.length + 1];
for (int i = 0; i < a.length; i++) {
  prefix[i + 1] = prefix[i] + a[i];
}
System.out.println(prefix[3] - prefix[1]);`,
  ),
  'two-pointers-opposite-ends': pair(
    `const a = [1, 2, 6, 7];
let left = 0, right = a.length - 1;
while (left < right) {
  const sum = a[left] + a[right];
  if (sum === 9) {
    console.log(a[left], a[right]);
    break;
  }
  if (sum < 9) left++;
  else right--;
}`,
    `int[] a = {1, 2, 6, 7};
int left = 0, right = a.length - 1;
while (left < right) {
  int sum = a[left] + a[right];
  if (sum == 9) {
    System.out.println(a[left] + " " + a[right]);
    break;
  }
  if (sum < 9) left++;
  else right--;
}`,
  ),
  'two-pointers-same-direction': pair(
    `const a = [0, 3, 0, 5];
let write = 0;
for (const x of a) {
  if (x !== 0) a[write++] = x;
}
console.log("[" + a.slice(0, write).join(", ") + "]");`,
    `int[] a = {0, 3, 0, 5};
int write = 0;
for (int x : a) {
  if (x != 0) a[write++] = x;
}
System.out.println(Arrays.toString(Arrays.copyOf(a, write)));`,
  ),
  'fixed-sliding-window': pair(
    `const a = [2, 3, 6, 1];
let sum = a[0] + a[1], best = sum;
for (let i = 2; i < a.length; i++) {
  sum += a[i] - a[i - 2];
  best = Math.max(best, sum);
}
console.log(best);`,
    `int[] a = {2, 3, 6, 1};
int sum = a[0] + a[1], best = sum;
for (int i = 2; i < a.length; i++) {
  sum += a[i] - a[i - 2];
  best = Math.max(best, sum);
}
System.out.println(best);`,
  ),
  'dynamic-sliding-window': pair(
    `const a = [2, 1, 4, 1];
let left = 0, sum = 0, best = 0;
for (let right = 0; right < a.length; right++) {
  sum += a[right];
  while (sum > 5) sum -= a[left++];
  best = Math.max(best, right - left + 1);
}
console.log(best);`,
    `int[] a = {2, 1, 4, 1};
int left = 0, sum = 0, best = 0;
for (int right = 0; right < a.length; right++) {
  sum += a[right];
  while (sum > 5) sum -= a[left++];
  best = Math.max(best, right - left + 1);
}
System.out.println(best);`,
  ),
  'kadanes-algorithm': pair(
    `const a = [-3, 4, -1, 2];
let end = a[0], best = end;
for (const x of a.slice(1)) {
  end = Math.max(x, end + x);
  best = Math.max(best, end);
}
console.log(best);`,
    `int[] a = {-3, 4, -1, 2};
int end = a[0], best = end;
for (int i = 1; i < a.length; i++) {
  end = Math.max(a[i], end + a[i]);
  best = Math.max(best, end);
}
System.out.println(best);`,
  ),
  'cyclic-sort': pair(
    `// Requires a permutation of 1 through a.length.
const a = [3, 1, 2];
for (let i = 0; i < a.length; i++) {
  while (a[i] !== i + 1) {
    const j = a[i] - 1;
    [a[i], a[j]] = [a[j], a[i]];
  }
}
console.log("[" + a.join(", ") + "]");`,
    `// Requires a permutation of 1 through a.length.
int[] a = {3, 1, 2};
for (int i = 0; i < a.length; i++) {
  while (a[i] != i + 1) {
    int j = a[i] - 1;
    int temp = a[i];
    a[i] = a[j];
    a[j] = temp;
  }
}
System.out.println(Arrays.toString(a));`,
  ),
  'merge-intervals': pair(
    `const intervals = [[3, 6], [8, 9], [1, 4]];
const out = [];
for (const [start, end] of intervals.sort((a, b) => a[0] - b[0])) {
  const last = out.at(-1);
  if (last && start <= last[1]) last[1] = Math.max(last[1], end);
  else out.push([start, end]);
}
console.log(JSON.stringify(out).replaceAll(",", ", "));`,
    `int[][] intervals = {{3, 6}, {8, 9}, {1, 4}};
Arrays.sort(intervals, Comparator.comparingInt(pair -> pair[0]));
var out = new ArrayList<int[]>();
for (int[] pair : intervals) {
  if (!out.isEmpty() && pair[0] <= out.getLast()[1]) {
    int[] last = out.getLast();
    last[1] = Math.max(last[1], pair[1]);
  } else out.add(pair.clone());
}
System.out.println(Arrays.deepToString(out.toArray()));`,
  ),
  'matrix-traversal-simulation': pair(
    `const grid = [[1, 2, 3], [4, 5, 6]];
const path = [];
grid.forEach((row, i) => {
  path.push(...(i % 2 === 0 ? row : row.toReversed()));
});
console.log("[" + path.join(", ") + "]");`,
    `int[][] grid = {{1, 2, 3}, {4, 5, 6}};
var path = new ArrayList<Integer>();
for (int i = 0; i < grid.length; i++) {
  int[] row = grid[i];
  for (int j = 0; j < row.length; j++) {
    path.add(row[i % 2 == 0 ? j : row.length - 1 - j]);
  }
}
System.out.println(path);`,
  ),
  'fast-slow-pointers': pair(
    `const next = [1, 2, 1];
let slow = 0, fast = 0, result = "end";
while (fast !== null && next[fast] !== null) {
  slow = next[slow];
  fast = next[next[fast]];
  if (slow === fast) {
    result = "cycle";
    break;
  }
}
console.log(result);`,
    `int[] next = {1, 2, 1}; // -1 means end
int slow = 0, fast = 0;
String result = "end";
while (fast != -1 && next[fast] != -1) {
  slow = next[slow];
  fast = next[next[fast]];
  if (slow == fast) {
    result = "cycle";
    break;
  }
}
System.out.println(result);`,
  ),
  'in-place-linked-list-reversal': pair(
    `const next = [1, 2, null];
let previous = null, node = 0;
while (node !== null) {
  const following = next[node];
  next[node] = previous;
  previous = node;
  node = following;
}
console.log(previous, "[" + next.map(String).join(", ") + "]");`,
    `Integer[] next = {1, 2, null};
Integer previous = null, node = 0;
while (node != null) {
  Integer following = next[node];
  next[node] = previous;
  previous = node;
  node = following;
}
System.out.println(previous + " " + Arrays.toString(next));`,
    '2 [null, 0, 1]',
  ),
  'monotonic-stack': pair(
    `const temps = [20, 18, 21];
const pending = [], wait = Array(temps.length).fill(0);
temps.forEach((t, i) => {
  while (pending.length && temps[pending.at(-1)] < t) {
    const j = pending.pop();
    wait[j] = i - j;
  }
  pending.push(i);
});
console.log("[" + wait.join(", ") + "]");`,
    `int[] temps = {20, 18, 21};
int[] wait = new int[temps.length];
var pending = new ArrayDeque<Integer>();
for (int i = 0; i < temps.length; i++) {
  while (!pending.isEmpty() && temps[pending.peek()] < temps[i]) {
    int j = pending.pop();
    wait[j] = i - j;
  }
  pending.push(i);
}
System.out.println(Arrays.toString(wait));`,
  ),
  'monotonic-deque': pair(
    `const a = [5, 1, 4], q = [], out = [];
let head = 0;
a.forEach((x, i) => {
  while (head < q.length && q[head] <= i - 2) head++;
  while (head < q.length && a[q.at(-1)] <= x) q.pop();
  q.push(i);
  if (i >= 1) out.push(a[q[head]]);
});
console.log("[" + out.join(", ") + "]");`,
    `int[] a = {5, 1, 4};
var q = new ArrayDeque<Integer>();
var out = new ArrayList<Integer>();
for (int i = 0; i < a.length; i++) {
  while (!q.isEmpty() && q.getFirst() <= i - 2) q.removeFirst();
  while (!q.isEmpty() && a[q.getLast()] <= a[i]) q.removeLast();
  q.addLast(i);
  if (i >= 1) out.add(a[q.getFirst()]);
}
System.out.println(out);`,
  ),
  'modified-binary-search': pair(
    `const a = [4, 5, 1, 2];
let lo = 0, hi = a.length - 1;
while (lo < hi) {
  const mid = Math.floor((lo + hi) / 2);
  if (a[mid] > a[hi]) lo = mid + 1;
  else hi = mid;
}
console.log(a[lo]);`,
    `int[] a = {4, 5, 1, 2};
int lo = 0, hi = a.length - 1;
while (lo < hi) {
  int mid = lo + (hi - lo) / 2;
  if (a[mid] > a[hi]) lo = mid + 1;
  else hi = mid;
}
System.out.println(a[lo]);`,
  ),
  'binary-search-on-answer': pair(
    `const piles = [3, 6];
let lo = 1, hi = Math.max(...piles);
while (lo < hi) {
  const speed = Math.floor((lo + hi) / 2);
  let hours = 0;
  for (const p of piles) hours += Math.ceil(p / speed);
  if (hours <= 3) hi = speed;
  else lo = speed + 1;
}
console.log(lo);`,
    `int[] piles = {3, 6};
int lo = 1, hi = Arrays.stream(piles).max().orElseThrow();
while (lo < hi) {
  int speed = lo + (hi - lo) / 2;
  long hours = 0;
  for (int p : piles) hours += Math.ceilDiv(p, speed);
  if (hours <= 3) hi = speed;
  else lo = speed + 1;
}
System.out.println(lo);`,
  ),
  'top-k-elements-heap': pair(
    `const scores = new Heap((a, b) => a < b);
for (const x of [5, 2, 8]) {
  scores.push(x);
  if (scores.size > 2) scores.pop();
}
console.log(scores.peek());`,
    `var scores = new PriorityQueue<Integer>();
for (int x : new int[]{5, 2, 8}) {
  scores.add(x);
  if (scores.size() > 2) scores.remove();
}
System.out.println(scores.element());`,
  ),
  'two-heaps': pair(
    `const low = new Heap((a, b) => a > b);
const high = new Heap((a, b) => a < b);
for (const x of [5, 2, 8]) {
  low.push(x);
  high.push(low.pop());
  if (high.size > low.size) low.push(high.pop());
}
console.log(low.size > high.size ? low.peek() : (low.peek() + high.peek()) / 2);`,
    `var low = new PriorityQueue<Integer>(Comparator.reverseOrder());
var high = new PriorityQueue<Integer>();
for (int x : new int[]{5, 2, 8}) {
  low.add(x);
  high.add(low.remove());
  if (high.size() > low.size()) low.add(high.remove());
}
if (low.size() > high.size()) System.out.println(low.element());
else System.out.println(((long) low.element() + high.element()) / 2.0);`,
  ),
  'k-way-merge': pair(
    `const queues = [[1, 4], [2], [3]];
const heap = new Heap((a, b) => a.value < b.value);
const out = [];
function offer(row, i) {
  if (i < row.length) heap.push({value: row[i], row, i});
}
for (const row of queues) offer(row, 0);
while (heap.size) {
  const {value, row, i} = heap.pop();
  out.push(value);
  offer(row, i + 1);
}
console.log("[" + out.join(", ") + "]");`,
    `int[][] queues = {{1, 4}, {2}, {3}};
record Entry(int value, int[] row, int i) {}
var heap = new PriorityQueue<Entry>(Comparator.comparingInt(Entry::value));
var out = new ArrayList<Integer>();
for (int[] row : queues) {
  if (row.length > 0) heap.add(new Entry(row[0], row, 0));
}
while (!heap.isEmpty()) {
  Entry e = heap.remove();
  out.add(e.value());
  int i = e.i() + 1;
  int[] row = e.row();
  if (i < row.length) heap.add(new Entry(row[i], row, i));
}
System.out.println(out);`,
  ),
  'tree-dfs': pair(
    `const children = {A: ["B", "C"], B: ["D"]};
function visit(node) {
  console.log(node);
  for (const child of children[node] ?? []) visit(child);
}
visit("A");`,
    `var children = Map.of("A", List.of("B", "C"), "B", List.of("D"));
class Walk {
  void visit(String node) {
    System.out.println(node);
    for (String child : children.getOrDefault(node, List.of())) visit(child);
  }
}
new Walk().visit("A");`,
  ),
  'tree-bfs': pair(
    `const children = {A: ["B", "C"], B: ["D"]};
const queue = ["A"];
for (let i = 0; i < queue.length; i++) {
  const node = queue[i];
  console.log(node);
  queue.push(...(children[node] ?? []));
}`,
    `var children = Map.of("A", List.of("B", "C"), "B", List.of("D"));
var queue = new ArrayDeque<String>();
queue.add("A");
while (!queue.isEmpty()) {
  String node = queue.remove();
  System.out.println(node);
  queue.addAll(children.getOrDefault(node, List.of()));
}`,
  ),
  'trie-prefix-tree': pair(
    `const root = new Map();
for (const word of ["tea", "ten"]) {
  let node = root;
  for (const ch of word) {
    if (!node.has(ch)) node.set(ch, new Map());
    node = node.get(ch);
  }
  node.set(null, true);
}
console.log(root.get("t").get("e").has(null));`,
    `class Node {
  Map<Character, Node> children = new HashMap<>();
  boolean endsWord;
}
Node root = new Node();
for (String word : List.of("tea", "ten")) {
  Node node = root;
  for (char ch : word.toCharArray()) {
    node = node.children.computeIfAbsent(ch, key -> new Node());
  }
  node.endsWord = true;
}
System.out.println(root.children.get('t').children.get('e').endsWord);`,
    'false',
  ),
  'graph-bfs-multi-source': pair(
    `const d = [0, null, null, null, 0], queue = [0, 4];
for (let head = 0; head < queue.length; head++) {
  const i = queue[head];
  for (const j of [i - 1, i + 1]) {
    if (j >= 0 && j < d.length && d[j] === null) {
      d[j] = d[i] + 1;
      queue.push(j);
    }
  }
}
console.log("[" + d.join(", ") + "]");`,
    `int[] d = {0, -1, -1, -1, 0};
var queue = new ArrayDeque<>(List.of(0, 4));
while (!queue.isEmpty()) {
  int i = queue.remove();
  for (int j : new int[]{i - 1, i + 1}) {
    if (j >= 0 && j < d.length && d[j] == -1) {
      d[j] = d[i] + 1;
      queue.add(j);
    }
  }
}
System.out.println(Arrays.toString(d));`,
  ),
  'topological-sort': pair(
    `const after = {A: ["C"], B: ["C"], C: []};
const needed = {A: 0, B: 0, C: 0};
for (const list of Object.values(after)) {
  for (const child of list) needed[child]++;
}
const ready = Object.keys(after).filter(x => needed[x] === 0);
for (let i = 0; i < ready.length; i++) {
  for (const child of after[ready[i]]) {
    if (--needed[child] === 0) ready.push(child);
  }
}
if (ready.length !== Object.keys(after).length) throw Error("cycle");
console.log("[" + ready.join(", ") + "]");`,
    `List<String> lessons = List.of("A", "B", "C");
Map<String, List<String>> after = Map.of(
  "A", List.of("C"), "B", List.of("C"), "C", List.of());
var needed = new HashMap<String, Integer>();
for (String x : lessons) needed.put(x, 0);
for (var list : after.values()) {
  for (String child : list) needed.merge(child, 1, Integer::sum);
}
var ready = new ArrayList<String>();
for (String x : lessons) if (needed.get(x) == 0) ready.add(x);
for (int i = 0; i < ready.size(); i++) {
  for (String child : after.get(ready.get(i))) {
    if (needed.merge(child, -1, Integer::sum) == 0) ready.add(child);
  }
}
if (ready.size() != lessons.size()) throw new IllegalStateException("cycle");
System.out.println(ready);`,
    '[A, B, C]',
  ),
  'union-find-disjoint-set': pair(
    `const parent = [0, 1, 2];
function root(i) {
  while (parent[i] !== i) i = parent[i];
  return i;
}
for (const [a, b] of [[0, 1], [1, 2], [0, 2]]) {
  const x = root(a), y = root(b);
  if (x === y) {
    console.log(a, b);
    break;
  }
  parent[x] = y;
}`,
    `int[] parent = {0, 1, 2};
class Sites {
  int root(int i) {
    while (parent[i] != i) i = parent[i];
    return i;
  }
}
Sites sites = new Sites();
for (int[] pair : new int[][]{{0, 1}, {1, 2}, {0, 2}}) {
  int x = sites.root(pair[0]), y = sites.root(pair[1]);
  if (x == y) {
    System.out.println(pair[0] + " " + pair[1]);
    break;
  }
  parent[x] = y;
}`,
  ),
  'shortest-path-weighted': pair(
    `const edges = {A: [["C", 7], ["B", 2]], B: [["C", 3]]};
const dist = {A: 0};
const queue = new Heap((a, b) => a[0] < b[0]);
queue.push([0, "A"]);
while (queue.size) {
  const [cost, node] = queue.pop();
  if (cost !== dist[node]) continue;
  for (const [to, weight] of edges[node] ?? []) {
    const next = cost + weight;
    if (next < (dist[to] ?? Infinity)) {
      dist[to] = next;
      queue.push([next, to]);
    }
  }
}
console.log(dist.C);`,
    `record Step(String to, int cost) {}
var edges = Map.of("A", List.of(new Step("C", 7), new Step("B", 2)),
                   "B", List.of(new Step("C", 3)));
var dist = new HashMap<String, Integer>();
dist.put("A", 0);
var queue = new PriorityQueue<Step>(Comparator.comparingInt(Step::cost));
queue.add(new Step("A", 0));
while (!queue.isEmpty()) {
  Step current = queue.remove();
  if (current.cost() != dist.get(current.to())) continue;
  for (Step edge : edges.getOrDefault(current.to(), List.of())) {
    int next = current.cost() + edge.cost();
    if (next < dist.getOrDefault(edge.to(), Integer.MAX_VALUE)) {
      dist.put(edge.to(), next);
      queue.add(new Step(edge.to(), next));
    }
  }
}
System.out.println(dist.get("C"));`,
  ),
  backtracking: pair(
    `function extend(prefix) {
  if (prefix.length === 2) {
    console.log(prefix);
    return;
  }
  for (const ch of "AB") extend(prefix + ch);
}
extend("");`,
    `class Codes {
  void extend(String prefix) {
    if (prefix.length() == 2) {
      System.out.println(prefix);
      return;
    }
    for (char ch : "AB".toCharArray()) extend(prefix + ch);
  }
}
new Codes().extend("");`,
  ),
  'dynamic-programming': pair(
    `const best = [0];
for (let amount = 1; amount <= 6; amount++) {
  let count = Infinity;
  for (const coin of [1, 3, 4]) {
    if (coin <= amount) count = Math.min(count, 1 + best[amount - coin]);
  }
  best.push(count);
}
console.log(best[6]);`,
    `int[] best = new int[7];
for (int amount = 1; amount <= 6; amount++) {
  best[amount] = amount; // We can always pay with ones.
  for (int coin : new int[]{1, 3, 4}) {
    if (coin <= amount) {
      best[amount] = Math.min(best[amount], 1 + best[amount - coin]);
    }
  }
}
System.out.println(best[6]);`,
  ),
};
