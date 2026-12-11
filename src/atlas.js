/* SDE ARENA — All-in-One Software Engineering Concept Atlas & 100% Free Resource Directory.
   Covers every domain needed for today's SDE market: DSA, System Design, Data Modeling,
   SQL, Networking/Protocols, DevOps/Cloud, Modern AI/LLMs/Agents, and Security/Concurrency. */

export const ATLAS_DOMAINS = [
  { id: 'dsa', label: 'Data Structures & Algos', short: 'DSA', color: '#26d0b1', desc: 'Memory layouts, pointers, trees, heaps, graphs, tries & Big-O intuition.' },
  { id: 'system-design', label: 'System Design', short: 'System Design', color: '#38bdf8', desc: 'Load balancers, caching, sharding, CAP, Kafka, rate limiters & microservices.' },
  { id: 'data-modeling', label: 'Data Modeling & Engines', short: 'Data Modeling', color: '#a78bfa', desc: '3NF ERDs, Star Schema OLAP, NoSQL access patterns, B-Tree vs LSM-Tree.' },
  { id: 'sql', label: 'SQL & Databases', short: 'SQL', color: '#f5b056', desc: 'Visual joins, window functions, composite indexes, EXPLAIN & ACID/MVCC.' },
  { id: 'protocols', label: 'Networking & Protocols', short: 'Protocols', color: '#64a6ff', desc: 'TCP/TLS 1.3, DNS, HTTP/1-3 QUIC, REST vs GraphQL vs gRPC, OAuth 2.0 & JWT.' },
  { id: 'devops', label: 'DevOps, Cloud & K8s', short: 'DevOps', color: '#34d399', desc: 'CI/CD canary rollouts, Kubernetes control plane, Terraform/GitOps & OpenTelemetry.' },
  { id: 'ai', label: 'AI, LLMs & Agents', short: 'AI / LLMs', color: '#f472b6', desc: 'Transformers, RAG & vector search, MCP tool-calling agents, evals & KV caching.' },
  { id: 'security', label: 'Security, Async & Craft', short: 'Security & Arch', color: '#fb923c', desc: 'OWASP Zero Trust, event loops vs threads/locks & Hexagonal Clean Architecture.' },
];

export const ATLAS_CONCEPTS = [
  /* ==================== 1. DATA STRUCTURES & ALGORITHMS ==================== */
  {
    id: 'dsa-array', domain: 'dsa', level: 'Core', title: 'Arrays & Dynamic Arrays',
    summary: 'Contiguous memory slots giving O(1) indexed access and unbeatable CPU cache locality; dynamic arrays double capacity when full for O(1) amortized appends.',
    analogy: 'Like numbered lockers side-by-side in a hallway — jumping straight to locker #42 takes one step, but squeezing a new locker into the middle forces everyone to shift down.',
    facts: [
      ['Random Access', 'O(1)'],
      ['Append (End)', 'O(1) amortized'],
      ['Insert / Delete Middle', 'O(n) shift'],
      ['Best Patterns', 'Two Pointers, Sliding Window, Prefix Sums'],
    ],
    snippet: `// Sliding Window O(n): max sum of k contiguous elements
let win = nums.slice(0, k).reduce((a, b) => a + b, 0), best = win;
for (let i = k; i < nums.length; i++) {
  win += nums[i] - nums[i - k];
  best = Math.max(best, win);
}`,
    interview: 'Explain why dynamic array doubling gives O(1) amortized append (geometric sum 1+2+4+...+n = 2n copies across n appends) and why contiguous arrays outperform linked lists due to CPU L1/L2 cache lines.',
    refs: [
      { label: 'VisuAlgo — Interactive Array & Sorting Visualizations (Free)', url: 'https://visualgo.net/en' },
      { label: 'Big-O Cheat Sheet (Free)', url: 'https://www.bigocheatsheet.com/' },
    ],
  },
  {
    id: 'dsa-linked-list', domain: 'dsa', level: 'Core', title: 'Linked Lists (Singly & Doubly)',
    summary: 'Heap-allocated nodes connected by pointers. Inserting or deleting a known node takes O(1) without shifting elements, powering LRU caches and deques.',
    analogy: 'Like a treasure hunt where each clue holds the address of the next spot — easy to re-route one clue, slow to jump straight to clue #50.',
    facts: [
      ['Prepend / Unlink Known Node', 'O(1)'],
      ['Search by Index or Value', 'O(n)'],
      ['Key Interview Pattern', 'Fast & Slow Pointers (Floyd Cycle)'],
      ['Real Production Use', 'LRU Cache (HashMap + Doubly Linked List)'],
    ],
    snippet: `// Reverse Singly Linked List in O(n) time, O(1) space
let prev = null, curr = head;
while (curr) {
  const next = curr.next;
  curr.next = prev;
  prev = curr;
  curr = next;
}
return prev;`,
    interview: 'Always use a dummy sentinel head node to eliminate edge-case bugs when modifying head/tail, and pair a Doubly Linked List with a Hash Map to build an O(1) LRU Cache.',
    refs: [
      { label: 'VisuAlgo — Linked List Visualizer (Free)', url: 'https://visualgo.net/en/list' },
      { label: 'CP-Algorithms — Open DSA Reference (Free)', url: 'https://cp-algorithms.com/' },
    ],
  },
  {
    id: 'dsa-stack-queue', domain: 'dsa', level: 'Core', title: 'Stacks, Queues & Monotonic Deques',
    summary: 'Constrained linear structures that enforce strict ordering: LIFO (Stack) for recursion/parsing/backtracking and FIFO (Queue) for BFS, buffering, and scheduling.',
    analogy: 'A Stack is a pile of cafeteria trays (last placed, first taken); a Queue is a coffee shop line (first arrived, first served).',
    facts: [
      ['Push / Pop / Enqueue / Dequeue', 'O(1)'],
      ['Stack Patterns', 'Valid Parentheses, Monotonic Stack, DFS'],
      ['Queue Patterns', 'Level-order BFS, Rate Limiter Window, Task Queue'],
      ['Backing Structure', 'Array or Circular Ring Buffer'],
    ],
    snippet: `// Monotonic Stack O(n): Next Greater Element
const stack = [], res = Array(nums.length).fill(-1);
for (let i = 0; i < nums.length; i++) {
  while (stack.length && nums[stack.at(-1)] < nums[i]) {
    res[stack.pop()] = nums[i];
  }
  stack.push(i);
}`,
    interview: 'Recognize monotonic stacks whenever a problem asks for "next greater/smaller element" or "largest rectangle/trapping rainwater" — every index is pushed and popped at most once -> O(n).',
    refs: [
      { label: 'VisuAlgo — Stack & Queue Visualizer (Free)', url: 'https://visualgo.net/en/list' },
      { label: 'MIT OpenCourseWare 6.006 Algorithms (Free)', url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/' },
    ],
  },
  {
    id: 'dsa-hashmap', domain: 'dsa', level: 'Core', title: 'Hash Maps & Collision Resolution',
    summary: 'Maps arbitrary keys to array buckets using a hash function for O(1) average lookup, insert, and delete, handling collisions via separate chaining or open addressing.',
    analogy: 'Like coat check tickets sorted into numbered cubbies by the last two digits — instant retrieval unless too many coats hash to the same cubby.',
    facts: [
      ['Get / Put / Delete (Avg)', 'O(1)'],
      ['Worst-case (Hash Flood)', 'O(n) — mitigated by randomized SipHash / tree bins'],
      ['Load Factor Resize', 'Rehash at ~0.75 into 2x table'],
      ['Common Use', 'Frequency counters, deduplication, memoization, indexing'],
    ],
    snippet: `// Classic O(n) Two-Sum using Hash Map complement lookup
const seen = new Map();
for (let i = 0; i < nums.length; i++) {
  const need = target - nums[i];
  if (seen.has(need)) return [seen.get(need), i];
  seen.set(nums[i], i);
}`,
    interview: 'Mention load factor rehashing, separate chaining vs open addressing (Robin Hood / SwissTable for CPU cache speed), and why Java converts deep hash buckets into balanced Red-Black trees.',
    refs: [
      { label: 'VisuAlgo — Hash Table Visualizer (Free)', url: 'https://visualgo.net/en/hashtable' },
      { label: 'MDN JavaScript Map & Set Guide (Free)', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map' },
    ],
  },
  {
    id: 'dsa-trees', domain: 'dsa', level: 'Core', title: 'Trees, BSTs & Balanced B+ Trees',
    summary: 'Hierarchical structures storing sorted data with O(log n) search when balanced. Self-balancing AVL/Red-Black trees govern memory maps while B+ Trees power relational DB indexes.',
    analogy: 'Like a library directory: at every branch you eliminate half the remaining shelves until you reach the exact book.',
    facts: [
      ['Balanced Search / Insert / Delete', 'O(log n)'],
      ['Skewed Unbalanced Worst Case', 'O(n) (degrades to linked list)'],
      ['Traversals', 'Pre-order, In-order (sorted BST), Post-order, Level BFS'],
      ['Disk Variant', 'B+ Tree stores linked leaf pages for fast range scans'],
    ],
    snippet: `// Iterative Level-Order Traversal (BFS) in O(n)
const q = root ? [root] : [], levels = [];
while (q.length) {
  const size = q.length, row = [];
  for (let i = 0; i < size; i++) {
    const node = q.shift();
    row.push(node.val);
    if (node.left) q.push(node.left);
    if (node.right) q.push(node.right);
  }
  levels.push(row);
}`,
    interview: 'Clarify why databases prefer high-fan-out B+ Trees over binary trees: fewer disk page fetches (a 3-level B+ Tree can index tens of millions of rows in 3 I/Os).',
    refs: [
      { label: 'VisuAlgo — BST & AVL Tree Visualizer (Free)', url: 'https://visualgo.net/en/bst' },
      { label: 'USFCA B+ Tree Interactive Visualizer (Free)', url: 'https://www.cs.usfca.edu/~galles/visualization/BPlusTree.html' },
    ],
  },
  {
    id: 'dsa-heap', domain: 'dsa', level: 'Core', title: 'Heaps & Priority Queues',
    summary: 'A complete binary tree stored compactly inside an array where every parent is <= (min-heap) or >= (max-heap) its children, yielding O(1) min/max peek and O(log n) updates.',
    analogy: 'Like a hospital ER triage board — you do not sort every patient alphabetically; you always keep the most urgent patient right at the top.',
    facts: [
      ['Peek Min / Max', 'O(1)'],
      ['Push / Extract-Min', 'O(log n)'],
      ['Build Heap (Heapify)', 'O(n) bottom-up'],
      ['Top Interview Uses', 'Top-K Elements, Merge K Sorted Lists, Median Stream, Dijkstra'],
    ],
    snippet: `// Index math inside a 0-indexed backing array:
const parent = i => Math.floor((i - 1) / 2);
const left   = i => 2 * i + 1;
const right  = i => 2 * i + 2;
// Maintain Top-K largest using a Min-Heap of size K -> O(n log k)!`,
    interview: 'Always explain why finding Top-K largest items uses a MIN-heap of size K (popping the smallest whenever size > K) so memory stays O(k) and time is O(n log k) instead of O(n log n).',
    refs: [
      { label: 'VisuAlgo — Binary Heap Visualizer (Free)', url: 'https://visualgo.net/en/heap' },
      { label: 'Python heapq Official Docs (Free)', url: 'https://docs.python.org/3/library/heapq.html' },
    ],
  },
  {
    id: 'dsa-graph', domain: 'dsa', level: 'Core', title: 'Graphs, Shortest Path & Topo Sort',
    summary: 'Models networks, dependencies, and maps via vertices and edges (usually Adjacency Lists). Core algorithms: BFS (unweighted shortest path), Dijkstra (non-negative weights), Kahn’s Topo Sort, and Union-Find.',
    analogy: 'Like a city transit map — stations are nodes, tracks are edges with travel times, and Dijkstra always expands the nearest unvisited station next.',
    facts: [
      ['BFS / DFS Complexity', 'O(V + E)'],
      ['Dijkstra (Min-Heap)', 'O((V + E) log V)'],
      ['Kahn’s Topological Sort', 'O(V + E) for DAG dependency ordering'],
      ['Union-Find (DSU)', 'O(α(n)) ≈ O(1) with path compression + union by rank'],
    ],
    snippet: `// Kahn's Topological Sort (Build order / Course Schedule)
const q = nodes.filter(u => indegree[u] === 0), order = [];
while (q.length) {
  const u = q.shift(); order.push(u);
  for (const v of adj[u]) if (--indegree[v] === 0) q.push(v);
}
// Cycle exists iff order.length < nodes.length`,
    interview: 'State graph representation trade-offs up front: Adjacency List O(V+E) for sparse real-world graphs vs Adjacency Matrix O(V²) for dense graphs or O(1) edge lookup.',
    refs: [
      { label: 'VisuAlgo — Graph Traversal & Shortest Path (Free)', url: 'https://visualgo.net/en/sssp' },
      { label: 'Red Blob Games — Interactive Pathfinding & A* Guide (Free)', url: 'https://www.redblobgames.com/pathfinding/a-star/introduction.html' },
    ],
  },
  {
    id: 'dsa-trie-bloom', domain: 'dsa', level: 'Intermediate', title: 'Tries (Prefix Trees) & Bloom Filters',
    summary: 'Tries index strings character-by-character for O(L) prefix autocomplete & IP routing. Bloom filters use k hashes over a compact bit array to test membership with 0% false negatives.',
    analogy: 'A Trie is a cascading phone menu by prefix; a Bloom Filter is a bouncer with a fast checklist who can guarantee "definitely not on the list" in microseconds.',
    facts: [
      ['Trie Insert / Prefix Search', 'O(L) where L = word length'],
      ['Bloom Filter Space', '~10 bits per key for 1% false positive rate'],
      ['Bloom Guarantee', 'Zero false negatives; small tunable false positives'],
      ['Real Uses', 'Search typeahead, RocksDB/Cassandra SSTable skip, Spellcheck'],
    ],
    snippet: `// Trie prefix insert in O(word.length)
let node = root;
for (const ch of word) {
  node.children[ch] ||= { children: {}, isEnd: false };
  node = node.children[ch];
}
node.isEnd = true;`,
    interview: 'Connect Bloom Filters to storage engines (LSM-Trees) and caches: checking a tiny in-RAM Bloom filter avoids millions of wasted disk lookups for non-existent keys.',
    refs: [
      { label: 'Sam Rose — Interactive Bloom Filter Explainer (Free)', url: 'https://samwho.dev/bloom-filters/' },
      { label: 'USFCA Trie Visualizer (Free)', url: 'https://www.cs.usfca.edu/~galles/visualization/Trie.html' },
    ],
  },

  /* ==================== 2. SYSTEM DESIGN & DISTRIBUTED SYSTEMS ==================== */
  {
    id: 'sd-lb-chash', domain: 'system-design', level: 'Core', title: 'Load Balancing, CDN & Consistent Hashing',
    summary: 'Edge CDNs serve static assets near users while L4/L7 load balancers distribute dynamic traffic. Consistent hashing with virtual nodes minimizes key movement when stateful shards scale.',
    analogy: 'Like a restaurant host seating parties across open tables — and consistent hashing ensures adding one new server only moves a small slice of neighboring tables.',
    facts: [
      ['L4 vs L7 Load Balancer', 'L4 routes TCP/IP packets fast; L7 inspects HTTP paths/headers'],
      ['CDN Impact', 'Cuts p95 latency & offloads 80%+ static origin bandwidth'],
      ['Consistent Hashing', 'Adding/removing a node remaps only ~K/N keys'],
      ['Virtual Nodes', 'Prevents hot spots and smooths load distribution'],
    ],
    snippet: `// Why naive hash(key) % N breaks on scaling:
// Changing N=4 -> N=5 remaps ~80% of cached keys (cache stampede!)
// Consistent Hashing maps nodes & keys onto [0, 2^32 - 1] ring -> only ~1/N keys move.`,
    interview: 'In system design interviews, distinguish stateless app tier load balancing (round-robin / least-connections) from stateful cache/DB routing (consistent hashing with virtual nodes).',
    refs: [
      { label: 'System Design Primer — Free Open-Source GitHub Guide', url: 'https://github.com/donnemartin/system-design-primer' },
      { label: 'Sam Rose — Interactive Load Balancing Visual Guide (Free)', url: 'https://samwho.dev/load-balancing/' },
    ],
  },
  {
    id: 'sd-caching', domain: 'system-design', level: 'Core', title: 'Caching Strategies & Eviction (LRU/LFU)',
    summary: 'Caches trade freshness for sub-millisecond reads. Master Cache-Aside, Write-Through, Write-Back, TTLs, and stampede mitigation (request coalescing / probabilistic early refresh).',
    analogy: 'Like keeping your most-used recipe cards on the kitchen counter instead of walking to the basement archive for every meal.',
    facts: [
      ['Cache-Aside (Lazy)', 'App reads cache -> on miss loads DB & populates cache'],
      ['Write-Through', 'Writes go to cache + DB synchronously (consistent, higher write latency)'],
      ['Thundering Herd Fix', 'Singleflight lock + jittered TTL prevents simultaneous DB meltdown'],
      ['Eviction Policies', 'LRU (recency), LFU (frequency), W-TinyLFU'],
    ],
    snippet: `// Cache-Aside with Jittered TTL (prevents synchronized expiration storms)
let item = await redis.get(key);
if (!item) {
  item = await singleflight(key, () => db.findProduct(id));
  const ttl = 300 + Math.floor(Math.random() * 60); // 300-360s jitter
  await redis.set(key, JSON.stringify(item), { EX: ttl });
}`,
    interview: 'Always ask: "What is the acceptable staleness window, what happens if the cache dies completely, and how do we prevent a hot-key cache stampede?"',
    refs: [
      { label: 'Redis Documentation — Caching Patterns (Free)', url: 'https://redis.io/docs/latest/develop/use/patterns/' },
      { label: 'AWS Builders Library — Caching Challenges & Strategies (Free)', url: 'https://aws.amazon.com/builders-library/caching-challenges-and-strategies/' },
    ],
  },
  {
    id: 'sd-sharding-cap', domain: 'system-design', level: 'Senior', title: 'Sharding, Replication & CAP / PACELC',
    summary: 'Replication scales reads and adds fault tolerance; horizontal sharding scales writes past a single node. Under network partitions (P), distributed systems trade Consistency (CP) vs Availability (AP).',
    analogy: 'Replication is printing copies of a ledger in multiple offices; sharding is splitting the ledger A–M and N–Z across two buildings.',
    facts: [
      ['CAP Theorem', 'During a network partition (P), choose CP (reject stale) or AP (serve maybe-stale)'],
      ['PACELC Extension', 'Even WITHOUT a partition (E), trade Latency (L) vs Consistency (C)'],
      ['Shard Key Trap', 'Low-cardinality or monotonic keys (e.g., timestamp) create hot shards'],
      ['Replication Lag', 'Use read-your-own-writes routing to primary after user mutations'],
    ],
    snippet: `// Picking a high-cardinality Shard Key:
// BAD:  shard_key = country_code   -> US shard gets 70% of traffic (hotspot!)
// GOOD: shard_key = tenant_id / user_id -> balanced distribution & local joins`,
    interview: 'Explain both CAP and PACELC, and highlight the real operational headaches of sharding: cross-shard joins, distributed transactions, and live rebalancing.',
    refs: [
      { label: 'Martin Kleppmann — Distributed Systems Lecture Notes (Free)', url: 'https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf' },
      { label: 'Architecture Center — Data Partitioning Guidance (Free)', url: 'https://learn.microsoft.com/en-us/azure/architecture/best-practices/data-partitioning' },
    ],
  },
  {
    id: 'sd-event-kafka', domain: 'system-design', level: 'Senior', title: 'Event-Driven Systems, Kafka & Outbox',
    summary: 'Append-only partitioned logs decouple producers and consumers, absorb traffic spikes, and enable replay. Combine the Transactional Outbox with idempotent consumers for reliable delivery.',
    analogy: 'Like a numbered conveyor belt where multiple specialized teams each read at their own pace without slowing down the factory floor.',
    facts: [
      ['Ordering Guarantee', 'Strictly ordered WITHIN a partition (key by entity_id)'],
      ['Delivery Semantics', 'At-least-once + Idempotent consumer = effective exactly-once'],
      ['Transactional Outbox', 'Write DB row + outbox event in ONE local ACID transaction'],
      ['Poison Pills', 'Route repeated failures to a Dead-Letter Queue (DLQ) with alerts'],
    ],
    snippet: `-- Transactional Outbox prevents dual-write inconsistency:
BEGIN;
  INSERT INTO orders (id, user_id, total) VALUES ($1, $2, $3);
  INSERT INTO outbox_events (id, topic, payload) VALUES ($4, 'orders.created', $5);
COMMIT; -- Relay/CDC publishes outbox rows reliably to Kafka`,
    interview: 'Calling out the "dual-write problem" (writing to DB and Kafka separately without an Outbox or CDC) and consumer idempotency immediately signals Senior+ depth.',
    refs: [
      { label: 'Apache Kafka Official Documentation (Free)', url: 'https://kafka.apache.org/documentation/' },
      { label: 'Microservices.io — Transactional Outbox Pattern (Free)', url: 'https://microservices.io/patterns/data/transactional-outbox.html' },
    ],
  },
  {
    id: 'sd-resilience', domain: 'system-design', level: 'Senior', title: 'Rate Limiting, Circuit Breakers & Backoff',
    summary: 'Protect services from overload and cascading failure using Token Bucket / Sliding Window rate limiters, timeouts, exponential backoff with jitter, bulkheads, and circuit breakers.',
    analogy: 'Like electrical fuses and highway on-ramp meters — shedding excess load gracefully keeps the entire grid from blacking out.',
    facts: [
      ['Token Bucket', 'Allows short bursts up to bucket capacity while enforcing average rate'],
      ['Sliding Window Log/Counter', 'Smooths boundary spikes between fixed time windows'],
      ['Retry Storm Cure', 'Capped retries + Exponential Backoff + Full Jitter'],
      ['Circuit Breaker', 'CLOSED -> OPEN (fail fast) -> HALF-OPEN (probe recovery)'],
    ],
    snippet: `// Exponential Backoff with Full Jitter
const maxDelay = Math.min(capMs, baseMs * 2 ** attempt);
const sleepMs = Math.floor(Math.random() * maxDelay);
// Always pair with a strict per-request timeout + retry budget!`,
    interview: 'Mention where rate limiters live (API Gateway backed by Redis Lua atomic scripts) and why retrying without jitter or caps turns minor blips into total outages.',
    refs: [
      { label: 'AWS Builders Library — Timeouts, Retries & Backoff with Jitter (Free)', url: 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/' },
      { label: 'Martin Fowler — Circuit Breaker Pattern (Free)', url: 'https://martinfowler.com/bliki/CircuitBreaker.html' },
    ],
  },
  {
    id: 'sd-microservices', domain: 'system-design', level: 'Staff', title: 'Microservices, API Gateway & Saga Pattern',
    summary: 'Start with a modular monolith; split into independently deployable services along clear domain boundaries only when team scale requires it. Coordinate multi-service workflows with Sagas.',
    analogy: 'Like independent restaurant kitchens sharing one front host (API Gateway) — each owns its pantry (database), and if one course cancels, a compensating action adjusts the bill.',
    facts: [
      ['Modular Monolith First', 'Faster iteration & ACID transactions before paying network tax'],
      ['Database per Service', 'Eliminates hidden schema coupling across teams'],
      ['Saga Pattern', 'Sequence of local transactions + compensating undo steps (no 2PC lock)'],
      ['Idempotency Key', 'Safe client retries on POST /payments using unique request ID'],
    ],
    snippet: `// Idempotent Payment Endpoint Contract:
POST /v1/charges
Idempotency-Key: 9b2f7e4a-8c11-4d30-a1f2-0e8b3c1d7a99
// Server stores key + result atomically -> safe retries never double-charge!`,
    interview: 'Strong Staff/Principal candidates never blindly pitch microservices — they weigh team size, deployment autonomy, and operational complexity against a modular monolith.',
    refs: [
      { label: 'Martin Fowler — Microservices Resource Guide (Free)', url: 'https://martinfowler.com/microservices/' },
      { label: 'Stripe Engineering — Designing Robust Idempotent APIs (Free)', url: 'https://stripe.com/blog/idempotency' },
    ],
  },

  /* ==================== 3. DATA MODELING & DATABASE INTERNALS ==================== */
  {
    id: 'dm-normalization', domain: 'data-modeling', level: 'Core', title: 'Relational Modeling & Normalization (1NF–3NF)',
    summary: 'Structure operational (OLTP) tables so every fact lives in one authoritative place (3NF), enforced by Primary Keys, Foreign Keys, and Constraints, then denormalize only measured hot paths.',
    analogy: 'Like storing a customer’s address once in a master address book instead of rewriting it on every invoice — updating it once updates everywhere.',
    facts: [
      ['1NF', 'Atomic column values; no repeating comma-separated lists'],
      ['2NF', 'No partial dependency on part of a composite primary key'],
      ['3NF', 'No transitive dependencies ("the key, the whole key, and nothing but the key")'],
      ['When to Denormalize', 'Snapshot historical order price or precompute high-read counters'],
    ],
    snippet: `CREATE TABLE orders (
  order_id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id     BIGINT NOT NULL REFERENCES users(user_id),
  total_cents INT NOT NULL CHECK (total_cents >= 0),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);`,
    interview: 'Always store money as integer minor units (`total_cents`) or `NUMERIC(12,2)` — never IEEE-754 floating point (`FLOAT`/`DOUBLE`), and snapshot prices on `order_items` so catalog edits do not rewrite past invoices.',
    refs: [
      { label: 'PostgreSQL Official Documentation — Data Definition (Free)', url: 'https://www.postgresql.org/docs/current/ddl.html' },
      { label: 'SQLBolt — Interactive SQL & Table Modeling Lessons (Free)', url: 'https://sqlbolt.com/' },
    ],
  },
  {
    id: 'dm-star-schema', domain: 'data-modeling', level: 'Intermediate', title: 'OLAP Dimensional Modeling (Star vs Snowflake)',
    summary: 'Analytical warehouses organize massive event logs into central numerical Fact tables surrounded by descriptive Dimension tables (Star Schema) for fast BI aggregations.',
    analogy: 'Like a sales receipt ledger in the center surrounded by lookup binders for Customers, Dates, Products, and Stores.',
    facts: [
      ['OLTP vs OLAP', 'Row-oriented point writes (Postgres) vs Columnar scans (ClickHouse/Snowflake)'],
      ['Fact Table', 'High-volume numeric measurements + foreign keys (e.g., revenue, qty)'],
      ['Dimension Table', 'Rich text attributes for filtering/grouping (region, category, date)'],
      ['SCD Type 2', 'Tracks historical attribute changes with `valid_from` / `valid_to` dates'],
    ],
    snippet: `-- Star Schema Analytical Query (fast single-hop joins + columnar scan)
SELECT d.quarter, p.category, SUM(f.revenue_cents) / 100.0 AS revenue
FROM fact_sales f
JOIN dim_date d    ON f.date_key = d.date_key
JOIN dim_product p ON f.product_key = p.product_key
WHERE d.year = 2026
GROUP BY d.quarter, p.category;`,
    interview: 'Explain Slowly Changing Dimensions (SCD Type 2) — e.g., when a customer upgrades from Free to Enterprise, keeping historical rows tied to their tier at the time of purchase.',
    refs: [
      { label: 'Kimball Group — Dimensional Modeling Techniques (Free)', url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/' },
      { label: 'ClickHouse Docs — Columnar OLAP Modeling Guide (Free)', url: 'https://clickhouse.com/docs/en/data-modeling/schema-design' },
    ],
  },
  {
    id: 'dm-nosql', domain: 'data-modeling', level: 'Intermediate', title: 'NoSQL Access-Pattern Data Modeling',
    summary: 'Unlike relational databases that model entities first, NoSQL systems (Key-Value, Document, Wide-Column, Graph) require designing partition keys and aggregates around known query patterns.',
    analogy: 'Instead of keeping flour, sugar, and eggs in separate jars (SQL joins), NoSQL pre-packs the exact meal kit you will grab at dinner time.',
    facts: [
      ['Key-Value (DynamoDB/Redis)', 'Single-table design with PK + SK composite keys'],
      ['Document (MongoDB/Cosmos)', 'Embed bounded 1:few sub-docs; reference unbounded 1:many'],
      ['Wide-Column (Cassandra)', 'One table per query; partition key + clustering sort columns'],
      ['Graph (Neo4j)', 'Index-free adjacency for deep multi-hop relationship traversals'],
    ],
    snippet: `// DynamoDB Single-Table Access Pattern Example:
// PK = "USER#42", SK = "PROFILE"         -> Fetch user profile
// PK = "USER#42", SK = "ORDER#2026-12-09" -> Query user's recent orders in 1 call!`,
    interview: 'Never embed an unbounded array (like millions of comments) inside a single document — document size limits (e.g., 16MB) and write amplification will break production.',
    refs: [
      { label: 'MongoDB Docs — Data Modeling Best Practices (Free)', url: 'https://www.mongodb.com/docs/manual/data-modeling/' },
      { label: 'AWS DynamoDB Developer Guide — Core Concepts (Free)', url: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.CoreComponents.html' },
    ],
  },
  {
    id: 'dm-btree-lsm', domain: 'data-modeling', level: 'Senior', title: 'Storage Engines: B+ Tree vs LSM-Tree + WAL',
    summary: 'Every database relies on a Write-Ahead Log (WAL) for crash durability plus either in-place B+ Tree pages (balanced reads/writes) or append-only LSM-Trees (ultra-high write throughput).',
    analogy: 'A B+ Tree is an organized binder you update in place; an LSM-Tree is a fast scratchpad you append to and periodically merge-sort into clean volumes overnight.',
    facts: [
      ['Write-Ahead Log (WAL)', 'Sequential append before mutating pages -> guarantees Durability (ACID)'],
      ['B+ Tree', '4–16KB fixed pages; predictable read latency; in-place random writes'],
      ['LSM-Tree', 'WAL + RAM MemTable -> Immutable SSTables + background Compaction'],
      ['Amplification Trade-off', 'B-Trees optimize read latency; LSM optimizes write throughput & compression'],
    ],
    snippet: `Write Path Comparison:
B+ Tree:   WAL append -> locate leaf page -> overwrite page (random disk I/O)
LSM-Tree:  WAL append -> RAM MemTable -> flush sorted SSTable (sequential I/O) -> compact`,
    interview: 'Understanding B+ Tree vs LSM-Tree (and how Bloom filters speed up LSM point reads) lets you justify Postgres vs Cassandra/RocksDB/ScyllaDB from first principles.',
    refs: [
      { label: 'CMU 15-445 Database Systems — Free Open Lectures & Notes', url: 'https://15445.courses.cs.cmu.edu/' },
      { label: 'RocksDB Architecture Guide (Free)', url: 'https://github.com/facebook/rocksdb/wiki/RocksDB-Overview' },
    ],
  },

  /* ==================== 4. SQL & QUERY OPTIMIZATION ==================== */
  {
    id: 'sql-joins', domain: 'sql', level: 'Core', title: 'SQL Joins & Execution Order Visually',
    summary: 'Master how SQL combines relational sets (INNER, LEFT, RIGHT, FULL OUTER, CROSS, Self-Join) and remember the logical execution order: FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT.',
    analogy: 'Think of LEFT JOIN as taking your full guest list (Table A) and stapling RSVP cards (Table B) where available — leaving blank spaces (NULL) for anyone who hasn’t replied.',
    facts: [
      ['INNER JOIN', 'Only rows matching in both A and B'],
      ['LEFT JOIN + IS NULL', 'Classic anti-join pattern to find rows in A missing from B'],
      ['ON vs WHERE Trap', 'Putting a right-table filter in WHERE silently turns LEFT JOIN into INNER JOIN!'],
      ['Physical Algorithms', 'Nested Loop, Hash Join (large unsorted), Merge Join (pre-sorted)'],
    ],
    snippet: `-- Anti-Join: find users who have NEVER placed an order
SELECT u.user_id, u.email
FROM users u
LEFT JOIN orders o ON o.user_id = u.user_id
WHERE o.order_id IS NULL;`,
    interview: 'Always watch for fan-out bugs when joining two 1:many tables before aggregating — aggregate inside a CTE first so `SUM()` does not double-count rows.',
    refs: [
      { label: 'PostgreSQL Tutorial & Official Query Docs (Free)', url: 'https://www.postgresql.org/docs/current/queries-table-expressions.html' },
      { label: 'SQLZoo — Free Interactive SQL Practice', url: 'https://sqlzoo.net/' },
    ],
  },
  {
    id: 'sql-windows', domain: 'sql', level: 'Core', title: 'Window Functions & CTEs',
    summary: 'Window functions compute rankings, running totals, and prior-row comparisons across related rows WITHOUT collapsing rows like `GROUP BY`. Pair with CTEs (`WITH`) for readable pipelines.',
    analogy: 'Unlike GROUP BY which folds an entire department into one summary line, a Window Function lets every employee see their own row alongside their department rank.',
    facts: [
      ['ROW_NUMBER()', 'Unique 1, 2, 3, 4 even on ties (best for deduplication)'],
      ['RANK() vs DENSE_RANK()', 'RANK skips after ties (1,1,3); DENSE_RANK does not (1,1,2)'],
      ['LAG() / LEAD()', 'Access previous/next row for MoM growth & sessionization'],
      ['Frame Clause', 'ROWS BETWEEN 6 PRECEDING AND CURRENT ROW (7-day rolling avg)'],
    ],
    snippet: `-- Top-2 highest-paid engineers per department using CTE + DENSE_RANK
WITH ranked AS (
  SELECT dept, name, salary,
         DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS rk
  FROM employees
)
SELECT dept, name, salary FROM ranked WHERE rk <= 2;`,
    interview: 'Window functions appear in almost every modern SDE and Data/Backend SQL round — know `ROW_NUMBER()` deduping, Top-N per group, and `LAG()` time-delta sessionization cold.',
    refs: [
      { label: 'PostgreSQL Official Window Functions Guide (Free)', url: 'https://www.postgresql.org/docs/current/tutorial-window.html' },
      { label: 'Mode SQL Tutorial — Window Functions (Free)', url: 'https://mode.com/sql-tutorial/sql-window-functions' },
    ],
  },
  {
    id: 'sql-indexes', domain: 'sql', level: 'Intermediate', title: 'Indexing Deep Dive & EXPLAIN ANALYZE',
    summary: 'Indexes trade extra write overhead and disk space for orders-of-magnitude faster lookups. Master composite index column ordering, covering indexes (`INCLUDE`), partial indexes, and reading `EXPLAIN ANALYZE`.',
    analogy: 'A composite index `(last_name, first_name)` works just like a printed phonebook — fast for searching by last name or both, useless if you only know the first name.',
    facts: [
      ['Leftmost Prefix Rule', 'Index (a, b) serves `a=?` and `a=? AND b=?`, NOT `b=?` alone'],
      ['Equality Before Range', 'Put equality columns first (`tenant_id=?`), range columns last (`created_at>?`)'],
      ['Covering Index', 'INCLUDE non-key columns -> Index Only Scan skips heap table reads'],
      ['SARGable Queries', 'Avoid `WHERE YEAR(created_at)=2026`; use range `>=` and `<` so index works!'],
    ],
    snippet: `-- Partial + Composite Index for active high-priority tickets:
CREATE INDEX idx_orders_tenant_date
  ON orders (tenant_id, created_at DESC)
  INCLUDE (total_cents)
  WHERE status = 'OPEN';
-- Always verify with: EXPLAIN (ANALYZE, BUFFERS) SELECT ...`,
    interview: 'Mention "equality columns before range columns" in composite indexes and SARGability (never wrap indexed columns in functions inside `WHERE`).',
    refs: [
      { label: 'Use The Index, Luke! — Free SQL Indexing Master Guide', url: 'https://use-the-index-luke.com/' },
      { label: 'PostgreSQL EXPLAIN Official Docs (Free)', url: 'https://www.postgresql.org/docs/current/using-explain.html' },
    ],
  },
  {
    id: 'sql-acid', domain: 'sql', level: 'Senior', title: 'ACID Transactions, MVCC & Isolation Levels',
    summary: 'Databases use Multi-Version Concurrency Control (MVCC) so readers never block writers. Isolation levels balance performance against anomalies (Dirty Read, Phantom Read, Write Skew).',
    analogy: 'MVCC gives every reader a timestamped photocopy of the ledger while writers update a fresh copy — preventing readers from seeing half-finished edits.',
    facts: [
      ['Read Committed', 'No dirty reads; each statement sees latest committed data'],
      ['Repeatable Read', 'Transaction holds one snapshot; prevents non-repeatable reads'],
      ['Serializable', 'Prevents Write Skew (e.g., two doctors going off-call simultaneously)'],
      ['Deadlock Fix', 'Always acquire row locks (`SELECT ... FOR UPDATE`) in deterministic ID order'],
    ],
    snippet: `-- Safe balance transfer with deterministic lock order (avoids deadlocks!)
BEGIN;
  SELECT balance FROM accounts WHERE id IN ($1, $2) ORDER BY id FOR UPDATE;
  UPDATE accounts SET balance = balance - $3 WHERE id = $1 AND balance >= $3;
  UPDATE accounts SET balance = balance + $3 WHERE id = $2;
COMMIT;`,
    interview: 'Be ready to explain Write Skew (two concurrent transactions reading overlapping sets and making disjoint updates) and how `SELECT ... FOR UPDATE` or `SERIALIZABLE` prevents double-spending.',
    refs: [
      { label: 'PostgreSQL Concurrency Control & MVCC Docs (Free)', url: 'https://www.postgresql.org/docs/current/mvcc.html' },
      { label: 'Jepsen — Consistency Models Visual Map (Free)', url: 'https://jepsen.io/consistency' },
    ],
  },

  /* ==================== 5. NETWORKING & PROTOCOLS ==================== */
  {
    id: 'proto-tcp-tls', domain: 'protocols', level: 'Core', title: 'TCP/IP, 3-Way Handshake & TLS 1.3',
    summary: 'TCP guarantees reliable, ordered, congestion-controlled byte streams over IP via SYN/SYN-ACK/ACK, while TLS 1.3 wraps the connection in authenticated encryption in just 1 round trip.',
    analogy: 'TCP is registered certified mail with numbered envelopes and delivery receipts; TLS 1.3 puts each letter inside a tamper-proof locked briefcase.',
    facts: [
      ['TCP vs UDP', 'TCP = reliable/ordered (HTTP, DB); UDP = low-latency/no-retry (Video, QUIC, DNS)'],
      ['3-Way Handshake', 'SYN -> SYN-ACK -> ACK establishes sequence numbers & window size'],
      ['TLS 1.3 Upgrade', '1-RTT handshake, Ephemeral Diffie-Hellman (Perfect Forward Secrecy)'],
      ['Connection Reuse', 'Keep-Alive & connection pooling avoid paying TCP+TLS handshakes per request'],
    ],
    snippet: `# Inspect live TLS 1.3 negotiation & timing from CLI:
curl -w "dns:%{time_namelookup} tcp:%{time_connect} tls:%{time_appconnect} ttfb:%{time_starttransfer}\\n" -o /dev/null -s https://example.com`,
    interview: 'Know how to read latency breakdowns (`DNS` vs `TCP connect` vs `TLS handshake` vs `TTFB`) and why connection pooling is mandatory between microservices and databases.',
    refs: [
      { label: 'RFC 8446 — TLS 1.3 Specification (Free)', url: 'https://datatracker.ietf.org/doc/html/rfc8446' },
      { label: 'Cloudflare Learning Center — What is TLS / TCP? (Free)', url: 'https://www.cloudflare.com/learning/ssl/transport-layer-security-tls/' },
    ],
  },
  {
    id: 'proto-http-dns', domain: 'protocols', level: 'Core', title: 'DNS Resolution & HTTP/1.1 → HTTP/2 → HTTP/3',
    summary: 'DNS translates human domains into IP addresses via cached hierarchy (Root -> TLD -> Authoritative). HTTP evolved from single-request HTTP/1.1 to multiplexed HTTP/2 to UDP/QUIC-based HTTP/3.',
    analogy: 'DNS is the Internet’s phonebook; HTTP/1.1 is one checkout lane, HTTP/2 puts multiple shoppers on one belt, and HTTP/3 gives every shopper an independent express lane.',
    facts: [
      ['DNS Record Types', 'A (IPv4), AAAA (IPv6), CNAME (alias), MX (mail), TXT (SPF/verify)'],
      ['HTTP/2', 'Binary framing, HPACK header compression, stream multiplexing over 1 TCP'],
      ['HTTP/3 (QUIC)', 'Built on UDP -> eliminates TCP Head-of-Line blocking & supports connection migration'],
      ['HTTP Caching', 'Cache-Control (`max-age`, `stale-while-revalidate`) + `ETag` conditional 304'],
    ],
    snippet: `# Trace DNS lookup path & check HTTP/2 or HTTP/3 support:
dig +trace api.example.com
curl -I --http2 https://example.com`,
    interview: 'Explain the difference between HTTP-level Head-of-Line blocking (fixed by HTTP/2) and TCP-level Head-of-Line blocking on lossy mobile networks (fixed by HTTP/3 over QUIC).',
    refs: [
      { label: 'MDN Web Docs — Evolution of HTTP (Free)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/Evolution_of_HTTP' },
      { label: 'High Performance Browser Networking — Free Online Book', url: 'https://hpbn.co/' },
    ],
  },
  {
    id: 'proto-api', domain: 'protocols', level: 'Intermediate', title: 'REST vs GraphQL vs gRPC vs WebSockets / SSE',
    summary: 'Choose the right wire protocol per use case: REST for cacheable public resources, GraphQL for flexible UI data graphs, gRPC for high-throughput typed RPC, and SSE/WebSockets for real-time streams.',
    analogy: 'REST is ordering set combo meals, GraphQL is a custom salad bar, gRPC is a high-speed pneumatic tube between kitchens, and WebSockets is an open phone call.',
    facts: [
      ['REST / JSON', 'Stateless HTTP verbs, universal tooling, CDN-friendly GET caching'],
      ['GraphQL', 'Single endpoint, zero over-fetching; must guard depth & batch with DataLoader'],
      ['gRPC + Protobuf', 'Compact binary schema over HTTP/2; bidirectional streaming & codegen'],
      ['SSE vs WebSocket', 'SSE is simple 1-way HTTP push (perfect for LLM token streaming); WS is full-duplex'],
    ],
    snippet: `// gRPC Protobuf Contract (strong typing + backward-compatible field numbers)
service OrderService {
  rpc GetOrder (GetOrderRequest) returns (OrderResponse);
  rpc StreamUpdates (OrderFilter) returns (stream OrderEvent);
}`,
    interview: 'Highlight why Server-Sent Events (SSE) beats WebSockets for one-way feeds and AI LLM streaming (works over standard HTTP/2 proxies, auto-reconnects, simpler auth).',
    refs: [
      { label: 'gRPC Official Documentation & Concepts (Free)', url: 'https://grpc.io/docs/what-is-grpc/core-concepts/' },
      { label: 'MDN Web Docs — WebSockets & Server-Sent Events (Free)', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events' },
    ],
  },
  {
    id: 'proto-oauth-jwt', domain: 'protocols', level: 'Intermediate', title: 'OAuth 2.0 (PKCE), OIDC, JWT & mTLS',
    summary: 'OAuth 2.0 delegates authorization, OpenID Connect (OIDC) adds user identity, signed JWTs enable stateless verification, and mTLS authenticates both client and server in zero-trust service meshes.',
    analogy: 'OIDC is your passport proving who you are; an OAuth Access Token is a hotel keycard granting temporary access to only your room.',
    facts: [
      ['AuthN vs AuthZ', 'Authentication = who are you (OIDC); Authorization = what can you do (OAuth/RBAC)'],
      ['Auth Code + PKCE', 'Modern standard for SPAs & mobile apps (replaces deprecated Implicit flow)'],
      ['JWT Security', 'Always verify `sig`, `exp`, `iss`, `aud` — never trust `alg: none` or put secrets in payload!'],
      ['Revocation Trade-off', 'Use short-lived access tokens (5–15m) + rotating HttpOnly refresh tokens'],
    ],
    snippet: `// JWT Structure (Base64Url encoded — signed, NOT encrypted!):
eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiJ1c2VyXzQyIiwic2NvcGUiOiJvcmRlcnM6cmVhZCIsImV4cCI6MTc5NzAwMDAwMH0.<RS256_SIG>`,
    interview: 'Never store JWTs in `localStorage` for high-security apps if XSS risk exists — prefer `HttpOnly; Secure; SameSite=Lax` cookies or BFF pattern, and explain why JWTs are signed (integrity) not encrypted (confidentiality).',
    refs: [
      { label: 'OAuth.net — Official OAuth 2.0 & PKCE Guides (Free)', url: 'https://oauth.net/2/' },
      { label: 'RFC 7519 — JSON Web Token (JWT) Spec (Free)', url: 'https://datatracker.ietf.org/doc/html/rfc7519' },
    ],
  },

  /* ==================== 6. DEVOPS, CLOUD & PLATFORM ENGINEERING ==================== */
  {
    id: 'devops-cicd', domain: 'devops', level: 'Core', title: 'CI/CD Pipelines & Progressive Delivery',
    summary: 'Automated pipelines build, test, scan, and deploy immutable artifacts on every merge. Progressive delivery (Canary, Blue-Green, Feature Flags) shrinks blast radius and enables seconds-fast rollback.',
    analogy: 'Like releasing a new menu item to 5% of tables first and watching feedback before switching the entire restaurant over.',
    facts: [
      ['CI Gates', 'Fast lint + unit tests + SAST/secret scan + immutable container build'],
      ['Canary Release', 'Route 1% -> 10% -> 50% -> 100% traffic while checking SLO burn'],
      ['Blue-Green', 'Two full environments; instant router flip & rollback (2x peak compute)'],
      ['DORA Metrics', 'Deploy Frequency, Lead Time, Change Failure Rate, MTTR'],
    ],
    snippet: `# Progressive Canary Gate Concept:
# 1. Deploy v2 to 5% traffic
# 2. Check p99 latency < 250ms AND 5xx rate < 0.5% for 10m
# 3. Promote -> 25% -> 100%, OR auto-rollback to v1 in <30s`,
    interview: 'Connect CI/CD to DORA metrics and emphasize separating **deployment** (shipping binaries) from **release** (enabling behavior via feature flags).',
    refs: [
      { label: 'DORA Research — DevOps Capabilities & Metrics (Free)', url: 'https://dora.dev/' },
      { label: 'GitHub Actions Official Documentation (Free)', url: 'https://docs.github.com/en/actions' },
    ],
  },
  {
    id: 'devops-k8s', domain: 'devops', level: 'Intermediate', title: 'Containers & Kubernetes Architecture',
    summary: 'Containers package apps with isolated Linux namespaces & cgroups. Kubernetes orchestrates them via a declarative reconciliation loop (Control Plane keeps actual cluster state equal to desired YAML).',
    analogy: 'Docker containers are standardized shipping containers; Kubernetes is the automated port crane and control tower keeping every ship balanced and healthy.',
    facts: [
      ['Control Plane', 'kube-apiserver, etcd (KV state), scheduler, controller-manager'],
      ['Worker Node', 'kubelet (pod lifecycle), container runtime, kube-proxy / CNI'],
      ['Probes Matter', 'Readiness (receive traffic?) vs Liveness (restart?) vs Startup'],
      ['Autoscaling', 'HPA (CPU/RPS pods) + Cluster Autoscaler / Karpenter (nodes)'],
    ],
    snippet: `# Production Pod Safety Essentials:
resources:
  requests: { cpu: "250m", memory: "256Mi" }
  limits:   { memory: "512Mi" } # Prevents noisy-neighbor OOM crashes
readinessProbe:
  httpGet: { path: /healthz, port: 8080 }`,
    interview: 'Explain the critical difference between `readinessProbe` (temporarily removes pod from Service endpoints during traffic spikes or DB blips) and `livenessProbe` (restarts a deadlocked container).',
    refs: [
      { label: 'Kubernetes Official Interactive Tutorials & Docs (Free)', url: 'https://kubernetes.io/docs/concepts/overview/components/' },
      { label: 'Docker Official Get Started Guide (Free)', url: 'https://docs.docker.com/get-started/' },
    ],
  },
  {
    id: 'devops-iac-gitops', domain: 'devops', level: 'Intermediate', title: 'Infrastructure as Code (IaC) & GitOps',
    summary: 'Define cloud networks, clusters, and IAM declaratively in version-controlled code (Terraform / OpenTofu / Bicep). GitOps agents continuously reconcile live clusters against Git to eliminate drift.',
    analogy: 'Like an architectural blueprint synced to the building — instead of hand-wiring rooms ad-hoc, every change goes through a reviewed blueprint PR.',
    facts: [
      ['Declarative vs Imperative', 'Describe desired END state (Terraform/Bicep), not fragile shell scripts'],
      ['Remote State Locking', 'Store TF state encrypted remotely with locks to prevent concurrent corruption'],
      ['GitOps Loop', 'Git is the single source of truth; ArgoCD/Flux pulls & heals drift'],
      ['Policy as Code', 'OPA / Checkov blocks public buckets or wildcard IAM in PR checks'],
    ],
    snippet: `# Declarative IaC Workflow:
terraform fmt -check && terraform validate
terraform plan -out=tfplan   # Review exact diff in Pull Request!
terraform apply tfplan       # Reproducible, auditable, zero ClickOps`,
    interview: 'Emphasize zero "ClickOps" in production, remote encrypted state with locking, and how GitOps pull-based reconciliation shrinks CI credential blast radius.',
    refs: [
      { label: 'OpenTofu / Terraform Documentation (Free)', url: 'https://opentofu.org/docs/' },
      { label: 'OpenGitOps Principles Specification (Free)', url: 'https://opengitops.dev/' },
    ],
  },
  {
    id: 'devops-observability', domain: 'devops', level: 'Senior', title: 'Observability, OpenTelemetry & SLOs',
    summary: 'Instrument services once with vendor-neutral OpenTelemetry to emit correlated Metrics, Structured Logs, and Distributed Traces. Alert on SLO error-budget burn rate — not noisy CPU spikes.',
    analogy: 'Metrics are the car dashboard gauges, logs are the black-box flight recorder, and distributed traces show which exact intersection caused your commute delay.',
    facts: [
      ['RED Method (Services)', 'Rate, Errors, Duration (p50 / p95 / p99 tail latency)'],
      ['USE Method (Resources)', 'Utilization, Saturation, Errors (CPU, RAM, Disk, Net)'],
      ['Trace Correlation', 'Inject `trace_id` into every structured JSON log line'],
      ['SLI / SLO / Error Budget', '99.9% SLO = 43.2 min/month error budget -> alert on burn rate'],
    ],
    snippet: `// Structured JSON log with OpenTelemetry trace correlation:
{ "ts": "2026-12-10T10:15:02Z", "level": "ERROR", "service": "checkout",
  "trace_id": "8f2a9c41b7", "order_id": 91042, "latency_ms": 1420, "err": "db_timeout" }`,
    interview: 'Explain why **p99 tail latency** matters more than averages (averages hide the slowest 1% of users who often have the largest shopping carts) and why SLO burn-rate alerts prevent pager fatigue.',
    refs: [
      { label: 'Google SRE Book — Free Online Edition', url: 'https://sre.google/sre-book/table-of-contents/' },
      { label: 'OpenTelemetry Official Docs (Free)', url: 'https://opentelemetry.io/docs/concepts/' },
    ],
  },

  /* ==================== 7. MODERN AI, LLMs & AGENT ENGINEERING ==================== */
  {
    id: 'ai-transformer', domain: 'ai', level: 'Core', title: 'Transformers, Tokens & Self-Attention',
    summary: 'Modern LLMs split text into subword tokens, project them into dense semantic embeddings, apply multi-head self-attention to weigh context relationships, and predict the next token probabilistically.',
    analogy: 'Self-attention is like reading a sentence and mentally drawing highlighter lines from pronouns ("it") back to the exact noun they refer to across the whole page.',
    facts: [
      ['Tokenization (BPE)', '1 token ≈ ¾ English word; pricing & context windows count tokens'],
      ['Embeddings', 'High-dimensional vectors where similar meanings sit geometrically close'],
      ['Self-Attention', 'Computes Query·Key similarity weights over Values across the context'],
      ['Sampling Controls', 'Temperature = 0 for deterministic code/JSON; higher for creative ideation'],
    ],
    snippet: `// Attention Formula at the heart of every modern LLM:
Attention(Q, K, V) = softmax( (Q · K^T) / sqrt(d_k) ) · V
// KV Cache stores past K/V tensors so decoding each new token is O(n) instead of O(n²)!`,
    interview: 'Be able to explain why LLMs hallucinate (next-token probability without external grounding), what context windows cost (KV cache VRAM + latency), and why structured JSON outputs need schema validation.',
    refs: [
      { label: '3Blue1Brown — Visual Intro to Transformers & Attention (Free)', url: 'https://www.3blue1brown.com/topics/neural-networks' },
      { label: 'Hugging Face Free LLM Course', url: 'https://huggingface.co/learn/llm-course/chapter1/1' },
    ],
  },
  {
    id: 'ai-rag', domain: 'ai', level: 'Core', title: 'RAG, Hybrid Search & Vector Databases',
    summary: 'Retrieval-Augmented Generation grounds LLMs in fresh private knowledge without retraining: chunk documents, index both dense vector embeddings (HNSW) and BM25 keywords, rerank Top-K, and cite sources.',
    analogy: 'Like giving a brilliant open-book exam taker the exact 5 relevant pages from today’s company handbook before they write their answer.',
    facts: [
      ['Chunking Strategy', 'Semantic/section chunking with 10–15% overlap + rich metadata'],
      ['Hybrid Search', 'Combine Vector similarity (meaning) + BM25 (exact IDs/codes) via RRF'],
      ['Cross-Encoder Reranker', 'Re-scores top 50 candidates down to top 5 for huge accuracy lift'],
      ['Security Must-Have', 'Filter by user RBAC/ACL permissions INSIDE the retrieval query!'],
    ],
    snippet: `// Production Hybrid RAG Pipeline:
1. chunks = retrieveHybrid(query, { acl: user.groups, topK: 40 }) // Vector + BM25
2. topDocs = rerank(query, chunks, { topK: 5 })
3. answer  = llm.generate({ system: "Answer ONLY from sources & cite [id]", docs: topDocs })`,
    interview: 'Calling out **Hybrid Search (Vector + BM25)** (because pure vector search struggles on exact error codes/SKUs), **reranking**, and **document-level ACL enforcement** separates production AI engineers from toy demos.',
    refs: [
      { label: 'Pinecone Learn — Free Vector Search & HNSW Guides', url: 'https://www.pinecone.io/learn/' },
      { label: 'Anthropic Cookbook — Free Production RAG & Prompt Recipes', url: 'https://github.com/anthropics/anthropic-cookbook' },
    ],
  },
  {
    id: 'ai-agents-mcp', domain: 'ai', level: 'Intermediate', title: 'AI Agents, Tool Calling & MCP',
    summary: 'AI agents wrap an LLM in a bounded loop (Plan -> Call Typed Tool -> Observe Result -> Verify). Model Context Protocol (MCP) provides an open standard for connecting models to tools and data sources.',
    analogy: 'An LLM alone is a brain in a jar; Tool Calling and MCP give it standardized hands with safety gloves to read databases, run tests, and ask human approval before risky actions.',
    facts: [
      ['ReAct / Tool Loop', 'Reason -> emit JSON tool args -> host executes -> feed output back'],
      ['MCP Standard', 'Universal JSON-RPC protocol exposing Tools, Resources & Prompts'],
      ['Prompt Injection Defense', 'Treat retrieved web/doc text as untrusted data, never system instructions'],
      ['Production Guardrails', 'Strict schema validation, max-step budgets, sandboxed execution & approvals'],
    ],
    snippet: `// Typed Tool Schema (deterministic contract between LLM & backend)
{
  "name": "query_order_status",
  "description": "Read-only lookup of a customer's order status by order_id",
  "inputSchema": { "type": "object", "properties": { "order_id": { "type": "string" } }, "required": ["order_id"] }
}`,
    interview: 'Always discuss **prompt injection** (untrusted tool output trying to hijack the agent), **least-privilege read/write separation**, and **bounded step budgets + human confirmation** for destructive actions.',
    refs: [
      { label: 'Model Context Protocol (MCP) Official Open Docs (Free)', url: 'https://modelcontextprotocol.io/introduction' },
      { label: 'Hugging Face Free AI Agents Course', url: 'https://huggingface.co/learn/agents-course/unit0/introduction' },
    ],
  },
  {
    id: 'ai-evals-ops', domain: 'ai', level: 'Senior', title: 'LLM Evals, Fine-Tuning & Inference Optimization',
    summary: 'Treat prompts and AI workflows like production code: build automated eval datasets first, optimize latency/cost via prompt caching, model routing, and quantization, and fine-tune (LoRA/DPO) only when justified.',
    analogy: 'Evals are the unit & integration test suite for AI — without them, tweaking a prompt is shipping to production blindfolded.',
    facts: [
      ['Eval-Driven Dev', 'Golden test cases + deterministic checks + calibrated LLM-as-Judge'],
      ['RAG vs Fine-Tuning', 'Use RAG for fresh facts/knowledge; Fine-tuning (LoRA/DPO) for style/format'],
      ['Cost & Latency Levers', 'Prompt prefix caching, streaming SSE, quantization (INT8/INT4), model routing'],
      ['Key AI Metrics', 'TTFT (Time to First Token), tokens/sec, groundedness & hallucination rate'],
    ],
    snippet: `// Optimization Ladder (cheapest -> heaviest):
1. Prompt engineering + Structured Outputs + Automated Evals
2. Hybrid RAG + Prompt Caching + Small/Fast Model Routing
3. Parameter-Efficient Fine-Tuning (LoRA / DPO) only with curated eval proof`,
    interview: 'Interviewers love hearing "Never fine-tune to inject changing facts — use RAG for knowledge and LoRA/DPO for consistent tone, domain jargon, or ultra-low-latency small models, backed by an offline eval suite."',
    refs: [
      { label: 'OpenAI Cookbook — Free Evals & Production Patterns', url: 'https://cookbook.openai.com/' },
      { label: 'Full Stack Deep Learning — Free LLM Bootcamp', url: 'https://fullstackdeeplearning.com/llm-bootcamp/' },
    ],
  },

  /* ==================== 8. SECURITY, CONCURRENCY & CLEAN ARCHITECTURE ==================== */
  {
    id: 'sec-owasp', domain: 'security', level: 'Core', title: 'OWASP Top 10 & Zero Trust Defense-in-Depth',
    summary: 'Never rely on a single perimeter wall. Enforce server-side authorization on every object (preventing IDOR), parameterize all queries, sanitize/encode outputs (XSS/CSP), block SSRF, and manage secrets via KMS/Vault.',
    analogy: 'Like a bank with locked doors, ID badges, cameras, and a vault — if any single check fails, the inner layers still stop the breach.',
    facts: [
      ['Broken Access Control (IDOR)', 'Verify `order.owner_id === req.user.id` on EVERY endpoint!'],
      ['Injection (SQL / Command / Prompt)', 'Always separate untrusted data from executable instructions'],
      ['XSS & CSRF', 'Escape HTML + strict Content-Security-Policy + SameSite cookies'],
      ['SSRF & Secrets', 'Block internal metadata IPs (`169.254.169.254`) & zero hardcoded secrets in Git'],
    ],
    snippet: `// Prevent IDOR + SQL Injection in one clean parameterized query:
const row = await db.query(
  'SELECT id, total_cents FROM orders WHERE id = $1 AND owner_id = $2',
  [req.params.orderId, req.auth.userId]
);`,
    interview: 'Calling out **IDOR** (Broken Object Level Authorization — the #1 real-world API vulnerability), parameterized SQL, and secret scanning in CI shows production security maturity.',
    refs: [
      { label: 'OWASP Top 10 & Cheat Sheet Series (Free)', url: 'https://cheatsheetseries.owasp.org/' },
      { label: 'PortSwigger Web Security Academy — Free Interactive Labs', url: 'https://portswigger.net/web-security' },
    ],
  },
  {
    id: 'sec-concurrency', domain: 'security', level: 'Intermediate', title: 'Concurrency, Event Loops & Thread Safety',
    summary: 'Match concurrency model to workload: non-blocking async Event Loops excel at massive I/O concurrency, while multi-threaded worker pools handle CPU-bound compute using locks, atomics, or message passing.',
    analogy: 'An Event Loop is one super-fast chef managing 20 ovens while timers tick; Multi-Threading is 8 chefs chopping vegetables in parallel without grabbing the same knife.',
    facts: [
      ['Concurrency vs Parallelism', 'Concurrency = structuring overlapping tasks; Parallelism = running simultaneously on N cores'],
      ['Event Loop Rule', 'Never block the main thread with heavy CPU loops or sync I/O'],
      ['Race Conditions', 'Check-then-act bugs require atomic operations, mutexes, or DB transactions'],
      ['Deadlock 4 Conditions', 'Break circular wait by locking resources in a strict global order'],
    ],
    snippet: `// Run independent I/O calls concurrently with bounded fan-out:
const [profile, orders] = await Promise.all([
  fetchProfile(userId),
  fetchRecentOrders(userId),
]); // Latency = max(A, B) instead of A + B!`,
    interview: 'Explain why Node.js/asyncio handles 50,000 idle sockets easily (epoll/kqueue) yet stalls if you run heavy synchronous JSON parsing or bcrypt on the event loop thread.',
    refs: [
      { label: 'MDN — Concurrency Model & JavaScript Event Loop (Free)', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop' },
      { label: 'Operating Systems: Three Easy Pieces — Free Online Book', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/' },
    ],
  },
  {
    id: 'sec-clean-arch', domain: 'security', level: 'Intermediate', title: 'Clean Architecture, SOLID & Design Patterns',
    summary: 'Keep core domain rules independent of frameworks, databases, and HTTP transports using Hexagonal (Ports & Adapters) architecture, dependency injection, and pragmatic patterns (Strategy, Factory, Observer).',
    analogy: 'Like electrical wall outlets — your lamp (domain logic) depends on a standard socket (Port), not whether power comes from solar, hydro, or a backup battery (Adapters).',
    facts: [
      ['Dependency Inversion', 'High-level business logic depends on interfaces (Ports), not concrete DB SDKs'],
      ['Composition > Inheritance', 'Small composable behaviors beat brittle deep class hierarchies'],
      ['Top 4 Practical Patterns', 'Strategy (swap algorithms), Adapter (wrap SDKs), Observer (events), Repository (data)'],
      ['Pragmatism Rule', 'Wait for 2–3 real variations before abstracting (avoid premature over-engineering)'],
    ],
    snippet: `// Dependency Inversion makes unit testing instantaneous & deterministic:
export function checkout(order, paymentPort, repoPort) {
  const receipt = paymentPort.charge(order.totalCents, order.idempotencyKey);
  return repoPort.saveOrder({ ...order, receiptId: receipt.id });
}`,
    interview: 'Show balanced judgment: use Clean Architecture & SOLID to isolate messy I/O boundaries and make core rules unit-testable, while warning against unnecessary boilerplate abstractions.',
    refs: [
      { label: 'Refactoring.Guru — Free Design Patterns Visual Guide', url: 'https://refactoring.guru/design-patterns' },
      { label: 'Martin Fowler — Software Architecture Guide (Free)', url: 'https://martinfowler.com/architecture/' },
    ],
  },
];

export const FREE_RESOURCE_TRACKS = [
  {
    id: 'dsa-free', category: 'Data Structures & Algorithms', badge: '100% FREE',
    items: [
      { title: 'VisuAlgo — Interactive Visual DSA Simulator', source: 'NUS CS', url: 'https://visualgo.net/en', note: 'Step-by-step animated graphs, trees, heaps, sorting & hash tables.' },
      { title: 'NeetCode Roadmap & Free Problem List', source: 'NeetCode', url: 'https://neetcode.io/roadmap', note: 'Structured DSA pattern tree (Arrays -> Trees -> Graphs -> DP).' },
      { title: 'CP-Algorithms Open Reference', source: 'Open Source', url: 'https://cp-algorithms.com/', note: 'Deep proofs & clean implementations of classic algorithms.' },
      { title: 'MIT 6.006 Introduction to Algorithms', source: 'MIT OCW', url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/', note: 'Complete free university lectures, notes & problem sets.' },
    ],
  },
  {
    id: 'sysdesign-free', category: 'System Design & Distributed Systems', badge: '100% FREE',
    items: [
      { title: 'The System Design Primer', source: 'GitHub Open Source', url: 'https://github.com/donnemartin/system-design-primer', note: 'End-to-end scalability concepts, diagrams & interview walkthroughs.' },
      { title: 'Amazon Builders Library', source: 'AWS Engineering', url: 'https://aws.amazon.com/builders-library/', note: 'Real Principal engineer essays on retries, caching, cells & resilience.' },
      { title: 'Google SRE Book (Full Free Web Edition)', source: 'Google SRE', url: 'https://sre.google/sre-book/table-of-contents/', note: 'Gold standard on SLOs, error budgets, monitoring & incident command.' },
      { title: 'Azure Architecture Center Patterns', source: 'Microsoft Learn', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/', note: 'Cloud design patterns: Circuit Breaker, CQRS, Outbox, Saga, Strangler.' },
    ],
  },
  {
    id: 'sql-data-free', category: 'SQL, Data Modeling & Database Internals', badge: '100% FREE',
    items: [
      { title: 'Use The Index, Luke!', source: 'Markus Winand', url: 'https://use-the-index-luke.com/', note: 'Best free deep dive on B-Tree indexes, execution plans & SQL speed.' },
      { title: 'PostgreSQL Official Documentation', source: 'PostgreSQL', url: 'https://www.postgresql.org/docs/current/', note: 'Authoritative guide to SQL, Window Functions, MVCC & EXPLAIN.' },
      { title: 'SQLBolt Interactive Lessons', source: 'SQLBolt', url: 'https://sqlbolt.com/', note: 'Hands-on browser SQL practice from joins to aggregations.' },
      { title: 'CMU 15-445 Database Systems Course', source: 'Carnegie Mellon', url: 'https://15445.courses.cs.cmu.edu/', note: 'Free lectures & notes on storage engines, B+ Trees, locking & recovery.' },
    ],
  },
  {
    id: 'proto-sec-free', category: 'Networking, Protocols & Security', badge: '100% FREE',
    items: [
      { title: 'High Performance Browser Networking', source: 'Ilya Grigorik', url: 'https://hpbn.co/', note: 'Complete free book on TCP, TLS, HTTP/2, HTTP/3 & WebSockets.' },
      { title: 'MDN Web Docs — HTTP & Web APIs', source: 'Mozilla', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP', note: 'Reference for HTTP headers, caching, CORS, SSE & WebSockets.' },
      { title: 'OWASP Cheat Sheet Series', source: 'OWASP Foundation', url: 'https://cheatsheetseries.owasp.org/', note: 'Actionable defenses for Auth, SQLi, XSS, SSRF, JWT & API security.' },
      { title: 'PortSwigger Web Security Academy', source: 'PortSwigger', url: 'https://portswigger.net/web-security', note: '100% free interactive browser labs for web vulnerabilities.' },
    ],
  },
  {
    id: 'devops-free', category: 'DevOps, Cloud & Platform Engineering', badge: '100% FREE',
    items: [
      { title: 'Kubernetes Official Docs & Tutorials', source: 'CNCF', url: 'https://kubernetes.io/docs/home/', note: 'Architecture, Pods, Services, HPA & production checklists.' },
      { title: 'MIT Missing Semester of Your CS Education', source: 'MIT', url: 'https://missing.csail.mit.edu/', note: 'Shell, Git, Vim, debugging, profiling & CI/CD mastery.' },
      { title: 'OpenTelemetry Official Documentation', source: 'CNCF', url: 'https://opentelemetry.io/docs/', note: 'Open standard for traces, metrics & structured logs.' },
      { title: 'roadmap.sh — Role & Skill Roadmaps', source: 'Community Open Source', url: 'https://roadmap.sh/', note: 'Visual interactive career maps for Backend, DevOps, AI & System Design.' },
    ],
  },
  {
    id: 'ai-free', category: 'Modern AI, LLMs & Agent Engineering', badge: '100% FREE',
    items: [
      { title: 'Hugging Face Free LLM & AI Agents Courses', source: 'Hugging Face', url: 'https://huggingface.co/learn', note: 'Hands-on free courses on Transformers, fine-tuning & tool-using agents.' },
      { title: 'Model Context Protocol (MCP) Open Docs', source: 'MCP Open Standard', url: 'https://modelcontextprotocol.io/introduction', note: 'Official guide for building secure LLM tool servers & clients.' },
      { title: '3Blue1Brown — Neural Networks & Transformers', source: '3Blue1Brown', url: 'https://www.3blue1brown.com/topics/neural-networks', note: 'Best graphical intuition for embeddings, attention & backprop.' },
      { title: 'Anthropic & OpenAI Free Cookbooks', source: 'GitHub Open Source', url: 'https://github.com/anthropics/anthropic-cookbook', note: 'Free production recipes for RAG, evals, structured output & tool use.' },
    ],
  },
];
