import type { DesiMentalModelTopic } from './desiMentalModelsTypes';

export const DESI_MODELS_PART_1: DesiMentalModelTopic[] = [
  /* =========================================================================
   * DOMAIN 1: DATA STRUCTURES & ALGORITHMS (DSA)
   * ========================================================================= */
  {
    id: 'dsa-arrays-vs-linked-lists',
    domain: 'dsa',
    domainLabel: 'Data Structures & Algorithms',
    title: 'Arrays vs. Linked Lists (Contiguous Memory vs. Pointer Chains)',
    shortTitle: 'Arrays vs. Linked Lists',
    analogyTagline: 'Reserved Rajdhani Train Coach Seats vs. A Wedding Baraat Chain',
    complexityOrSlo: 'Array Read O(1) · Insert Mid O(N) · Linked List Head Insert O(1)',
    desiStory: [
      'Imagine boarding Coach B4 of the Rajdhani Express. Every seat from 1 to 72 is bolted right next to the previous one in a straight line. When the TTE checks seat 42, he skips seats 1 through 41 and walks straight there in one jump. That is an Array. If a family of 5 wants to squeeze between seats 14 and 15, though, you cannot widen the coach—you must shift everyone from seat 15 onward or move to a larger coach!',
      'Now compare that to a wedding baraat dancing down the road. Nobody has a fixed seat number. Ramesh only knows Suresh is right behind him, and Suresh holds Mahesh’s shoulder. If a cousin joins in the middle, Ramesh grabs the cousin’s hand and the cousin grabs Suresh—instant insertion with zero shifting! To find the 42nd dancer, however, you must walk past 41 people one by one asking, "Who is next?" That is a Linked List.',
    ],
    mappingTable: [
      {
        indianElement: 'Bolted Train Coach Seats (1 to 72)',
        technicalComponent: 'Contiguous RAM Allocation (Array)',
        roleInSystem: 'Stores elements side-by-side so address = base + (index × elementSize) in O(1)',
      },
      {
        indianElement: 'TTE jumping directly to Seat 42',
        technicalComponent: 'Random Index Access (arr[41])',
        roleInSystem: 'Constant-time O(1) lookup with CPU L1/L2 cache spatial locality',
      },
      {
        indianElement: 'Baraat Dancer holding the next dancer’s shoulder',
        technicalComponent: 'Node.next Pointer / Reference',
        roleInSystem: 'Links non-contiguous heap objects without requiring one giant memory block',
      },
      {
        indianElement: 'Shifting coach to a bigger bogie when full',
        technicalComponent: 'Dynamic array growth (doubling in this example)',
        roleInSystem: 'A resize copies N slots. Doubling spreads that work across enough appends for constant amortized append time. Java does not prescribe a fixed ArrayList growth factor.',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'CPU Cache Line Advantage (Why Arrays Win in Practice)',
        detail:
          'Processors often fetch nearby bytes together. A 64-byte cache line can contain sixteen aligned 4-byte integers. Alignment, hardware and access order affect the benefit. Linked nodes may be farther apart.',
      },
      {
        stepTitle: 'Pointer Memory Overhead',
        detail:
          'An int array stores primitive values. LinkedList<Integer> uses node objects with links and a reference to a boxed number, which may be shared. Exact memory use depends on the runtime and object layout.',
      },
      {
        stepTitle: 'When Linked Lists Actually Shine',
        detail:
          'Pair a Doubly Linked List with a HashMap to build an O(1) LRU Cache (evicting least-recently-used keys from tail and promoting hits to head without shifting).',
      },
    ],
    mermaidTitle: 'Contiguous Coach Memory vs. Scattered Baraat Pointer Chain',
    mermaidCode: `flowchart LR
  subgraph Array["Rajdhani Coach (Contiguous RAM · O(1) Jump)"]
    A0["Seat 0: 1000"] --- A1["Seat 1: 1004"] --- A2["Seat 2: 1008"] --- A3["Seat 3: 1012"]
  end
  subgraph LL["Baraat Chain (Heap Pointers · O(1) Splice)"]
    N0["Ramesh (0x4A)"] --> N1["Cousin (0x9F)"] --> N2["Suresh (0x21)"]
  end`,
    codeLanguage: 'java',
    codeFileName: 'CoachVsBaraatDemo.java',
    codeSnippet: `// Arrays = Reserved Train Coach (O(1) jump, cache-friendly)
int[] coachB4 = new int[72];
coachB4[41] = 9981; // Seat 42 is index 41 because the first seat is index 0.

// Doubly Linked List Node = Baraat dancer knowing prev & next hand
final class BaraatNode {
    final String guest;
    BaraatNode prev, next;
    BaraatNode(String guest) { this.guest = guest; }
}

// Splice a cousin right after Ramesh in O(1) — zero shifting!
void insertAfter(BaraatNode ramesh, BaraatNode cousin) {
    BaraatNode suresh = ramesh.next;
    ramesh.next = cousin;
    cousin.prev = ramesh;
    cousin.next = suresh;
    if (suresh != null) suresh.prev = cousin;
}`,
    productionReality: {
      tatkalSpikeFailure:
        'Using LinkedList<T> inside a hot search or feed loop causes massive GC pauses and 10x CPU cache misses during IPL/Tatkal spikes.',
      seniorEngineerFix:
        'Default to ArrayList / ArrayDeque (contiguous backing arrays) for 98% of production Java/Go/C++ workloads; reserve custom intrusive Doubly Linked Lists strictly for O(1) LRU/LFU caches.',
      beginnerJugaadMistake:
        'Calling list.remove(0) inside a loop on an ArrayList (O(N^2) shifting storm) instead of using ArrayDeque.pollFirst() in O(1).',
    },
  },
  {
    id: 'dsa-stacks-and-queues',
    domain: 'dsa',
    domainLabel: 'Data Structures & Algorithms',
    title: 'Stacks (LIFO) & Queues (FIFO) — Ordering & Backpressure',
    shortTitle: 'Stacks & Queues',
    analogyTagline: 'Wedding Buffet Steel Thalis (LIFO) vs. Tirupati Darshan Line (FIFO)',
    complexityOrSlo: 'Push / Pop / Enqueue / Dequeue: O(1) Amortized',
    desiStory: [
      'Walk up to the dinner counter at an Indian wedding. There is a tall vertical pile of gleaming steel thalis. Every time the helper washes a fresh plate, he drops it right on top of the pile. When you walk up hungry, you do not pull the bottom plate—you grab the top-most plate (Last-In, First-Out). That is a Stack. Even your browser Back button and JVM method call stack work like this pile of plates.',
      'Now step into the Tirupati Balaji Darshan line or your neighborhood ration shop queue. You enter strictly from the back gate and exit from the front darshan gate. Nobody jumps straight to the front (First-In, First-Out). That is a Queue—the exact fairness backbone behind print spoolers, BFS graph traversals, and web server request buffers.',
    ],
    mappingTable: [
      {
        indianElement: 'Top steel thali picked at wedding buffet',
        technicalComponent: 'Stack.pop() / Deque.removeLast() (LIFO)',
        roleInSystem: 'Reverses order cleanly for recursion, undo history, and monotonic stacks',
      },
      {
        indianElement: 'Entry gate at back of Tirupati Darshan line',
        technicalComponent: 'Queue.offer() / enqueue (FIFO Rear)',
        roleInSystem: 'Accepts arriving tasks in strict arrival order',
      },
      {
        indianElement: 'Temple sanctum exit at front of line',
        technicalComponent: 'Queue.poll() / dequeue (FIFO Front)',
        roleInSystem: 'Dispatches oldest waiting job first to prevent starvation',
      },
      {
        indianElement: 'VIP / Senior Citizen Special Darshan Line',
        technicalComponent: 'PriorityQueue (Binary Heap)',
        roleInSystem: 'Serves highest-priority item in O(log N) regardless of arrival time',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Ring Buffer (Circular ArrayDeque) Mechanics',
        detail:
          'Java’s ArrayDeque uses a circular power-of-2 array with head and tail bitmask pointers: tail = (tail + 1) & (capacity - 1). Both Stack and Queue operations run in O(1) with zero object allocation per node.',
      },
      {
        stepTitle: 'Monotonic Stack Trick for Coding Interviews',
        detail:
          'Keeping plates in strictly increasing/decreasing order solves "Next Greater Element", "Daily Temperatures", and "Largest Rectangle in Histogram" in linear O(N) time because every item is pushed and popped at most once.',
      },
      {
        stepTitle: 'Bounded Queues Prevent OOM Crashes',
        detail:
          'In concurrent backend servers, an unbounded LinkedBlockingQueue silently eats all JVM heap during a downstream outage. Always bound queue capacity and apply backpressure (HTTP 429).',
      },
    ],
    mermaidTitle: 'Wedding Thali Stack (LIFO) vs. Tirupati Ring-Buffer Queue (FIFO)',
    mermaidCode: `flowchart LR
  subgraph Stack["Steel Thali Stack (LIFO)"]
    SIn["Push Plate #3"] --> STop["Top: Plate #3"] --> SOut["Pop Plate #3 First"]
  end
  subgraph Queue["Tirupati Darshan Queue (FIFO)"]
    QIn["Devotee #105 Enters"] --> QBuf["[ #101 | #102 | #103 | #104 ]"] --> QOut["Devotee #101 Exits First"]
  end`,
    codeLanguage: 'java',
    codeFileName: 'ThaliAndDarshanQueues.java',
    codeSnippet: `import java.util.ArrayDeque;
import java.util.Deque;

// Modern Java best practice: prefer ArrayDeque over legacy synchronized Stack!
Deque<String> thaliStack = new ArrayDeque<>();
thaliStack.push("Thali-1");
thaliStack.push("Thali-2");
String topPlate = thaliStack.pop(); // "Thali-2" (LIFO — top plate off the stack)

// Tirupati Darshan FIFO Queue (also O(1) circular ring buffer)
Deque<String> darshanQueue = new ArrayDeque<>();
darshanQueue.offer("Devotee-A");
darshanQueue.offer("Devotee-B");
String firstServed = darshanQueue.poll(); // "Devotee-A" (FIFO — first come, first served)`,
    productionReality: {
      tatkalSpikeFailure:
        'An unbounded thread-pool queue (`Executors.newFixedThreadPool`) piles up 500,000 waiting requests during an IPL spike. Soon the JVM runs out of memory and freezes for 30 seconds in GC.',
      seniorEngineerFix:
        'Cap queue size with a bounded `ArrayBlockingQueue` (for example, 500 items). Reject overflow fast with HTTP `429 Retry-After`, or push bursts to Kafka or SQS.',
      beginnerJugaadMistake:
        'Using legacy `java.util.Stack` (which locks every single push and pop) instead of fast, lock-free `ArrayDeque`.',
    },
  },
  {
    id: 'dsa-hash-maps',
    domain: 'dsa',
    domainLabel: 'Data Structures & Algorithms',
    title: 'Hash Maps — O(1) Lookup, Hash Collisions & Load Factor',
    shortTitle: 'Hash Maps (O(1))',
    analogyTagline: 'Temple Shoe-Check Counter Wooden Token System',
    complexityOrSlo: 'Average Get/Put O(1) · Worst-Case Java 8+ Treeified O(log N)',
    desiStory: [
      'Outside any crowded temple during Diwali, thousands of devotees leave their footwear at the shoe stand. When you hand over your sneakers, the attendant does not throw them into a giant heap and later hunt through 5,000 pairs. Instead, he runs a quick rule in his head, places your shoes straight into Cubby #214, and hands you wooden Token #214.',
      'When you return after darshan, you flash Token #214. He walks straight to Cubby #214 and hands back your sneakers in 2 seconds—whether there are 50 pairs or 50,000 pairs on the shelves! What if two families somehow get mapped to the same cubby #214 (a Hash Collision)? The attendant simply ties both pairs neatly inside cubby #214 with their name slips (Chaining) and expands to a bigger rack once 75% of cubbies fill up (Load Factor 0.75).',
    ],
    mappingTable: [
      {
        indianElement: 'Your Sneakers + Name',
        technicalComponent: 'Key-Value Entry (K, V)',
        roleInSystem: 'The unique identifier and payload stored together',
      },
      {
        indianElement: 'Attendant assigning Wooden Token #214',
        technicalComponent: 'hashCode() & (n - 1) Bucket Index',
        roleInSystem: 'Deterministically converts any key into an array slot in O(1)',
      },
      {
        indianElement: 'Two pairs sharing Cubby #214 with name tags',
        technicalComponent: 'Collision Chaining (Linked List -> Red-Black Tree)',
        roleInSystem: 'Resolves different keys that land in the same bucket using equals()',
      },
      {
        indianElement: 'Opening a 2x bigger shoe rack at 75% full',
        technicalComponent: 'Rehashing at Load Factor 0.75',
        roleInSystem: 'Doubles bucket array size so chains stay short (~1 item per cubby)',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Bitwise Index & Bit Spreading',
        detail:
          'Java HashMap spreads upper hash bits via h ^ (h >>> 16) and computes bucket index with h & (table.length - 1) (always a power of 2, faster than modulo %).',
      },
      {
        stepTitle: 'Java 8+ Anti-DoS Treeification',
        detail:
          'If a bucket chain exceeds 8 entries (and table length >= 64), Java converts that bucket’s linked list into a balanced Red-Black Tree so even a malicious hash-flood attack degrades only to O(log N), never O(N).',
      },
      {
        stepTitle: 'Immutable Keys Contract',
        detail:
          'Always override BOTH hashCode() and equals() together (Java 21 records do this automatically). Mutating a key after inserting it loses the object forever inside the wrong cubby!',
      },
    ],
    mermaidTitle: 'Temple Shoe-Counter Hash Mapping & Collision Resolution',
    mermaidCode: `flowchart LR
  Key["Key: 'UPI-9811'"] --> Hash["hashCode() & (N-1)"]
  Hash --> B214["Cubby / Bucket #214"]
  B214 --> E1["Entry A (equals? No)"] --> E2["Entry B (equals? YES -> O(1) Return)"]`,
    codeLanguage: 'java',
    codeFileName: 'TempleShoeCounterHashMap.java',
    codeSnippet: `import java.util.HashMap;
import java.util.Map;

// Pre-size map when expected item count is known to skip expensive 2x rehashes!
// For 10,000 shoes at 0.75 load factor: HashMap.newHashMap(10_000) (Java 19+)
Map<String, String> shoeStand = HashMap.newHashMap(10_000);

// Hand over shoes -> O(1) bucket placement
shoeStand.put("DEVOTEE-9811", "Nike-Size-9");

// Flash token -> O(1) instant retrieval without scanning all 10,000 pairs
String myShoes = shoeStand.getOrDefault("DEVOTEE-9811", "Not Found");`,
    productionReality: {
      tatkalSpikeFailure:
        'Sharing a plain HashMap across multiple HTTP threads during a flash sale corrupts internal bucket pointers, causing infinite loops (100% CPU freeze) or lost updates.',
      seniorEngineerFix:
        'Use ConcurrentHashMap (lock-free reads + per-bucket CAS/synchronized writes) and pre-size via HashMap.newHashMap(expectedSize) in single-threaded hot loops.',
      beginnerJugaadMistake:
        'Using a mutable DTO or List as a HashMap key, mutating a field later, and wondering why map.containsKey(key) suddenly returns false.',
    },
  },
  {
    id: 'dsa-dynamic-programming',
    domain: 'dsa',
    domainLabel: 'Data Structures & Algorithms',
    title: 'Dynamic Programming (Memoization & Tabulation)',
    shortTitle: 'Dynamic Programming',
    analogyTagline: 'Writing Down the Running Kirana Bill Total on Rough Paper',
    complexityOrSlo: 'Reduces Exponential O(2^N) -> Polynomial O(N) or O(N×W)',
    desiStory: [
      'Your mom reads 15 items from a kirana list: atta ₹420, dal ₹180, oil ₹210. You total them up to ₹2,450 and write "₹2,450" on a rough notepad. Two minutes later, she adds ₹50 for coriander. You do not re-add all 15 items from zero—you glance at ₹2,450 and just add 50 to get ₹2,500.',
      'That rough notepad is **Dynamic Programming (DP)**. Many hard problems repeat the exact same smaller sub-problems over and over. When the best big answer is built from the best small answers, you save each sub-answer once. Next time you need it, you read it in `O(1)` instead of wasting CPU recomputing it a million times.',
    ],
    mappingTable: [
      {
        indianElement: 'Rough paper corner storing ₹2,450 subtotal',
        technicalComponent: 'Memoization Cache (dp[] array / HashMap)',
        roleInSystem: 'Stores solved sub-problem results so repeat calls return in O(1)',
      },
      {
        indianElement: 'Adding ₹50 coriander onto saved ₹2,450',
        technicalComponent: 'State Transition Recurrence (dp[i] = dp[i-1] + cost[i])',
        roleInSystem: 'Computes the current state directly from prior optimal states',
      },
      {
        indianElement: 'Starting from ₹0 before first item',
        technicalComponent: 'Base Case (dp[0] = 0)',
        roleInSystem: 'Anchors the recursion / iteration so calculation terminates',
      },
      {
        indianElement: 'Keeping only the last 2 totals instead of whole sheet',
        technicalComponent: 'Space Optimization (O(N) -> O(1) Rolling Variables)',
        roleInSystem: 'Cuts RAM usage drastically when only previous step is needed',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Top-Down (Memoization) vs. Bottom-Up (Tabulation)',
        detail:
          'Top-Down starts from `solve(N)` using recursion and saves answers in `memo[state]`. Bottom-Up fills `dp[0..N]` in a plain `for` loop. Loops skip call-stack limits and run about 2× faster.',
      },
      {
        stepTitle: 'The 4-Step DP Recipe (State → Choice → Base → Space)',
        detail:
          'First, pick the state variables (what changes each step?). Second, write the choice rule linking smaller states. Third, set base cases like `dp[0] = 0`. Fourth, trim table RAM using rolling rows.',
      },
      {
        stepTitle: 'Optimal Substructure & Overlapping Subproblems Check',
        detail:
          'DP applies only when two traits hold: smaller subproblems repeat (overlapping) and the best global answer is built from optimal sub-answers (optimal substructure). Without overlap, plain Divide & Conquer suffices.',
      },
      {
        stepTitle: 'Rolling-Row Space Compression & Path Reconstruction',
        detail:
          'When `dp[i]` depends only on `dp[i-1]`, shrink a 2D `O(N×W)` table to a 1D `O(W)` array (iterating capacity backwards for 0/1 Knapsack). Keep a small `parent[]` pointer array if you must print the chosen items.',
      },
    ],
    mermaidTitle: 'Exponential Recursion Tree vs. Kirana Rough-Paper DP Cache',
    mermaidCode: `flowchart LR
  Req["Compute minCoins(11)"] --> Check{"Already on Rough Paper (dp[11])?"}
  Check -->|"Yes (Cache Hit)"| Fast["Return Saved Result in O(1)"]
  Check -->|"No (First Time)"| Calc["1 + min(dp[10], dp[6], dp[1])"]
  Calc --> Save["Write dp[11] onto Rough Paper"] --> Fast`,
    codeLanguage: 'java',
    codeFileName: 'KiranaCoinChangeDp.java',
    codeSnippet: `import java.util.Arrays;

// Minimum coins/notes to pay exact kirana bill amount (Bottom-Up Tabulation)
int minNotesForBill(int[] denominations, int billAmount) {
    int[] roughPaper = new int[billAmount + 1];
    Arrays.fill(roughPaper, billAmount + 1); // Infinity sentinel
    roughPaper[0] = 0; // Base case: ₹0 needs 0 notes

    for (int rupees = 1; rupees <= billAmount; rupees++) {
        for (int note : denominations) {
            if (rupees >= note) {
                // Reuse already-solved subtotal on roughPaper instead of recomputing!
                roughPaper[rupees] = Math.min(roughPaper[rupees], 1 + roughPaper[rupees - note]);
            }
        }
    }
    return roughPaper[billAmount] > billAmount ? -1 : roughPaper[billAmount];
}`,
    productionReality: {
      tatkalSpikeFailure:
        'Shipping naive recursive DP without memoization or using deep top-down recursion on N=100,000 crashes production pricing/routing engines with StackOverflowError.',
      seniorEngineerFix:
        'Convert proven top-down memoized solutions into iterative bottom-up tabulation with rolling 1D/O(1) space before deploying to production.',
      beginnerJugaadMistake:
        'Building a String key like i + "," + j + "," + k inside a HashMap<String, Integer> in inner DP loops (massive GC churn) instead of a primitive int[][] array.',
    },
  },
  {
    id: 'dsa-graphs-dijkstra-bfs',
    domain: 'dsa',
    domainLabel: 'Data Structures & Algorithms',
    title: 'Graph Algorithms — BFS & Dijkstra Shortest-Time Routing',
    shortTitle: 'Graphs (BFS & Dijkstra)',
    analogyTagline: 'Google Maps Navigating Bengaluru Silk Board Traffic Jams',
    complexityOrSlo: 'BFS O(V + E) · Dijkstra with Binary Heap O((V + E) log V)',
    desiStory: [
      'You are leaving Koramangala for Whitefield in Bengaluru at 6:30 PM. The physical road via Silk Board Junction is only 9 km, while the Outer Ring Road detour is 14 km. If every road had zero traffic (Unweighted Graph), simple BFS would pick the fewest junctions. But Silk Board is choked with a 45-minute jam (edge weight = 45), while the detour flows in 22 minutes!',
      'Dijkstra’s Algorithm works like a hyper-smart traffic scout using a Priority Queue: it always expands the intersection reachable in the *smallest total minutes so far*. The moment Whitefield pops out at the top of the priority queue, you are mathematically guaranteed no other non-negative traffic route can beat that travel time.',
    ],
    mappingTable: [
      {
        indianElement: 'City Junctions (Silk Board, Marathahalli, Whitefield)',
        technicalComponent: 'Graph Vertices / Nodes (V)',
        roleInSystem: 'Locations or network routers connected by links',
      },
      {
        indianElement: 'Road segment travel time in minutes (45 min vs. 12 min)',
        technicalComponent: 'Weighted Directed Edge (u -> v, weight w)',
        roleInSystem: 'Captures real cost (minutes, latency ms, or toll cost)',
      },
      {
        indianElement: 'Always checking the fastest-so-far junction next',
        technicalComponent: 'Min-Heap PriorityQueue<(time, node)>',
        roleInSystem: 'Greedily locks in shortest known path in O(log V)',
      },
      {
        indianElement: 'Not re-entering a junction already settled faster',
        technicalComponent: 'dist[] Relaxation & Stale-Entry Skip',
        roleInSystem: 'Prevents infinite traffic roundabouts (cycles)',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'BFS vs. Dijkstra vs. Bellman-Ford Rule of Thumb',
        detail:
          'All edges equal weight (e.g., 1 hop)? Use Queue BFS in `O(V+E)`. Non-negative weights (minutes, OSPF link cost)? Use Dijkstra in `O((V+E) log V)`. Negative weights (currency arbitrage)? Use Bellman-Ford in `O(V×E)`.',
      },
      {
        stepTitle: 'Lazy Deletion Trick in PriorityQueue',
        detail:
          'Instead of expensive `O(V)` `decreaseKey()` inside Java’s `PriorityQueue`, simply push the improved `(newDist, neighbor)` pair and skip popped entries where `poppedDist > dist[node]`.',
      },
      {
        stepTitle: 'Adjacency List vs. Adjacency Matrix Memory',
        detail:
          'Road networks are sparse (most junctions have 3–4 roads). An Adjacency List uses `O(V+E)` RAM, whereas an `N×N` Matrix for 100,000 junctions would waste 40 GB of zeros.',
      },
      {
        stepTitle: 'A* Heuristic & Multi-Source BFS Upgrades',
        detail:
          'Add an admissible straight-line heuristic `h(node)` to Dijkstra (`f = g + h`) to steer search straight toward Whitefield instead of exploring backward. For nearest-hospital problems, enqueue all starting nodes into BFS at once.',
      },
    ],
    mermaidTitle: 'Bengaluru Traffic Weighted Graph & Dijkstra Min-Heap Expansion',
    mermaidCode: `flowchart LR
  K["Koramangala (0 min)"] -->|"45 min (Jam)"| SB["Silk Board"]
  K -->|"10 min (Flyover)"| IN["Indiranagar"]
  IN -->|"14 min"| WF["Whitefield (Best: 24 min)"]
  SB -->|"15 min"| WF`,
    codeLanguage: 'java',
    codeFileName: 'BengaluruTrafficDijkstra.java',
    codeSnippet: `import java.util.*;

record Road(int toJunction, int minutes) {}

int[] fastestCommuteMinutes(int junctions, List<List<Road>> cityMap, int start) {
    int[] minTime = new int[junctions];
    Arrays.fill(minTime, Integer.MAX_VALUE);
    minTime[start] = 0;

    // Min-Heap always explores the fastest-reachable junction next
    PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
    pq.offer(new int[]{0, start});

    while (!pq.isEmpty()) {
        int[] cur = pq.poll();
        int elapsed = cur[0], u = cur[1];
        if (elapsed > minTime[u]) continue; // Skip outdated slower route

        for (Road road : cityMap.get(u)) {
            int candidate = elapsed + road.minutes();
            if (candidate < minTime[road.toJunction()]) {
                minTime[road.toJunction()] = candidate;
                pq.offer(new int[]{candidate, road.toJunction()});
            }
        }
    }
    return minTime;
}`,
    productionReality: {
      tatkalSpikeFailure:
        'Running unindexed plain Dijkstra across an entire country road graph (50M nodes) takes seconds per user during peak Swiggy/Uber rush hour.',
      seniorEngineerFix:
        'Use A* heuristic (straight-line Haversine distance) or Contraction Hierarchies / H3 spatial tiling to compute continental routes in <5 milliseconds.',
      beginnerJugaadMistake:
        'Running Dijkstra on a graph with negative edge weights (it locks in wrong distances permanently) or forgetting the stale-entry check `if (elapsed > minTime[u]) continue;`.',
    },
  },

  /* =========================================================================
   * DOMAIN 2: DEVOPS & CI/CD
   * ========================================================================= */
  {
    id: 'devops-docker-containers',
    domain: 'devops',
    domainLabel: 'DevOps & CI/CD',
    title: 'Docker & Containers (Image Layers, Namespaces & cgroups)',
    shortTitle: 'Docker & Containers',
    analogyTagline: 'Mumbai Dabbawala Sealed Tiffin Box Across Train, Cycle & Handcart',
    complexityOrSlo: 'Startup: ~200ms–1s · Multi-Stage Distroless Image: <80 MB',
    desiStory: [
      'Every morning in Mumbai, a mother packs hot dal, roti, and sabzi into a 4-tier sealed steel dabba. The Dabbawala carries it by local train, cycle, and handcart through monsoon rain. When opened at Nariman Point, the meal is untouched and tastes exact.',
      'Docker ends the classic excuse: "It worked on my laptop!" You pack your Spring Boot JAR, exact Java 21 runtime, and OS libraries into one sealed **Container Image**. Whether it runs on your MacBook, Ubuntu CI, or AWS EKS in Mumbai, it behaves the exact same way.',
    ],
    mappingTable: [
      {
        indianElement: 'Sealed 4-Tier Steel Tiffin Box (Dabba)',
        technicalComponent: 'OCI Container Image (Immutable Layers)',
        roleInSystem: 'Bundles code + runtime + exact dependencies together cleanly',
      },
      {
        indianElement: 'Separate compartments keeping dal out of gulab jamun',
        technicalComponent: 'Linux Namespaces (PID, NET, MNT, UTS)',
        roleInSystem: 'Gives each container its own isolated filesystem, IP, and process tree',
      },
      {
        indianElement: 'Portion size limit inside each tiffin tier',
        technicalComponent: 'Linux cgroups v2 (CPU / Memory Limits)',
        roleInSystem: 'Prevents one runaway container from starving neighboring apps on the host',
      },
      {
        indianElement: 'Local train / cycle carrying 40 dabbas on one rack',
        technicalComponent: 'Shared Linux Host Kernel (No Heavy Guest OS VM)',
        roleInSystem: 'Enables millisecond startup and 5x higher server density than VMs',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'OverlayFS Copy-on-Write Layers',
        detail:
          'Docker images are stacks of read-only layers cached by SHA-256 hash. Put stable dependencies (`pom.xml` / `package.json`) BEFORE copying source code so rebuilds reuse cached layers in 2 seconds.',
      },
      {
        stepTitle: 'Multi-Stage Non-Root Builds',
        detail:
          'Stage 1 uses the full JDK/Maven image (600 MB) to compile your app. Stage 2 copies ONLY the final compiled JAR into a slim JRE/Distroless runtime image (~95 MB) running as non-root UID 1001.',
      },
      {
        stepTitle: 'Linux Namespaces & cgroups v2 Under the Hood',
        detail:
          'Containers are not mini-VMs—they are ordinary Linux processes isolated by kernel namespaces (`PID`, `NET`, `MNT`, `USER`) and capped by `cgroups v2` CPU/RAM quotas on the shared host kernel.',
      },
      {
        stepTitle: 'PID 1 Signal Handling & Container-Aware JVM',
        detail:
          'Always use JSON exec-form `ENTRYPOINT ["java", ...]` so `SIGTERM` reaches the JVM directly instead of getting swallowed by `/bin/sh`. Pair with `-XX:MaxRAMPercentage=75.0` so the heap respects cgroup RAM caps.',
      },
    ],
    mermaidTitle: 'Mumbai Dabbawala Multi-Stage Docker Packaging Flow',
    mermaidCode: `flowchart LR
  Code["Source Code + pom.xml"] --> S1["Stage 1: Maven + JDK21 Builder (600MB)"]
  S1 -->|"Copy ONLY app.jar"| S2["Stage 2: Slim JRE / Distroless Dabba (95MB)"]
  S2 --> Reg[("Container Registry (ECR / Artifact Registry)")]
  Reg --> Dev["Laptop"]
  Reg --> Prod["AWS EKS / GKE Prod (Identical Behavior)"]`,
    codeLanguage: 'dockerfile',
    codeFileName: 'Dockerfile',
    codeSnippet: `# Stage 1: Kitchen — compile & package inside full build environment
FROM eclipse-temurin:21-jdk-alpine AS builder
WORKDIR /build
COPY pom.xml .
RUN ./mvnw dependency:go-offline || true
COPY src ./src
RUN ./mvnw -DskipTests package

# Stage 2: Sealed Mumbai Dabba — minimal, non-root, zero compiler bloat!
FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
WORKDIR /app
COPY --from=builder /build/target/*.jar app.jar
USER appuser
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]`,
    productionReality: {
      tatkalSpikeFailure:
        'Without `-XX:MaxRAMPercentage` or memory caps, a busy JVM grabs more RAM than the container allows. Linux OOMKiller (Exit 137) then kills healthy pods right during peak traffic.',
      seniorEngineerFix:
        'Build slim multi-stage non-root images and pin exact version tags (never `:latest`). Set clear CPU/RAM requests and limits, and turn on container-aware JVM memory flags.',
      beginnerJugaadMistake:
        'Shipping a 1.2 GB image packed with Maven, Git, and a root shell. It slows auto-scaling by 45 seconds and exposes dozens of security holes.',
    },
  },
  {
    id: 'devops-kubernetes',
    domain: 'devops',
    domainLabel: 'DevOps & CI/CD',
    title: 'Kubernetes (K8s) — Self-Healing, Reconciliation & HPA',
    shortTitle: 'Kubernetes (K8s)',
    analogyTagline: 'The Mumbai Dabbawala Network Supervisor & Route Self-Healing',
    complexityOrSlo: 'Pod Self-Heal: ~5–15s · Desired-State Control Loop Continuous',
    desiStory: [
      'Running 1 Docker dabba on your laptop is easy. Running 500 services across 40 cloud servers at 2 AM is chaos. Enter the Mumbai Dabbawala Mukadam (Supervisor). His master register holds one clear rule: "Nariman Point needs 6 active runners at all times."',
      'Suppose Runner #3 gets a fever or a flat tire (a Pod crashes or a server dies). The supervisor does not panic or call the CEO. He simply spots "Actual = 5, Desired = 6" and dispatches a backup runner right away (**Self-Healing**). He updates the station counter so every lunch still arrives on time.',
    ],
    mappingTable: [
      {
        indianElement: 'Supervisor’s Master Register ("Always keep 6 runners")',
        technicalComponent: 'Deployment YAML / Desired State in etcd',
        roleInSystem: 'Declarative source of truth stored in Raft-replicated etcd',
      },
      {
        indianElement: 'Continuous roll-call checking Actual vs. Desired runners',
        technicalComponent: 'Controller Manager Reconciliation Loop',
        roleInSystem: 'Detects crashed Pods/Nodes and schedules replacements automatically',
      },
      {
        indianElement: 'Single fixed phone number for the delivery hub',
        technicalComponent: 'Kubernetes Service (ClusterIP / LoadBalancer)',
        roleInSystem: 'Gives stable DNS & IP even as ephemeral Pod IPs die and respawn',
      },
      {
        indianElement: 'Adding 4 extra runners when rain slows traffic',
        technicalComponent: 'HorizontalPodAutoscaler (HPA / KEDA)',
        roleInSystem: 'Scales replica count dynamically based on CPU, RPS, or Kafka lag',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Readiness vs. Liveness vs. Startup Probes',
        detail:
          'StartupProbe gives slow JVM/Spring Boot apps time to boot. ReadinessProbe removes a busy pod from Service endpoints without killing it. LivenessProbe restarts truly deadlocked containers.',
      },
      {
        stepTitle: 'PodDisruptionBudget (PDB) & Graceful SIGTERM',
        detail:
          'Before draining a node, K8s sends `SIGTERM` and waits `terminationGracePeriodSeconds` (e.g., 30s) so Spring Boot (`server.shutdown=graceful`) finishes in-flight UPI/order HTTP calls cleanly.',
      },
      {
        stepTitle: 'Control Plane Reconciliation (etcd + API Server + Controllers)',
        detail:
          'Every `kubectl apply` writes desired state into Raft-backed `etcd`. Controllers watch event streams continuously and converge actual Pods toward desired YAML—even after a full node power loss.',
      },
      {
        stepTitle: 'Requests, Limits & QoS Classes (Guaranteed vs. Burstable)',
        detail:
          'The scheduler places Pods using `resources.requests`, while Linux cgroups enforce `limits`. Setting equal CPU/memory requests and limits gives critical payment pods `Guaranteed` QoS so they are evicted last under node pressure.',
      },
    ],
    mermaidTitle: 'Kubernetes Desired-State Reconciliation Loop (Dabbawala Supervisor)',
    mermaidCode: `flowchart LR
  Spec["Desired State: replicas = 6 (etcd)"] --> Ctrl["ReplicaSet Controller Loop"]
  Ctrl -->|"Pod #3 Crashed (Actual = 5)"| Sched["kube-scheduler Picks Healthy Node"]
  Sched --> Kubelet["Node kubelet Starts Replacement Pod #7"]
  Kubelet --> Svc["Service Endpoint Updated -> Zero Missed Traffic"]`,
    codeLanguage: 'yaml',
    codeFileName: 'order-deployment.yaml',
    codeSnippet: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: order-service
spec:
  replicas: 6 # Supervisor Register: always keep 6 runners active
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxUnavailable: 0, maxSurge: 2 } # Zero-downtime swap
  template:
    spec:
      containers:
        - name: app
          image: registry.acme.in/order-service:2026.12.1
          resources:
            requests: { cpu: "250m", memory: "512Mi" }
            limits:   { cpu: "1000m", memory: "1Gi" }
          readinessProbe: # Only send traffic when Spring Boot is warm
            httpGet: { path: /actuator/health/readiness, port: 8080 }
            periodSeconds: 5`,
    productionReality: {
      tatkalSpikeFailure:
        'Without a `readinessProbe`, rolling deploys send live traffic to half-booted Spring Boot pods. Users immediately hit bursts of HTTP `502` errors during peak rush.',
      seniorEngineerFix:
        'Add `readinessProbe`, a 5-second `preStop` hook, and `server.shutdown=graceful`. Pair them with a `PodDisruptionBudget` (`minAvailable: 80%`) and KEDA autoscaling.',
      beginnerJugaadMistake:
        'Pointing both Liveness and Readiness probes to a database check. One 3-second Postgres blip makes Kubernetes reboot all 20 app pods at once!',
    },
  },
  {
    id: 'devops-cicd-pipeline',
    domain: 'devops',
    domainLabel: 'DevOps & CI/CD',
    title: 'CI/CD Pipeline (Automated Build, Security Scan & GitOps)',
    shortTitle: 'CI/CD Pipeline',
    analogyTagline: 'Haldiram’s Automated Bhujia Factory & Laser Quality Sensors',
    complexityOrSlo: 'PR Feedback <5 min · DORA Elite Deploy Frequency: On-Demand',
    desiStory: [
      'Think of Haldiram’s factory packing millions of identical bhujia packets with zero human hand-offs. Raw besan and spices (your Git commit) roll onto a conveyor belt. Automated mixers build the code, and laser sensors reject any burnt batch right away (Unit, Integration, and Security scans).',
      'Next, sealing machines stamp a unique batch code (an immutable Docker SHA) before trucks ship packets to stores (Production). A **CI/CD pipeline** turns scary midnight manual deploys into a calm, repeatable 5-minute routine.',
    ],
    mappingTable: [
      {
        indianElement: 'Raw Besan & Spices entering conveyor belt',
        technicalComponent: 'Git Push / Pull Request Trigger',
        roleInSystem: 'Starts deterministic build pipeline automatically',
      },
      {
        indianElement: 'Laser sensors rejecting burnt bhujia',
        technicalComponent: 'JUnit / Testcontainers / Trivy CVE & Secret Gates',
        roleInSystem: 'Fails fast before defective or vulnerable code ever leaves CI',
      },
      {
        indianElement: 'Sealed packet with unique batch number',
        technicalComponent: 'Signed Immutable Artifact (image@sha256:...)',
        roleInSystem: 'Guarantees the exact tested binary runs in Staging & Prod',
      },
      {
        indianElement: 'Automated dispatch truck to retail shelves',
        technicalComponent: 'ArgoCD / GitOps Continuous Deployment',
        roleInSystem: 'Syncs production cluster declaratively with instant Git revert',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Build Once, Promote Everywhere',
        detail:
          'Never re-compile code separately for Dev, Staging, and Prod. Build ONE immutable container image digest (`@sha256:...`) in CI and inject environment configs (DB URL, secrets) at runtime.',
      },
      {
        stepTitle: 'Shift-Left DevSecOps Gates (SAST, SCA & Secrets)',
        detail:
          'Block leaked API keys (Gitleaks), critical OS/library CVEs (Trivy), and risky SQL/XSS patterns right inside PR checks rather than discovering them during a yearly security audit.',
      },
      {
        stepTitle: 'Real Integration Tests via Ephemeral Testcontainers',
        detail:
          'In-memory H2 mocks hide real PostgreSQL SQL/lock bugs. Spinning up disposable Postgres, Redis, and Kafka containers inside CI tests verifies real migrations and queries before merge.',
      },
      {
        stepTitle: 'OIDC Keyless Cloud Auth & Signed Supply Chain (SBOM/Cosign)',
        detail:
          'Replace long-lived AWS keys in GitHub Secrets with short-lived OIDC federation tokens, and sign container digests with Cosign + SBOM attestations so production clusters reject tampered images.',
      },
    ],
    mermaidTitle: 'Haldiram Factory CI/CD Conveyor Belt to Production',
    mermaidCode: `flowchart LR
  Git["Git PR Push"] --> Build["Compile & Unit Tests"]
  Build --> Test["Testcontainers (Real Postgres/Redis)"]
  Test --> Sec["Trivy CVE + Secret Scan"]
  Sec --> Img["Build & Sign Image (sha256)"]
  Img --> Argo["ArgoCD GitOps Sync -> Staging -> Prod"]`,
    codeLanguage: 'yaml',
    codeFileName: '.github/workflows/ci-cd.yml',
    codeSnippet: `name: Haldiram-Style Automated CI/CD
on: [pull_request, push]
jobs:
  factory-line:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: temurin, java-version: '21', cache: maven }
      # Laser quality sensors: unit + Testcontainers integration tests
      - run: ./mvnw verify
      # Security sensor: block CRITICAL OS/library CVEs before packaging
      - uses: aquasecurity/trivy-action@0.28.0
        with: { scan-type: fs, severity: CRITICAL, exit-code: 1 }`,
    productionReality: {
      tatkalSpikeFailure:
        'A panicked hotfix pushed straight to production by bypassing CI breaks checkout because a subtle migration bug was never tested against Testcontainers.',
      seniorEngineerFix:
        'Enforce branch protection + mandatory CI green gates + automated canary rollback even for emergency hotfixes (make the conveyor belt fast: <5 minutes).',
      beginnerJugaadMistake:
        'Hardcoding AWS/DB secrets inside GitHub YAML or SSH-ing into prod servers to manually run `git pull && docker compose up`.',
    },
  },
  {
    id: 'devops-blue-green-canary',
    domain: 'devops',
    domainLabel: 'DevOps & CI/CD',
    title: 'Blue-Green & Canary Deployments (Zero-Downtime Releases)',
    shortTitle: 'Blue-Green & Canary',
    analogyTagline: 'Opening a Parallel City Flyover With an Instant U-Turn Barricade',
    complexityOrSlo: 'Rollback Time: <5 Seconds · Blast Radius: 1%–5% on Canary',
    desiStory: [
      'When a city repairs a busy highway, closing the road at 9 AM causes a 10 km jam. Instead, smart engineers build a shiny new parallel flyover right next to it (Green) while traffic keeps cruising on the old road (Blue). First, traffic police let only 5% of cars try the new flyover (Canary). If traffic flows smoothly with zero potholes, they open the barricade 100% onto the new flyover (Blue-Green switch).',
      'Best part? The old Blue road stays intact for 30 minutes. If an unexpected pothole (a latency spike or 5xx error rate) appears on Green, traffic police simply slide the barricade back—instant 2-second U-turn to Blue with zero downtime!',
    ],
    mappingTable: [
      {
        indianElement: 'Existing Highway carrying 100% cars',
        technicalComponent: 'Blue Environment (Stable v1.4)',
        roleInSystem: 'Serves live production users safely while new version boots',
      },
      {
        indianElement: 'Newly built parallel flyover',
        technicalComponent: 'Green Environment (Candidate v1.5)',
        roleInSystem: 'Pre-warmed identical cluster verified by smoke tests',
      },
      {
        indianElement: 'Police diverting 5% cars first to inspect potholes',
        technicalComponent: 'Canary Traffic Split (5% -> 25% -> 100%)',
        roleInSystem: 'Caps bug blast radius while Prometheus checks p99 & 5xx metrics',
      },
      {
        indianElement: 'Sliding barricade back to old road in 2 seconds',
        technicalComponent: 'ALB / Argo Rollouts Instant Traffic Rollback',
        roleInSystem: 'Eliminates slow 10-minute re-deploy rollbacks during incidents',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Expand-and-Contract Database Migrations (The Golden Rule)',
        detail:
          'Both Blue (v1.4) and Green (v1.5) share the SAME live PostgreSQL database during cutover! Never run destructive `ALTER TABLE DROP COLUMN` in the same release. Step 1 (Expand): add new column & dual-write. Step 2: migrate reads. Step 3 (Contract): drop old column next release.',
      },
      {
        stepTitle: 'Automated Metric Analysis (Argo Rollouts)',
        detail:
          'Argo Rollouts queries Prometheus every 60 seconds during Canary: if `error_rate > 0.5%` or `p99 > 400ms`, it automatically aborts and restores 100% traffic to Blue.',
      },
      {
        stepTitle: 'Decouple Deploy From Release via Feature Flags',
        detail:
          'Ship dark code to production behind a server-side Feature Flag, enable it for internal QA and 1% of Mumbai users first, and toggle it off in 200 ms without even redeploying containers.',
      },
      {
        stepTitle: 'Shadow Traffic Mirroring for High-Risk Rewrites',
        detail:
          'Before sending real customers onto a rewritten pricing engine, Envoy/Istio mirrors a live copy of production read traffic to Green asynchronously and discards Green’s replies while comparing latency and output diffs.',
      },
    ],
    mermaidTitle: 'Parallel Flyover Canary -> Blue-Green Traffic Switch',
    mermaidCode: `flowchart LR
  LB["Ingress / ALB Barricade"] -->|"95% -> 0%"| Blue["Blue v1.4 (Old Highway)"]
  LB -->|"5% -> 100%"| Green["Green v1.5 (New Flyover)"]
  Prom["Prometheus Metric Watch"] -. "5xx > 0.5%? Instant Rollback!" .-> LB`,
    codeLanguage: 'yaml',
    codeFileName: 'argo-canary-rollout.yaml',
    codeSnippet: `apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata: { name: checkout-api }
spec:
  strategy:
    canary:
      steps:
        - setWeight: 5    # Send 5% cars onto new flyover first
        - pause: { duration: 5m }
        - setWeight: 25
        - pause: { duration: 5m }
        - setWeight: 100  # Full traffic cutover once metrics stay green`,
    productionReality: {
      tatkalSpikeFailure:
        'Deploying a breaking DB column rename during a Blue-Green switch crashes Blue immediately—making rollback impossible!',
      seniorEngineerFix:
        'Enforce backwards-compatible Expand-and-Contract Flyway/Liquibase migrations so v(N) and v(N+1) always work safely against the same schema.',
      beginnerJugaadMistake:
        'Using DNS TTL changes for Blue-Green cutover (ISPs cache old DNS records for hours) instead of switching at the Load Balancer / Service Mesh layer.',
    },
  },
  {
    id: 'devops-iac-observability',
    domain: 'devops',
    domainLabel: 'DevOps & CI/CD',
    title: 'Infrastructure as Code (Terraform) & Observability (MELT)',
    shortTitle: 'Terraform IaC & OTel',
    analogyTagline: 'Architect’s Master Blueprint + Society Electricity Meter & CCTV Room',
    complexityOrSlo: 'Reproducible Cloud Rebuild: <15 min · MTTD Incidents: <2 min',
    desiStory: [
      'Imagine constructing a 12-floor apartment building purely by telling masons verbally, "Put a pillar here, add a tap there" (ClickOps in the AWS Console). If a fire ever damages Floor 4 or you want an identical second tower in Pune, nobody remembers which pipes go where! Terraform is the signed Vastu & architectural CAD blueprint stored in Git: run `terraform apply` and it builds identical VPCs, RDS clusters, and firewalls every single time.',
      'Once residents move in, how do you spot a water leak before the basement floods? Your building has three eyes: Electricity/Water Meters (Metrics—Prometheus), Visitor Logbooks (Structured Logs—Loki), and CCTV tracking one courier from gate to flat (Distributed Traces—OpenTelemetry). Together, those three pillars form Observability.',
    ],
    mappingTable: [
      {
        indianElement: 'Signed Architectural CAD Blueprint',
        technicalComponent: 'Terraform HCL Modules in Git',
        roleInSystem: 'Defines VPCs, EKS, RDS, and IAM reproducibly with PR review',
      },
      {
        indianElement: 'Building Electricity & Water Meters',
        technicalComponent: 'Metrics (Prometheus / Micrometer RED: Rate, Errors, Duration)',
        roleInSystem: 'Triggers instant PagerDuty alerts on SLO burn',
      },
      {
        indianElement: 'CCTV tracking 1 courier from Main Gate to Flat 804',
        technicalComponent: 'Distributed Tracing (OpenTelemetry traceparent ID)',
        roleInSystem: 'Pinpoints which exact microservice or SQL query took 1,800ms',
      },
      {
        indianElement: 'Society Gate Register Logbook',
        technicalComponent: 'Structured JSON Logs (with traceId)',
        roleInSystem: 'Provides exact error context for root-cause debugging',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Remote State Locking Prevents Team Collisions',
        detail:
          'Store `terraform.tfstate` in encrypted S3/GCS with state locking so two engineers running `terraform apply` simultaneously never corrupt live cloud networking.',
      },
      {
        stepTitle: 'Alert on Symptoms (SLO Burn), Not Causes',
        detail:
          'Page engineers when checkout 5xx error rate or p99 latency threatens user SLO—not every time a single pod’s CPU briefly touches 82% at 3 AM.',
      },
      {
        stepTitle: 'W3C Trace Context Correlation Across Microservices',
        detail:
          'OpenTelemetry injects one `traceparent` HTTP/Kafka header at the API Gateway and stamps that same `traceId` into every JSON log line and SQL span so clicking one slow alert jumps straight to the exact offending query.',
      },
      {
        stepTitle: 'High-Cardinality Label Guardrails & Tail Sampling',
        detail:
          'Keep Prometheus metric labels low-cardinality (route, status, region—never raw `userId` or `orderId`), and use OTel Tail Sampling to keep 100% of error/slow traces while sampling 5% of fast healthy traffic.',
      },
    ],
    mermaidTitle: 'Terraform Blueprint + 3-Pillar OpenTelemetry Observability',
    mermaidCode: `flowchart LR
  TF["Terraform Git Blueprint"] --> Cloud["AWS / GCP Production Infra"]
  Cloud --> M["Metrics (Prometheus)"]
  Cloud --> T["Traces (OTel / Tempo)"]
  Cloud --> L["JSON Logs (Loki)"]
  M --> Graf["Unified Grafana SLO Dashboard"]
  T --> Graf
  L --> Graf`,
    codeLanguage: 'hcl',
    codeFileName: 'main.tf',
    codeSnippet: `# Vastu Blueprint in Code: Repeatable, locked, zero manual Console clicking
terraform {
  backend "s3" {
    bucket       = "acme-prod-tfstate"
    key          = "mumbai/vpc.tfstate"
    region       = "ap-south-1"
    use_lockfile = true # Prevents 2 engineers editing infra simultaneously
  }
}

resource "aws_db_instance" "orders_pg" {
  identifier     = "orders-prod-pg16"
  engine         = "postgres"
  instance_class = "db.r7g.xlarge"
  multi_az       = true # Automatic standby in second Mumbai AZ
  storage_encrypted = true
}`,
    productionReality: {
      tatkalSpikeFailure:
        'An engineer manually tweaks an AWS Security Group in the Console during an incident (Configuration Drift); the next Terraform run wipes the fix and re-breaks production!',
      seniorEngineerFix:
        'Enforce read-only production console IAM for daily work, run automated hourly Terraform drift detection, and correlate Logs + Metrics + Traces via OTel traceId.',
      beginnerJugaadMistake:
        'Committing terraform.tfstate (which contains plaintext DB passwords) into GitHub, or putting unbounded userId tags into Prometheus metrics (crashing Prometheus RAM).',
    },
  },
];
