import type { TopView } from '../../store/usePatternForgeStore';
import type { LearningReference } from '../../../shared/unifiedLearningContract';

type Guide = LearningReference & { primer: string; example: string };
function guide(primer: string, example: string, title: string, url: string, focus: string): Guide {
  return { primer, example, title, url, guide: focus };
}
const princeton = 'https://algs4.cs.princeton.edu/';
const cp = 'https://cp-algorithms.com/';
const python = 'https://docs.python.org/3.12/';
const stack = princeton + '13stacks/';
const hash = princeton + '34hash/';

export const dsaGuides: Record<string, Guide> = {
  foundation: guide(
    'loops',
    'Count checks before naming a growth rate. Finding 9 in [2, 4, 9] takes three comparisons in order. A missing target also takes three. Doubling the list doubles the maximum count.',
    'Princeton · Analysis of algorithms',
    princeton + '14analysis/',
    'Compare running time with the number of operations.',
  ),
  arrays: guide(
    'collections',
    'Insert B in [A, C, D]. Move D right, move C right, then write B. Direct access is cheap but preserving order can require many moves.',
    'Python · More on lists',
    python + 'tutorial/datastructures.html#more-on-lists',
    'Compare insert and append with a three-item list.',
  ),
  'linked-list': guide(
    'memory',
    'In A → C, insert B by setting B.next to C before setting A.next to B. Reversing the assignments without saving C can lose the rest of the chain.',
    'Princeton · Linked lists',
    stack,
    'Follow the diagrams for inserting nodes. Separate finding a position from changing links.',
  ),
  strings: guide(
    'bits',
    'To check level, compare l with l, then e with e. The middle letter matches itself. Decide whether spaces, case and combined characters matter before comparing.',
    'Python · Text',
    python + 'tutorial/introduction.html#text',
    'Compare indexing, slicing and immutability.',
  ),
  'stacks-queues': guide(
    'collections',
    'Add A then B. A stack returns B first, like removing a plate from a pile. A queue returns A first, like serving a waiting customer.',
    'Princeton · Stacks and queues',
    stack,
    'Compare the removal order in both examples.',
  ),
  'binary-search': guide(
    'binary',
    'In [1, 5, 8], search for 4. Five is too large. One is too small. No candidate remains even though 4 lies between the smallest and largest values.',
    'CP-Algorithms · Binary search',
    cp + 'num_methods/binary_search.html',
    'Compare finding an exact match with finding an insertion position.',
  ),
  'two-pointers-window': guide(
    'loops',
    'For [2, 5, 4], the first pair totals 7. Slide one place by subtracting 2 and adding 4. You get 9 without adding 5 again.',
    'Python · Moving average',
    python + 'library/collections.html#deque-recipes',
    'Trace how the moving average example adds an item and drops the oldest.',
  ),
  'binary-tree': guide(
    'recursion',
    'Draw A with children B and C. Visit the parent before both children to get A B C. Visit it between the children for B A C. Empty children stop recursion.',
    'Princeton · Tree traversal',
    princeton + '32bst/',
    'Trace the recursive calls. The traversal also works on trees without sorted keys.',
  ),
  bst: guide(
    'binary',
    'A search tree with root 5, left child 2 and right child 8 needs two checks to find 8. A chain 2 → 5 → 8 needs three. Height controls search time.',
    'Princeton · Binary search trees',
    princeton + '32bst/',
    'Check how insertion order changes tree shape.',
  ),
  heap: guide(
    'collections',
    'For a minimum heap with root 2 and children 8 and 3, remove 2 and move the last item 3 to the root. The smallest value is first, but siblings need no relative ordering.',
    'Python · Heap queue',
    python + 'library/heapq.html',
    'Try heappush followed by heappop and inspect the root.',
  ),
  backtracking: guide(
    'recursion',
    'To arrange A and B, choose A then B to get AB. Undo both choices. Start with B to get BA. Undoing a choice restores the starting state for its sibling.',
    'Stanford CS106B · Recursive backtracking',
    'https://web.stanford.edu/class/archive/cs/cs106b/cs106b.1206/lectures/backtracking1/',
    'Draw the choices as branches and mark where a choice is undone.',
  ),
  greedy: guide(
    'loops',
    'For coins 1, 3 and 4 and amount 6, taking 4 first needs two more coins. Taking 3 twice is better. A tempting local choice needs a proof.',
    'Princeton · Minimum spanning trees',
    princeton + '43mst/',
    'Study the cut property as an example of a safe greedy choice.',
  ),
  'dynamic-programming': guide(
    'recursion',
    'Count ways up three steps taking one or two at a time. One way reaches 0, one reaches 1, two reach 2. The last jump comes from 1 or 2, giving three ways.',
    'CP-Algorithms · Dynamic programming',
    cp + 'dynamic_programming/intro-to-dp.html',
    'Compare saving repeated recursive results with filling a table from small cases.',
  ),
  graphs: guide(
    'collections',
    'A connects to B and C. Both lead to D. In a breadth-first search, mark D when you first queue it. The second route then avoids adding D twice.',
    'Princeton · Undirected graphs',
    princeton + '41graph/',
    'Use breadth-first search to count edges on a shortest path in an unweighted graph.',
  ),
  'two-dimensional-arrays': guide(
    'collections',
    'For [[1, 2], [3, 4]], row 1 is [3, 4]. Position 0 in that row holds 3. Draw rows first so a square example does not hide a row-column swap.',
    'Python · Nested list comprehensions',
    python + 'tutorial/datastructures.html#nested-list-comprehensions',
    'Trace the rows of the matrix before transposing it.',
  ),
  'queue-deep-dive': guide(
    'collections',
    'A circular buffer of size 3 wraps position 3 back to 0. After removing one of three items, the next insertion can reuse its slot. Track size to distinguish full from empty.',
    'Python · deque',
    python + 'library/collections.html#collections.deque',
    'Check what happens when appending to a bounded deque at capacity.',
  ),
  'sorting-algorithms': guide(
    'loops',
    'Split [4, 1, 3] into [4] and [1, 3]. Merge by repeatedly taking the smaller front item. Output 1, then 3, then 4. Choosing the left item on ties preserves the order of equals.',
    'Princeton · Mergesort',
    princeton + '22mergesort/',
    'Follow one merge before studying recursive splitting.',
  ),
  'searching-algorithms': guide(
    'binary',
    'Looking up 2 in [9, 3, 2] by scanning takes three comparisons. A binary search that wrongly assumes sorted order can discard the correct answer at the first comparison.',
    'Princeton · Symbol tables',
    princeton + '31elementary/',
    'Compare sequential lookup with search in an ordered array.',
  ),
  'binary-search-on-answer': guide(
    'binary',
    'Pack [2, 3, 4] in order over two days. Capacity 4 needs three days. Capacity 5 fits [2, 3] then [4]. Larger capacities also work, so find the first success.',
    'CP-Algorithms · Search on the answer',
    cp + 'num_methods/binary_search.html#binary-search-on-the-answer',
    'Verify that a successful predicate stays true as capacity increases.',
  ),
  'bit-manipulation': guide(
    'bits',
    'With 1010 and 0011, AND keeps positions where both have 1, giving 0010. XOR keeps positions where exactly one has 1, giving 1001.',
    'Python · Bitwise operations',
    python + 'library/stdtypes.html#bitwise-operations-on-integer-types',
    'Read the operator table and try the same digits by hand.',
  ),
  'hash-set': guide(
    'hash',
    'For [4, 2, 4], check each number before recording it. The third item finds the first 4. A set remembers membership but loses the count and positions.',
    'Python · Sets',
    python + 'tutorial/datastructures.html#sets',
    'Check membership, union and intersection on two small sets.',
  ),
  'hash-map': guide(
    'hash',
    'Find two entries adding to 8 in [3, 5]. Save 3 at position 0. On reaching 5, the missing value is 8 − 5 = 3. The map returns position 0.',
    'Princeton · Hash tables',
    hash,
    'Compare collision handling methods and the assumptions behind average lookup costs.',
  ),
  'fast-slow-pointers': guide(
    'memory',
    'On a cycle A → B → C → A, moving one and two links per turn gives B/C, C/B, then A/A. In a finite chain the faster pointer instead reaches the end.',
    'CP-Algorithms · Cycle finding',
    cp + 'others/tortoise_and_hare.html',
    'Distinguish detecting a cycle from locating its entry.',
  ),
};

const dl = 'https://d2l.ai/';
const retrieval = 'https://arxiv.org/abs/2005.11401';
export const aiGuides: Record<string, Guide> = {
  foundations: guide(
    'debug',
    'First separate observations from missing data. For prices 0, 10 and missing, the two observed prices average 5. Record the missing count separately.',
    'Python · Data structures',
    python + 'tutorial/datastructures.html',
    'Look for lists and dictionaries, the building blocks of the price records.',
  ),
  'classical-ml': guide(
    'vectors',
    'Fit a rule on past orders and reserve later orders for testing. Computing averages on the entire history can leak future information into training.',
    'Scikit-learn · Common pitfalls',
    'https://scikit-learn.org/stable/common_pitfalls.html',
    'Follow the example under data leakage.',
  ),
  'deep-learning': guide(
    'vectors',
    'A unit multiplies inputs by weights, adds a bias and applies a rule. For input 3, weight 2 and bias −1 the intermediate value is 5.',
    'Dive into Deep Learning · Multilayer perceptrons',
    dl + 'chapter_multilayer-perceptrons/mlp.html',
    'Start with the hidden-layer diagram.',
  ),
  genai: guide(
    'rag',
    'A text generator repeatedly estimates what piece might come next. Many plausible completions can follow the same prompt. Check factual claims independently.',
    'Transformer paper',
    'https://arxiv.org/abs/1706.03762',
    'Read the abstract before following the decoder diagram.',
  ),
  mlops: guide(
    'delivery',
    'A model can still run while its predictions get worse. Monitor errors on new data alongside response time and failures.',
    'Google · Rules of machine learning',
    'https://developers.google.com/machine-learning/guides/rules-of-ml',
    'Find the guidance on monitoring and training-serving skew.',
  ),
  'rag-systems': guide(
    'rag',
    'If retrieval returns the wrong passage, inspect the search result first. If it returns the right passage but the answer changes its meaning, inspect generation.',
    'Lewis et al. · RAG',
    retrieval,
    'Trace which passages reach the generator.',
  ),
  'agentic-systems': guide(
    'http',
    'A model requests a tool call. The application checks the request, runs an allowed operation and supplies the result. A request alone proves no action took place.',
    'MCP · Architecture',
    'https://modelcontextprotocol.io/docs/learn/architecture',
    'Locate the client, server and tool calls.',
  ),
  'deep-learning-transformers-nlp': guide(
    'vectors',
    'Attention forms a weighted combination of information from tokens. Giving values 2 and 6 equal weights yields 4. Learned weights depend on the input.',
    'Vaswani et al. · Attention',
    'https://arxiv.org/abs/1706.03762',
    'Open section 3.2 of the paper and locate the query, keys and values.',
  ),
  'advanced-ai-production': guide(
    'delivery',
    'A long response can tie up a worker while other requests wait. Measure waiting time separately from time spent generating text.',
    'Google SRE · Monitoring',
    'https://sre.google/sre-book/monitoring-distributed-systems/',
    'Relate latency, traffic, errors and saturation to model requests.',
  ),
  'ai-engineer-systems-practicum': guide(
    'vectors',
    'Before implementing a large model, work one tiny example by hand. Compare every intermediate shape and value to isolate mistakes.',
    'PyTorch · Tensors',
    'https://docs.pytorch.org/tutorials/beginner/basics/tensorqs_tutorial.html',
    'Compare elementwise and matrix multiplication.',
  ),
  'offline-railway-tracking': guide(
    'http',
    'Offline, a phone can show the last stored position with its timestamp. Label a prediction separately so the traveller knows how old the evidence is.',
    'Android · Offline-first data',
    'https://developer.android.com/topic/architecture/data-layer/offline-first',
    'Trace local reads and deferred synchronization.',
  ),
  'llm-fine-tuning-engineering': guide(
    'rag',
    'Training adapts a model using examples. Retrieval supplies facts at question time. Compare both with a fixed set of new questions.',
    'Hugging Face · Fine-tuning',
    'https://huggingface.co/docs/transformers/training',
    'Identify the training and evaluation datasets.',
  ),
  'ai-accelerator-architecture': guide(
    'bits',
    'One million 16-bit weights occupy about two million bytes before temporary workspaces. Memory traffic and batch size affect speed as well as arithmetic.',
    'NVIDIA · GPU performance',
    'https://docs.nvidia.com/deeplearning/performance/dl-performance-gpu-background/index.html',
    'Compare limits from computation and memory bandwidth.',
  ),
};

export const studioPrimers: Record<Exclude<TopView, 'start'>, string> = {
  'pattern-forge': 'hash',
  solver: 'loops',
  'knowledge-engine': 'computer',
  'ai-academy': 'rag',
  workspace: 'collections',
  algorithms: 'binary',
  'fuzzy-search': 'search',
  sprint: 'debug',
  roadmap: 'loops',
  'system-design': 'retry',
  'os-internals': 'computer',
  'db-internals': 'sql',
  'devops-cloud': 'delivery',
  'flight-simulator': 'retry',
  languages: 'hello',
  'full-stack': 'http',
  ood: 'objects',
  'ai-engineering': 'vectors',
  microservices: 'retry',
  revision: 'functions',
  'skill-tree': 'math',
  schemas: 'sql',
  community: 'git',
  profile: 'computer',
};
