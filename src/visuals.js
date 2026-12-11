/* SDE ARENA — Graphical SVG Diagram Library & Interactive DSA Visual Sandbox.
   100% original inline vector graphics — zero external dependencies, instant offline rendering. */

const escape = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

const wrapSvg = (title, body, w = 560, h = 230) => `<svg class="concept-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escape(title)}">
  <defs>
    <marker id="arr-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 z" fill="#2ee2c0"/></marker>
    <marker id="arr-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 z" fill="#38bdf8"/></marker>
    <marker id="arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 z" fill="#f5b056"/></marker>
    <marker id="arr-pink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 z" fill="#f472b6"/></marker>
    <marker id="arr-violet" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 z" fill="#a78bfa"/></marker>
  </defs>
  <rect x="0" y="0" width="${w}" height="${h}" rx="12" fill="#091d29"/>
  <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="11" fill="none" stroke="#1b3e50" stroke-width="1.2"/>
  ${body}
</svg>`;

const box = (x, y, w, h, title, sub = '', stroke = '#2ee2c0', fill = '#102d3c') => `<g>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>
  <text x="${x + w / 2}" y="${y + (sub ? h / 2 - 3 : h / 2 + 4)}" text-anchor="middle" fill="#eef9f8" font-size="11" font-weight="700">${escape(title)}</text>
  ${sub ? `<text x="${x + w / 2}" y="${y + h / 2 + 11}" text-anchor="middle" fill="#8bc2cf" font-size="9">${escape(sub)}</text>` : ''}
</g>`;

const label = (x, y, text, color = '#7ee8d1', size = 10, anchor = 'start') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}" font-weight="700" font-family="Consolas,monospace">${escape(text)}</text>`;

export function conceptVisualSvg(id) {
  switch (id) {
    /* ==================== 1. DATA STRUCTURES & ALGORITHMS ==================== */
    case 'dsa-array':
      return wrapSvg('Dynamic array contiguous memory layout and amortized doubling', `
        ${label(20, 26, 'CONTIGUOUS MEMORY · O(1) RANDOM ACCESS: addr = base + i * size', '#7ee8d1', 10)}
        ${[14, 27, 42, 58, 73, null, null, null].map((v, i) => {
          const x = 24 + i * 64;
          const filled = v !== null;
          return `<rect x="${x}" y="44" width="60" height="46" rx="6" fill="${filled ? '#123a48' : '#0c2330'}" stroke="${filled ? '#2ee2c0' : '#264b5c'}" stroke-dasharray="${filled ? '' : '4 3'}" stroke-width="1.5"/>
            <text x="${x + 30}" y="72" text-anchor="middle" fill="${filled ? '#ffffff' : '#537b8a'}" font-size="14" font-weight="800" font-family="Consolas,monospace">${filled ? v : 'free'}</text>
            <text x="${x + 30}" y="106" text-anchor="middle" fill="#89bcc9" font-size="9.5" font-family="Consolas,monospace">[${i}]</text>
            <text x="${x + 30}" y="119" text-anchor="middle" fill="#517b8a" font-size="8" font-family="Consolas,monospace">0x${(100 + i * 4).toString(16)}</text>`;
        }).join('')}
        ${box(24, 142, 164, 64, 'Access arr[3]', 'O(1) direct offset jump', '#2ee2c0')}
        ${box(200, 142, 168, 64, 'Append (Amortized)', 'O(1) avg · 2x resize on full', '#38bdf8')}
        ${box(380, 142, 156, 64, 'Mid Insert / Delete', 'O(n) shift right/left', '#f5b056')}
      `);

    case 'dsa-linked-list':
      return wrapSvg('Doubly linked list pointer chain', `
        ${label(20, 26, 'NON-CONTIGUOUS HEAP NODES · O(1) INSERT/DELETE WITH POINTER', '#7ee8d1', 10)}
        ${label(52, 54, 'HEAD', '#f5b056', 10, 'middle')}
        <line x1="52" y1="60" x2="52" y2="78" stroke="#f5b056" stroke-width="1.8" marker-end="url(#arr-amber)"/>
        ${['A:12', 'B:34', 'C:59', 'D:88'].map((val, i) => {
          const x = 22 + i * 130;
          return `<g>
            <rect x="${x}" y="82" width="90" height="44" rx="7" fill="#123846" stroke="#38bdf8" stroke-width="1.5"/>
            <line x1="${x + 22}" y1="82" x2="${x + 22}" y2="126" stroke="#295d72"/>
            <line x1="${x + 68}" y1="82" x2="${x + 68}" y2="126" stroke="#295d72"/>
            <text x="${x + 11}" y="108" text-anchor="middle" fill="#7faec0" font-size="9">←</text>
            <text x="${x + 45}" y="109" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="800" font-family="Consolas,monospace">${val}</text>
            <text x="${x + 79}" y="108" text-anchor="middle" fill="#2ee2c0" font-size="9">→</text>
            ${i < 3 ? `<line x1="${x + 90}" y1="97" x2="${x + 128}" y2="97" stroke="#2ee2c0" stroke-width="1.8" marker-end="url(#arr-teal)"/>
              <line x1="${x + 130}" y1="113" x2="${x + 92}" y2="113" stroke="#38bdf8" stroke-width="1.4" marker-end="url(#arr-sky)"/>` : `<text x="${x + 108}" y="108" fill="#ff8f94" font-size="10" font-family="Consolas,monospace">NULL</text>`}
          </g>`;
        }).join('')}
        ${box(24, 152, 248, 56, 'Strength: LRU Cache & Deques', 'O(1) splice/unlink at head/tail or known node', '#2ee2c0')}
        ${box(286, 152, 250, 56, 'Trade-off: Poor CPU Cache Locality', 'O(n) traversal; pointer chasing misses L1 cache', '#f5b056')}
      `);

    case 'dsa-stack-queue':
      return wrapSvg('Stack LIFO versus Queue FIFO visual diagram', `
        ${label(22, 24, 'STACK (LIFO · Last-In First-Out)', '#2ee2c0', 10)}
        ${label(292, 24, 'QUEUE (FIFO · First-In First-Out)', '#38bdf8', 10)}
        <rect x="30" y="42" width="110" height="162" rx="8" fill="#0d2533" stroke="#265466" stroke-width="1.4"/>
        ${['frame_3()', 'frame_2()', 'main()'].map((f, i) => `
          <rect x="40" y="${62 + i * 44}" width="90" height="36" rx="6" fill="${i === 0 ? '#144c4a' : '#123445'}" stroke="${i === 0 ? '#2ee2c0' : '#356a80'}" stroke-width="1.4"/>
          <text x="85" y="${84 + i * 44}" text-anchor="middle" fill="#fff" font-size="11" font-family="Consolas,monospace">${f}</text>`).join('')}
        <line x1="186" y1="68" x2="144" y2="68" stroke="#2ee2c0" stroke-width="1.8" marker-end="url(#arr-teal)"/>
        ${label(192, 72, 'PUSH / POP', '#2ee2c0', 9.5)}
        ${label(152, 114, 'Uses: Call stack,', '#9bc5d1', 9)}
        ${label(152, 128, 'Undo, DFS, Monotonic', '#9bc5d1', 9)}
        <line x1="274" y1="32" x2="274" y2="210" stroke="#1b3e50" stroke-dasharray="4 4"/>
        ${['Job 1', 'Job 2', 'Job 3', 'Job 4'].map((j, i) => `
          <rect x="${296 + i * 60}" y="82" width="54" height="44" rx="6" fill="${i === 0 ? '#16455a' : '#113040'}" stroke="${i === 0 ? '#f5b056' : '#38bdf8'}" stroke-width="1.4"/>
          <text x="${323 + i * 60}" y="108" text-anchor="middle" fill="#fff" font-size="10.5" font-family="Consolas,monospace">${j}</text>`).join('')}
        ${label(323, 66, 'DEQUEUE', '#f5b056', 9.5, 'middle')}
        <line x1="323" y1="70" x2="323" y2="80" stroke="#f5b056" stroke-width="1.6" marker-end="url(#arr-amber)"/>
        ${label(503, 154, 'ENQUEUE', '#38bdf8', 9.5, 'middle')}
        <line x1="503" y1="142" x2="503" y2="128" stroke="#38bdf8" stroke-width="1.6" marker-end="url(#arr-sky)"/>
        ${box(296, 162, 240, 44, 'Uses: BFS, Rate Buffers, Task Queues', 'O(1) both ends with ring buffer / deque', '#38bdf8')}
      `);

    case 'dsa-hashmap':
      return wrapSvg('Hash map hash function and bucket chaining diagram', `
        ${label(20, 24, 'HASH MAP · O(1) AVG LOOKUP VIA hash(key) % capacity', '#7ee8d1', 10)}
        ${box(20, 52, 110, 36, '"user_42"', 'key', '#38bdf8')}
        ${box(20, 108, 110, 36, '"order_9"', 'collision key', '#f5b056')}
        <line x1="130" y1="70" x2="176" y2="96" stroke="#38bdf8" stroke-width="1.6" marker-end="url(#arr-sky)"/>
        <line x1="130" y1="126" x2="176" y2="104" stroke="#f5b056" stroke-width="1.6" marker-end="url(#arr-amber)"/>
        ${box(178, 72, 106, 56, 'hash(k) % 4', 'SipHash / Murmur', '#a78bfa', '#1b2744')}
        <line x1="284" y1="100" x2="324" y2="100" stroke="#2ee2c0" stroke-width="1.8" marker-end="url(#arr-teal)"/>
        ${[0, 1, 2, 3].map(i => `
          <rect x="328" y="${42 + i * 38}" width="44" height="32" rx="5" fill="${i === 1 ? '#174849' : '#102b38'}" stroke="${i === 1 ? '#2ee2c0' : '#2a5668'}"/>
          <text x="350" y="${62 + i * 38}" text-anchor="middle" fill="#d8f2f5" font-size="10.5" font-family="Consolas,monospace">[${i}]</text>`).join('')}
        <line x1="372" y1="96" x2="398" y2="96" stroke="#2ee2c0" stroke-width="1.6" marker-end="url(#arr-teal)"/>
        ${box(400, 78, 66, 36, 'user_42', 'val: Ana', '#38bdf8')}
        <line x1="466" y1="96" x2="482" y2="96" stroke="#f5b056" stroke-width="1.6" marker-end="url(#arr-amber)"/>
        ${box(484, 78, 62, 36, 'order_9', 'val: $84', '#f5b056')}
        ${label(20, 206, 'Load factor > 0.75 -> rehash into 2x buckets to prevent O(n) collision chains', '#9bc5d1', 9.5)}
      `);

    case 'dsa-trees':
      return wrapSvg('Binary search tree and B-tree hierarchy diagram', `
        ${label(20, 24, 'BINARY SEARCH TREE (Left < Node < Right) · O(log n) Balanced', '#7ee8d1', 10)}
        <g stroke="#2c6375" stroke-width="1.8">
          <line x1="165" y1="56" x2="95" y2="104"/><line x1="165" y1="56" x2="235" y2="104"/>
          <line x1="95" y1="104" x2="55" y2="158"/><line x1="95" y1="104" x2="135" y2="158"/>
          <line x1="235" y1="104" x2="195" y2="158"/><line x1="235" y1="104" x2="275" y2="158"/>
        </g>
        ${[[165, 56, '50', '#2ee2c0'], [95, 104, '30', '#38bdf8'], [235, 104, '75', '#38bdf8'], [55, 158, '15', '#a78bfa'], [135, 158, '40', '#a78bfa'], [195, 158, '62', '#a78bfa'], [275, 158, '90', '#a78bfa']].map(([cx, cy, txt, c]) =>
          `<circle cx="${cx}" cy="${cy}" r="18" fill="#102e3d" stroke="${c}" stroke-width="1.8"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#fff" font-size="11" font-weight="800" font-family="Consolas,monospace">${txt}</text>`).join('')}
        ${box(316, 44, 224, 50, 'Traversals', 'In-order = sorted · BFS = levels · DFS = paths', '#38bdf8')}
        ${box(316, 104, 224, 50, 'Self-Balancing (AVL / RB)', 'Rotations keep height O(log n)', '#2ee2c0')}
        ${box(316, 164, 224, 48, 'B+ Tree (Databases)', 'High fan-out pages minimize disk I/O', '#f5b056')}
      `);

    case 'dsa-heap':
      return wrapSvg('Min-heap tree and compact array index representation', `
        ${label(20, 24, 'MIN-HEAP / PRIORITY QUEUE · O(1) PEEK MIN · O(log n) PUSH/POP', '#7ee8d1', 10)}
        <g stroke="#2c6375" stroke-width="1.8">
          <line x1="150" y1="58" x2="88" y2="108"/><line x1="150" y1="58" x2="212" y2="108"/>
          <line x1="88" y1="108" x2="52" y2="162"/><line x1="88" y1="108" x2="124" y2="162"/>
          <line x1="212" y1="108" x2="176" y2="162"/>
        </g>
        ${[[150, 58, '5', '#2ee2c0'], [88, 108, '12', '#38bdf8'], [212, 108, '9', '#38bdf8'], [52, 162, '24', '#a78bfa'], [124, 162, '18', '#a78bfa'], [176, 162, '15', '#a78bfa']].map(([cx, cy, txt, c]) =>
          `<circle cx="${cx}" cy="${cy}" r="18" fill="#102e3d" stroke="${c}" stroke-width="1.8"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="800" font-family="Consolas,monospace">${txt}</text>`).join('')}
        ${label(272, 60, 'BACKING ARRAY (NO POINTERS NEEDED)', '#f5b056', 9.5)}
        ${[5, 12, 9, 24, 18, 15].map((v, i) => `
          <rect x="${272 + i * 44}" y="72" width="40" height="36" rx="5" fill="${i === 0 ? '#144c49' : '#113040'}" stroke="${i === 0 ? '#2ee2c0' : '#38bdf8'}"/>
          <text x="${292 + i * 44}" y="94" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700" font-family="Consolas,monospace">${v}</text>
          <text x="${292 + i * 44}" y="122" text-anchor="middle" fill="#7daebc" font-size="9" font-family="Consolas,monospace">${i}</text>`).join('')}
        ${box(272, 140, 264, 66, 'Parent = (i-1)/2 · Children = 2i+1, 2i+2', 'Powers Top-K, Dijkstra, Task Schedulers & Merge-K', '#2ee2c0')}
      `);

    case 'dsa-graph':
      return wrapSvg('Weighted directed graph with Dijkstra shortest path highlighted', `
        ${label(20, 24, 'WEIGHTED GRAPH · ADJACENCY LIST · DIJKSTRA SHORTEST PATH', '#7ee8d1', 10)}
        <line x1="80" y1="115" x2="178" y2="66" stroke="#2ee2c0" stroke-width="2.4" marker-end="url(#arr-teal)"/>
        <line x1="80" y1="115" x2="178" y2="164" stroke="#3c677a" stroke-width="1.6" marker-end="url(#arr-sky)"/>
        <line x1="200" y1="66" x2="300" y2="115" stroke="#2ee2c0" stroke-width="2.4" marker-end="url(#arr-teal)"/>
        <line x1="200" y1="164" x2="300" y2="115" stroke="#3c677a" stroke-width="1.6" marker-end="url(#arr-sky)"/>
        <line x1="190" y1="84" x2="190" y2="144" stroke="#3c677a" stroke-width="1.5" marker-end="url(#arr-sky)"/>
        ${label(122, 82, '2', '#2ee2c0', 11)} ${label(122, 154, '6', '#89bcc9', 11)} ${label(254, 82, '3', '#2ee2c0', 11)} ${label(254, 154, '4', '#89bcc9', 11)} ${label(198, 120, '1', '#89bcc9', 10)}
        ${[[65, 115, 'S', '#2ee2c0'], [190, 62, 'A', '#2ee2c0'], [190, 168, 'B', '#38bdf8'], [318, 115, 'T', '#f5b056']].map(([cx, cy, t, c]) =>
          `<circle cx="${cx}" cy="${cy}" r="20" fill="#102e3d" stroke="${c}" stroke-width="2"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" font-family="Consolas,monospace">${t}</text>`).join('')}
        ${box(356, 44, 184, 50, 'BFS / DFS', 'O(V + E) traversal & cycles', '#38bdf8')}
        ${box(356, 102, 184, 50, 'Dijkstra (Min-Heap)', 'O((V+E) log V) · S→A→T = 5', '#2ee2c0')}
        ${box(356, 160, 184, 50, 'Topo Sort & Union-Find', 'Build DAGs & connectivity', '#a78bfa')}
      `);

    case 'dsa-trie-bloom':
      return wrapSvg('Trie prefix tree and Bloom filter bit array visual', `
        ${label(20, 24, 'TRIE (PREFIX TREE · O(L) AUTOCOMPLETE)', '#2ee2c0', 10)}
        ${label(292, 24, 'BLOOM FILTER (PROBABILISTIC SET)', '#f5b056', 10)}
        <g stroke="#2c6375" stroke-width="1.6">
          <line x1="128" y1="54" x2="72" y2="100"/><line x1="128" y1="54" x2="184" y2="100"/>
          <line x1="72" y1="100" x2="72" y2="150"/><line x1="184" y1="100" x2="152" y2="150"/><line x1="184" y1="100" x2="216" y2="150"/>
        </g>
        ${[[128, 54, '*', '#38bdf8'], [72, 100, 'a', '#2ee2c0'], [72, 150, 'pi✓', '#2ee2c0'], [184, 100, 'c', '#a78bfa'], [152, 150, 'at✓', '#a78bfa'], [216, 150, 'dn✓', '#a78bfa']].map(([cx, cy, t, c]) =>
          `<circle cx="${cx}" cy="${cy}" r="16" fill="#102e3d" stroke="${c}" stroke-width="1.6"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#fff" font-size="10" font-weight="700" font-family="Consolas,monospace">${t}</text>`).join('')}
        ${label(28, 198, 'Shares prefixes: "api", "cat", "cdn"', '#8cbcc9', 9.5)}
        <line x1="270" y1="30" x2="270" y2="210" stroke="#1b3e50" stroke-dasharray="4 4"/>
        ${box(292, 46, 244, 34, 'k hash functions: h1(x), h2(x), h3(x)', '', '#f5b056')}
        ${[0, 1, 0, 1, 0, 0, 1, 0].map((bit, i) => `
          <rect x="${292 + i * 31}" y="102" width="27" height="32" rx="4" fill="${bit ? '#3f2e14' : '#0f2735'}" stroke="${bit ? '#f5b056' : '#2a5364'}"/>
          <text x="${305.5 + i * 31}" y="122" text-anchor="middle" fill="${bit ? '#ffe094' : '#6c95a3'}" font-size="11.5" font-weight="800" font-family="Consolas,monospace">${bit}</text>`).join('')}
        ${box(292, 150, 244, 54, '0% False Negatives · Tiny RAM', 'Used by RocksDB/Cassandra to skip disk reads', '#2ee2c0')}
      `);

    /* ==================== 2. SYSTEM DESIGN & DISTRIBUTED SYSTEMS ==================== */
    case 'sd-lb-chash':
      return wrapSvg('Load balancer, CDN and consistent hashing ring', `
        ${label(20, 24, 'EDGE CDN + L7 LOAD BALANCER -> CONSISTENT HASHING RING', '#7ee8d1', 10)}
        ${box(18, 86, 86, 52, 'Clients', 'Web / Mobile', '#38bdf8')}
        <line x1="104" y1="112" x2="132" y2="112" stroke="#38bdf8" stroke-width="1.8" marker-end="url(#arr-sky)"/>
        ${box(134, 86, 98, 52, 'CDN / L7 LB', 'TLS · Routing', '#2ee2c0')}
        <line x1="232" y1="112" x2="278" y2="112" stroke="#2ee2c0" stroke-width="1.8" marker-end="url(#arr-teal)"/>
        <circle cx="378" cy="114" r="68" fill="none" stroke="#2e677a" stroke-width="2" stroke-dasharray="5 4"/>
        ${[[378, 46, 'Node A', '#2ee2c0'], [446, 114, 'Node B', '#38bdf8'], [378, 182, 'Node C', '#a78bfa'], [310, 114, 'vNode', '#f5b056']].map(([cx, cy, t, c]) =>
          `<circle cx="${cx}" cy="${cy}" r="18" fill="#102e3d" stroke="${c}" stroke-width="1.8"/><text x="${cx}" y="${cy + 3.5}" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="700">${t}</text>`).join('')}
        <text x="378" y="111" text-anchor="middle" fill="#b4dce4" font-size="9.5" font-weight="700">Hash Ring</text>
        <text x="378" y="124" text-anchor="middle" fill="#74a8b8" font-size="8.5">Only K/N keys move</text>
        ${box(470, 56, 76, 116, 'Virtual', 'Nodes', '#f5b056')}
      `);

    case 'sd-caching':
      return wrapSvg('Cache-Aside read path and write-through/invalidation flow', `
        ${label(20, 24, 'CACHE-ASIDE PATTERN (REDIS + DB) · TTL + WRITE INVALIDATION', '#7ee8d1', 10)}
        ${box(20, 82, 110, 56, 'App Server', 'Stateless API', '#38bdf8')}
        ${box(210, 42, 144, 54, 'Redis Cache', 'In-RAM · <1ms · LRU', '#2ee2c0')}
        ${box(210, 134, 144, 54, 'Primary DB', 'Source of Truth', '#f5b056')}
        <line x1="130" y1="98" x2="208" y2="72" stroke="#2ee2c0" stroke-width="1.8" marker-end="url(#arr-teal)"/>
        ${label(144, 72, '1. GET', '#2ee2c0', 9)}
        <line x1="130" y1="122" x2="208" y2="158" stroke="#f5b056" stroke-width="1.8" marker-end="url(#arr-amber)"/>
        ${label(138, 158, '2. Miss->DB', '#f5b056', 9)}
        <path d="M282 134 L282 98" stroke="#38bdf8" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#arr-sky)"/>
        ${label(290, 118, '3. Fill + TTL', '#38bdf8', 8.5)}
        ${box(380, 42, 160, 70, 'Guard Against', 'Stampede (singleflight)', '#f472b6')}
        ${box(380, 124, 160, 64, 'Never Cache Long', 'Prices / Auth / Stock', '#a78bfa')}
      `);

    case 'sd-sharding-cap':
      return wrapSvg('CAP theorem triangle and horizontal database sharding', `
        ${label(20, 24, 'CAP THEOREM (UNDER PARTITION P)', '#f5b056', 10)}
        ${label(280, 24, 'HORIZONTAL SHARDING + REPLICATION', '#2ee2c0', 10)}
        <polygon points="130,48 48,176 212,176" fill="#102c3b" stroke="#3b768c" stroke-width="1.8"/>
        <circle cx="130" cy="48" r="18" fill="#164654" stroke="#2ee2c0" stroke-width="1.8"/><text x="130" y="52" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">C</text>
        <circle cx="48" cy="176" r="18" fill="#164654" stroke="#38bdf8" stroke-width="1.8"/><text x="48" y="180" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">A</text>
        <circle cx="212" cy="176" r="18" fill="#3a2914" stroke="#f5b056" stroke-width="1.8"/><text x="212" y="180" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">P</text>
        ${label(130, 134, 'Pick CP or AP', '#e7f8f6', 9.5, 'middle')}
        ${label(130, 150, 'P is inevitable', '#9ac4d0', 8.5, 'middle')}
        ${box(276, 48, 260, 38, 'Shard Router · hash(tenant_id) % N', '', '#38bdf8')}
        <line x1="336" y1="86" x2="336" y2="110" stroke="#2ee2c0" stroke-width="1.6" marker-end="url(#arr-teal)"/>
        <line x1="476" y1="86" x2="476" y2="110" stroke="#2ee2c0" stroke-width="1.6" marker-end="url(#arr-teal)"/>
        ${box(276, 112, 122, 46, 'Shard 0 Leader', 'Users A–M', '#2ee2c0')}
        ${box(414, 112, 122, 46, 'Shard 1 Leader', 'Users N–Z', '#2ee2c0')}
        ${box(276, 170, 122, 38, 'Read Replica 0', 'Async WAL', '#a78bfa')}
        ${box(414, 170, 122, 38, 'Read Replica 1', 'Async WAL', '#a78bfa')}
      `);

    case 'sd-event-kafka':
      return wrapSvg('Kafka partitioned log, consumer groups and transactional outbox', `
        ${label(20, 24, 'EVENT-DRIVEN ARCHITECTURE · PARTITIONED LOG + CONSUMER GROUPS', '#7ee8d1', 10)}
        ${box(18, 74, 108, 66, 'Order Service', 'DB + Outbox', '#38bdf8')}
        <line x1="126" y1="107" x2="160" y2="107" stroke="#2ee2c0" stroke-width="1.8" marker-end="url(#arr-teal)"/>
        <rect x="162" y="46" width="208" height="126" rx="10" fill="#0e2938" stroke="#a78bfa" stroke-width="1.5"/>
        ${label(266, 65, 'KAFKA TOPIC: orders.created', '#d7c8ff', 9.5, 'middle')}
        ${[0, 1, 2].map(p => `
          <text x="174" y="${91 + p * 30}" fill="#8ebcc9" font-size="9" font-family="Consolas,monospace">P${p}</text>
          ${[0, 1, 2, 3, 4].map(o => `<rect x="${196 + o * 32}" y="${78 + p * 30}" width="28" height="18" rx="3" fill="${o === 4 ? '#1d4d52' : '#133445'}" stroke="#2ee2c0" stroke-width=".9"/>`).join('')}`).join('')}
        <line x1="370" y1="88" x2="404" y2="74" stroke="#2ee2c0" stroke-width="1.6" marker-end="url(#arr-teal)"/>
        <line x1="370" y1="138" x2="404" y2="148" stroke="#f5b056" stroke-width="1.6" marker-end="url(#arr-amber)"/>
        ${box(406, 48, 134, 50, 'Billing Group', 'Idempotent + DLQ', '#2ee2c0')}
        ${box(406, 120, 134, 50, 'Analytics Group', 'Independent offset', '#f5b056')}
        ${label(20, 206, 'Key guarantee: Strict ordering per partition key · At-least-once delivery + idempotent consumers', '#95c1ce', 9)}
      `);

    case 'sd-resilience':
      return wrapSvg('Token bucket rate limiter and circuit breaker state machine', `
        ${label(20, 24, 'TOKEN BUCKET RATE LIMITER', '#38bdf8', 10)}
        ${label(250, 24, 'CIRCUIT BREAKER STATE MACHINE', '#f5b056', 10)}
        ${box(22, 46, 180, 40, 'Refill r tokens / sec', 'Burst capacity = B', '#38bdf8')}
        <line x1="112" y1="86" x2="112" y2="108" stroke="#38bdf8" stroke-width="1.6" marker-end="url(#arr-sky)"/>
        <rect x="46" y="110" width="132" height="58" rx="8" fill="#102e3e" stroke="#2ee2c0" stroke-width="1.6"/>
        ${[0, 1, 2, 3].map(i => `<circle cx="${68 + i * 28}" cy="139" r="9" fill="#154d48" stroke="#2ee2c0"/>`).join('')}
        ${label(112, 192, 'Empty -> HTTP 429 + Retry-After', '#ff9aa0', 9, 'middle')}
        <line x1="230" y1="32" x2="230" y2="210" stroke="#1b3e50" stroke-dasharray="4 4"/>
        ${box(248, 92, 92, 46, 'CLOSED', 'Normal calls', '#2ee2c0')}
        ${box(366, 46, 94, 46, 'OPEN', 'Fail fast', '#f472b6', '#3a1a2a')}
        ${box(444, 144, 98, 46, 'HALF-OPEN', 'Probe 1 req', '#f5b056', '#352712')}
        <path d="M312 92 Q335 66 364 68" fill="none" stroke="#f472b6" stroke-width="1.7" marker-end="url(#arr-pink)"/>
        <path d="M460 72 Q502 92 496 142" fill="none" stroke="#f5b056" stroke-width="1.7" marker-end="url(#arr-amber)"/>
        <path d="M444 166 Q360 166 312 140" fill="none" stroke="#2ee2c0" stroke-width="1.7" marker-end="url(#arr-teal)"/>
      `);

    case 'sd-microservices':
      return wrapSvg('API gateway, microservices and saga compensation flow', `
        ${label(20, 24, 'API GATEWAY + BOUNDED SERVICES + SAGA PATTERN', '#7ee8d1', 10)}
        ${box(18, 86, 108, 56, 'API Gateway', 'Auth · Rate · BFF', '#38bdf8')}
        <line x1="126" y1="100" x2="174" y2="68" stroke="#2ee2c0" stroke-width="1.6" marker-end="url(#arr-teal)"/>
        <line x1="126" y1="114" x2="174" y2="114" stroke="#2ee2c0" stroke-width="1.6" marker-end="url(#arr-teal)"/>
        <line x1="126" y1="128" x2="174" y2="162" stroke="#2ee2c0" stroke-width="1.6" marker-end="url(#arr-teal)"/>
        ${box(176, 44, 142, 42, 'Orders Service', 'Own DB · Saga Coord', '#2ee2c0')}
        ${box(176, 94, 142, 42, 'Payments Service', 'Idempotency-Key', '#a78bfa')}
        ${box(176, 144, 142, 42, 'Inventory Service', 'Reserve / Compensate', '#f5b056')}
        <line x1="318" y1="65" x2="366" y2="95" stroke="#a78bfa" stroke-width="1.6" marker-end="url(#arr-violet)"/>
        <line x1="318" y1="165" x2="366" y2="135" stroke="#f5b056" stroke-width="1.6" marker-end="url(#arr-amber)"/>
        ${box(368, 66, 172, 96, 'Saga Compensation', 'If Payment fails -> Undo Reserve', '#f472b6', '#261b31')}
        ${label(20, 210, 'Rule: Database-per-service prevents hidden coupling · Use Idempotency-Key on every mutating retry', '#95c1ce', 9)}
      `);

    /* ==================== 3. DATA MODELING & DATABASE INTERNALS ==================== */
    case 'dm-normalization':
      return wrapSvg('Relational ERD normalization 3NF versus strategic denormalization', `
        ${label(20, 24, 'RELATIONAL MODELING · 3NF (ZERO REDUNDANCY) WITH FOREIGN KEYS', '#7ee8d1', 10)}
        ${box(22, 54, 146, 108, 'USERS', 'PK user_id | email | tier', '#2ee2c0')}
        ${box(206, 54, 152, 108, 'ORDERS', 'PK order_id | FK user_id | total', '#38bdf8')}
        ${box(396, 54, 144, 108, 'ORDER_ITEMS', 'PK item_id | FK order_id | sku', '#a78bfa')}
        <line x1="168" y1="108" x2="204" y2="108" stroke="#2ee2c0" stroke-width="1.8" marker-end="url(#arr-teal)"/>
        ${label(176, 98, '1:N', '#ffe094', 9.5)}
        <line x1="358" y1="108" x2="394" y2="108" stroke="#38bdf8" stroke-width="1.8" marker-end="url(#arr-sky)"/>
        ${label(366, 98, '1:N', '#ffe094', 9.5)}
        ${label(22, 194, 'OLTP rule: Normalize to 3NF first for write integrity -> Denormalize ONLY proven hot read paths', '#9bc5d1', 9.5)}
      `);

    case 'dm-star-schema':
      return wrapSvg('OLAP dimensional star schema with central fact table and dimensions', `
        ${label(20, 24, 'ANALYTICS (OLAP) · STAR SCHEMA: FACT TABLE + DIMENSIONS', '#7ee8d1', 10)}
        ${box(204, 82, 152, 68, 'FACT_SALES', 'order_id · rev · qty · FKs', '#f5b056', '#332613')}
        ${box(24, 46, 134, 48, 'DIM_CUSTOMER', 'segment · region', '#38bdf8')}
        ${box(24, 144, 134, 48, 'DIM_DATE', 'day · quarter · year', '#2ee2c0')}
        ${box(402, 46, 134, 48, 'DIM_PRODUCT', 'category · brand', '#a78bfa')}
        ${box(402, 144, 134, 48, 'DIM_STORE', 'channel · country', '#f472b6')}
        <line x1="158" y1="74" x2="202" y2="102" stroke="#38bdf8" stroke-width="1.6"/>
        <line x1="158" y1="164" x2="202" y2="132" stroke="#2ee2c0" stroke-width="1.6"/>
        <line x1="402" y1="74" x2="358" y2="102" stroke="#a78bfa" stroke-width="1.6"/>
        <line x1="402" y1="164" x2="358" y2="132" stroke="#f472b6" stroke-width="1.6"/>
        ${label(280, 212, 'Columnar engines (ClickHouse / BigQuery / Snowflake) scan millions of fact rows in ms', '#9bc5d1', 9, 'middle')}
      `);

    case 'dm-nosql':
      return wrapSvg('NoSQL database paradigms comparison', `
        ${label(20, 24, 'MODEL BY ACCESS PATTERN · FOUR NOSQL PARADIGMS', '#7ee8d1', 10)}
        ${box(20, 48, 124, 136, 'Key-Value', 'Redis · DynamoDB', '#2ee2c0')}
        ${label(82, 146, 'O(1) get/put', '#9df5e2', 9, 'middle')}
        ${label(82, 162, 'Sessions / Cache', '#7aa9b7', 8.5, 'middle')}
        ${box(154, 48, 124, 136, 'Document', 'MongoDB · Cosmos', '#38bdf8')}
        ${label(216, 146, 'Nested JSON', '#a6e0ff', 9, 'middle')}
        ${label(216, 162, 'Catalogs / CMS', '#7aa9b7', 8.5, 'middle')}
        ${box(288, 48, 124, 136, 'Wide-Column', 'Cassandra · HBase', '#f5b056')}
        ${label(350, 146, 'Partition+SortKey', '#ffe2a6', 9, 'middle')}
        ${label(350, 162, 'Time-series / IoT', '#7aa9b7', 8.5, 'middle')}
        ${box(422, 48, 120, 136, 'Graph DB', 'Neo4j · Neptune', '#a78bfa')}
        ${label(482, 146, 'Multi-hop Edges', '#dfd4ff', 9, 'middle')}
        ${label(482, 162, 'Fraud / Social', '#7aa9b7', 8.5, 'middle')}
        ${label(20, 208, 'Golden Rule: SQL models entities first; NoSQL models query access patterns first', '#9bc5d1', 9.5)}
      `);

    case 'dm-btree-lsm':
      return wrapSvg('Storage engines: B-Tree in-place pages versus LSM-Tree WAL and compaction', `
        ${label(20, 24, 'B+ TREE (Postgres/MySQL · Fast Reads)', '#38bdf8', 10)}
        ${label(294, 24, 'LSM-TREE (RocksDB/Cassandra · Fast Writes)', '#2ee2c0', 10)}
        ${box(68, 44, 140, 34, 'Root Page [10|50]', '', '#38bdf8')}
        <line x1="108" y1="78" x2="72" y2="106" stroke="#38bdf8" stroke-width="1.5"/>
        <line x1="168" y1="78" x2="204" y2="106" stroke="#38bdf8" stroke-width="1.5"/>
        ${box(20, 108, 112, 42, 'Leaf [1..49]', 'Linked list ->', '#a78bfa')}
        ${box(144, 108, 116, 42, 'Leaf [50..99]', 'In-place update', '#a78bfa')}
        ${label(22, 184, 'Balanced O(log n) reads & range scans', '#9bc5d1', 9)}
        <line x1="278" y1="32" x2="278" y2="210" stroke="#1b3e50" stroke-dasharray="4 4"/>
        ${box(296, 44, 112, 40, 'WAL (Disk)', 'Append-only log', '#f5b056')}
        ${box(422, 44, 118, 40, 'MemTable', 'Sorted in RAM', '#2ee2c0')}
        <line x1="480" y1="84" x2="480" y2="108" stroke="#2ee2c0" stroke-width="1.6" marker-end="url(#arr-teal)"/>
        ${box(296, 110, 244, 42, 'Immutable SSTables (L0 -> L1 -> L2)', 'Background Compaction + Bloom Filters', '#2ee2c0')}
        ${label(296, 184, 'Sequential I/O = massive write throughput', '#9bc5d1', 9)}
      `);

    /* ==================== 4. SQL & QUERY OPTIMIZATION ==================== */
    case 'sql-joins':
      return wrapSvg('Visual diagram of INNER, LEFT, RIGHT and FULL OUTER SQL joins', `
        ${label(20, 24, 'SQL JOINS VISUALLY · SET OVERLAP BETWEEN TABLE A & TABLE B', '#7ee8d1', 10)}
        ${[
          ['INNER JOIN', 'Match in both', 80, '#102c3b', '#102c3b', '#2ee2c0'],
          ['LEFT JOIN', 'All A + matches', 214, '#18504b', '#102c3b', '#2ee2c0'],
          ['RIGHT JOIN', 'All B + matches', 348, '#102c3b', '#1a4966', '#38bdf8'],
          ['FULL OUTER', 'Everything', 482, '#18504b', '#1a4966', '#f5b056'],
        ].map(([name, sub, cx, fillL, fillR, stroke]) => `<g>
          <circle cx="${cx - 18}" cy="108" r="36" fill="${fillL}" fill-opacity=".85" stroke="${stroke}" stroke-width="1.6"/>
          <circle cx="${cx + 18}" cy="108" r="36" fill="${fillR}" fill-opacity=".78" stroke="${stroke}" stroke-width="1.6"/>
          <text x="${cx - 28}" y="112" text-anchor="middle" fill="#d9f2f7" font-size="11" font-weight="800">A</text>
          <text x="${cx + 28}" y="112" text-anchor="middle" fill="#d9f2f7" font-size="11" font-weight="800">B</text>
          <text x="${cx}" y="168" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="800" font-family="Consolas,monospace">${name}</text>
          <text x="${cx}" y="184" text-anchor="middle" fill="#89bcc9" font-size="9">${sub}</text>
        </g>`).join('')}
        ${label(20, 212, 'Tip: Filter right-table conditions in ON (not WHERE) when preserving NULL rows in a LEFT JOIN', '#ffe094', 9)}
      `);

    case 'sql-windows':
      return wrapSvg('SQL Window Functions PARTITION BY and ranking diagram', `
        ${label(20, 24, 'WINDOW FUNCTIONS · COMPUTE ACROSS ROWS WITHOUT COLLAPSING THEM', '#7ee8d1', 10)}
        ${box(20, 44, 520, 34, 'ROW_NUMBER() / DENSE_RANK() / LAG(rev) OVER (PARTITION BY dept ORDER BY rev DESC)', '', '#38bdf8')}
        ${[
          ['Eng', 'Ana', '$180k', '#1', '$180k', '#2ee2c0'],
          ['Eng', 'Marco', '$165k', '#2', '$345k', '#2ee2c0'],
          ['QA', 'Priya', '$155k', '#1', '$155k', '#f5b056'],
          ['QA', 'Sam', '$140k', '#2', '$295k', '#f5b056'],
        ].map(([dept, name, sal, rk, run, c], i) => `
          <rect x="20" y="${92 + i * 28}" width="520" height="24" rx="5" fill="#102b38" stroke="${c}" stroke-width=".9"/>
          <text x="40" y="${108 + i * 28}" fill="${c}" font-size="10" font-weight="700" font-family="Consolas,monospace">${dept}</text>
          <text x="115" y="${108 + i * 28}" fill="#fff" font-size="10" font-family="Consolas,monospace">${name}</text>
          <text x="215" y="${108 + i * 28}" fill="#bfe6ee" font-size="10" font-family="Consolas,monospace">${sal}</text>
          <text x="315" y="${108 + i * 28}" fill="#ffe094" font-size="10" font-weight="700" font-family="Consolas,monospace">RANK ${rk}</text>
          <text x="415" y="${108 + i * 28}" fill="#7ee8d1" font-size="10" font-family="Consolas,monospace">SUM ${run}</text>`).join('')}
      `);

    case 'sql-indexes':
      return wrapSvg('Composite B-Tree index leftmost prefix rule and EXPLAIN ANALYZE', `
        ${label(20, 24, 'COMPOSITE INDEX (tenant_id, created_at) · LEFTMOST PREFIX RULE', '#7ee8d1', 10)}
        ${box(20, 46, 248, 72, 'Seq Scan (No Index)', '4,000,000 rows · 8,900 ms · O(N)', '#f472b6', '#331724')}
        ${box(292, 46, 248, 72, 'Index Only Scan (Covering)', '3 B-Tree hops · 1.4 ms · O(log N)', '#2ee2c0', '#113c3a')}
        <line x1="268" y1="82" x2="290" y2="82" stroke="#2ee2c0" stroke-width="2" marker-end="url(#arr-teal)"/>
        ${box(20, 134, 166, 68, 'WHERE tenant_id=?', '✓ Uses Index', '#2ee2c0')}
        ${box(197, 134, 166, 68, 'tenant_id & date', '✓ Uses Full Index', '#2ee2c0')}
        ${box(374, 134, 166, 68, 'WHERE created_at>?', '✗ Skips Left Prefix', '#f5b056')}
      `);

    case 'sql-acid':
      return wrapSvg('ACID transactions, MVCC snapshots and isolation levels', `
        ${label(20, 24, 'ACID TRANSACTIONS & MVCC SNAPSHOT ISOLATION', '#7ee8d1', 10)}
        ${box(20, 46, 122, 54, 'Atomicity', 'All or Rollback', '#2ee2c0')}
        ${box(152, 46, 122, 54, 'Consistency', 'Valid Constraints', '#38bdf8')}
        ${box(284, 46, 122, 54, 'Isolation', 'MVCC Snapshots', '#a78bfa')}
        ${box(416, 46, 124, 54, 'Durability', 'fsync WAL Log', '#f5b056')}
        ${[
          ['Read Committed', 'No dirty reads (Postgres default)', '#38bdf8'],
          ['Repeatable Read', 'Consistent snapshot; no non-repeatable reads', '#2ee2c0'],
          ['Serializable', 'Strictest; prevents write skew / phantoms', '#f5b056'],
        ].map(([lvl, desc, c], i) => `
          <rect x="20" y="${116 + i * 32}" width="520" height="26" rx="6" fill="#102b38" stroke="${c}" stroke-width="1"/>
          <text x="34" y="${133 + i * 32}" fill="${c}" font-size="10.5" font-weight="800" font-family="Consolas,monospace">${lvl}</text>
          <text x="195" y="${133 + i * 32}" fill="#d6eff4" font-size="10">${desc}</text>`).join('')}
      `);

    /* ==================== 5. NETWORKING & PROTOCOLS ==================== */
    case 'proto-tcp-tls':
      return wrapSvg('TCP 3-way handshake and TLS 1.3 1-RTT encrypted sequence diagram', `
        ${label(20, 24, 'TCP 3-WAY HANDSHAKE + TLS 1.3 (1-RTT ENCRYPTED CHANNEL)', '#7ee8d1', 10)}
        ${box(40, 38, 108, 30, 'Client', '', '#38bdf8')}
        ${box(412, 38, 108, 30, 'Server', '', '#2ee2c0')}
        <line x1="94" y1="68" x2="94" y2="212" stroke="#2c5c70" stroke-dasharray="4 3"/>
        <line x1="466" y1="68" x2="466" y2="212" stroke="#2c5c70" stroke-dasharray="4 3"/>
        <line x1="96" y1="90" x2="462" y2="90" stroke="#38bdf8" stroke-width="1.8" marker-end="url(#arr-sky)"/>
        ${label(280, 84, '1. TCP SYN (seq=x)', '#a8e1ff', 9.5, 'middle')}
        <line x1="464" y1="118" x2="98" y2="118" stroke="#2ee2c0" stroke-width="1.8" marker-end="url(#arr-teal)"/>
        ${label(280, 112, '2. TCP SYN-ACK (seq=y, ack=x+1)', '#8bf5df', 9.5, 'middle')}
        <line x1="96" y1="146" x2="462" y2="146" stroke="#a78bfa" stroke-width="1.8" marker-end="url(#arr-violet)"/>
        ${label(280, 140, '3. TCP ACK + TLS 1.3 ClientHello (Key Share)', '#dcd0ff', 9.5, 'middle')}
        <line x1="464" y1="176" x2="98" y2="176" stroke="#f5b056" stroke-width="1.8" marker-end="url(#arr-amber)"/>
        ${label(280, 170, '4. TLS ServerHello + Cert + Finished -> Encrypted HTTP!', '#ffe094', 9.5, 'middle')}
        ${label(280, 206, 'TLS 1.3 cuts handshake latency in half vs TLS 1.2 & enforces Perfect Forward Secrecy', '#8bbbc8', 9, 'middle')}
      `);

    case 'proto-http-dns':
      return wrapSvg('DNS resolution and HTTP/1.1 vs HTTP/2 vs HTTP/3 QUIC comparison', `
        ${label(20, 24, 'DNS LOOKUP -> HTTP EVOLUTION (HTTP/1.1 -> HTTP/2 -> HTTP/3 QUIC)', '#7ee8d1', 10)}
        ${box(20, 42, 118, 42, 'DNS Resolver', 'Root->TLD->Auth', '#f5b056')}
        <line x1="138" y1="63" x2="174" y2="63" stroke="#f5b056" stroke-width="1.6" marker-end="url(#arr-amber)"/>
        ${box(176, 42, 364, 42, 'IP Resolved (Cached via TTL) -> Open Transport', 'A / AAAA / CNAME / Anycast Edge', '#38bdf8')}
        ${box(20, 106, 164, 98, 'HTTP/1.1 (TCP)', '1 req/conn · Text', '#f472b6')}
        ${label(102, 188, 'HTTP Head-of-Line block', '#ffb4bd', 8.5, 'middle')}
        ${box(198, 106, 164, 98, 'HTTP/2 (TCP)', 'Binary · Multiplexed', '#38bdf8')}
        ${label(280, 188, 'Single TCP still HoL', '#a7dcff', 8.5, 'middle')}
        ${box(376, 106, 164, 98, 'HTTP/3 (QUIC/UDP)', '0-RTT · Stream-isolated', '#2ee2c0')}
        ${label(458, 188, 'Survives Wi-Fi->5G shift', '#8ef5de', 8.5, 'middle')}
      `);

    case 'proto-api':
      return wrapSvg('API protocols: REST, GraphQL, gRPC and WebSockets comparison', `
        ${label(20, 24, 'CHOOSING THE RIGHT API PROTOCOL FOR THE WORKLOAD', '#7ee8d1', 10)}
        ${box(18, 46, 124, 152, 'REST / JSON', 'HTTP verbs · Cacheable', '#38bdf8')}
        ${label(80, 156, 'Public APIs & CRUD', '#bfe6ff', 8.5, 'middle')}
        ${label(80, 174, 'Easy CDN caching', '#7aa9b7', 8, 'middle')}
        ${box(152, 46, 124, 152, 'GraphQL', 'Client picks fields', '#f472b6')}
        ${label(214, 156, 'Complex UI graphs', '#ffc2de', 8.5, 'middle')}
        ${label(214, 174, 'Watch N+1 DataLoader', '#7aa9b7', 8, 'middle')}
        ${box(286, 46, 124, 152, 'gRPC (HTTP/2)', 'Protobuf binary', '#2ee2c0')}
        ${label(348, 156, 'Microservice RPC', '#a3f7e3', 8.5, 'middle')}
        ${label(348, 174, 'Typed + Streaming', '#7aa9b7', 8, 'middle')}
        ${box(420, 46, 122, 152, 'WebSocket / SSE', 'Persistent push', '#f5b056')}
        ${label(481, 156, 'Chat / LLM tokens', '#ffe3a8', 8.5, 'middle')}
        ${label(481, 174, 'SSE = 1-way HTTP', '#7aa9b7', 8, 'middle')}
      `);

    case 'proto-oauth-jwt':
      return wrapSvg('OAuth 2.0 Authorization Code with PKCE and JWT verification flow', `
        ${label(20, 24, 'OAUTH 2.0 (AUTH CODE + PKCE) + OIDC + JWT ACCESS TOKENS', '#7ee8d1', 10)}
        ${box(20, 56, 114, 52, 'User / App', 'code_verifier', '#38bdf8')}
        ${box(222, 56, 122, 52, 'Auth Server', 'OIDC / Entra / IdP', '#a78bfa')}
        ${box(426, 56, 114, 52, 'Resource API', 'Verifies JWKS sig', '#2ee2c0')}
        <line x1="134" y1="72" x2="220" y2="72" stroke="#38bdf8" stroke-width="1.6" marker-end="url(#arr-sky)"/>
        ${label(177, 66, '1. Login+PKCE', '#a4dcff', 8.5, 'middle')}
        <line x1="220" y1="94" x2="136" y2="94" stroke="#a78bfa" stroke-width="1.6" marker-end="url(#arr-violet)"/>
        ${label(177, 108, '2. Auth Code->JWT', '#dcd0ff', 8.5, 'middle')}
        <line x1="134" y1="142" x2="480" y2="142" stroke="#2ee2c0" stroke-width="1.8" marker-end="url(#arr-teal)"/>
        ${label(308, 134, '3. Authorization: Bearer <Header.Payload.Signature>', '#8cf5df', 9.5, 'middle')}
        ${box(20, 162, 520, 44, 'JWT = Base64(Header) . Base64(Claims: sub, exp, aud) . Signature (RS256/ES256)', 'Short-lived access tokens + HttpOnly refresh token rotation + mTLS for service-to-service', '#f5b056')}
      `);

    /* ==================== 6. DEVOPS, CLOUD & PLATFORM ENGINEERING ==================== */
    case 'devops-cicd':
      return wrapSvg('CI/CD pipeline and progressive canary deployment flow', `
        ${label(20, 24, 'CI/CD PIPELINE -> PROGRESSIVE CANARY ROLLOUT & AUTO-ROLLBACK', '#7ee8d1', 10)}
        ${box(18, 52, 92, 48, 'Git PR', 'Lint + Unit', '#38bdf8')}
        <line x1="110" y1="76" x2="130" y2="76" stroke="#38bdf8" stroke-width="1.6" marker-end="url(#arr-sky)"/>
        ${box(132, 52, 100, 48, 'Build Image', 'SBOM + Scan', '#a78bfa')}
        <line x1="232" y1="76" x2="252" y2="76" stroke="#a78bfa" stroke-width="1.6" marker-end="url(#arr-violet)"/>
        ${box(254, 52, 118, 48, 'Canary 5%', 'Monitor SLOs', '#f5b056')}
        <line x1="372" y1="76" x2="398" y2="76" stroke="#2ee2c0" stroke-width="1.6" marker-end="url(#arr-teal)"/>
        ${box(400, 52, 140, 48, '100% Rollout', 'Or Auto-Rollback', '#2ee2c0')}
        ${box(18, 126, 166, 74, 'Rolling Update', 'Replaces pods gradually; zero extra infra', '#38bdf8')}
        ${box(198, 126, 166, 74, 'Blue / Green', 'Instant LB flip; 2x peak infra cost', '#a78bfa')}
        ${box(378, 126, 162, 74, 'Canary + Flags', 'Decouple deploy from release; safest blast radius', '#2ee2c0')}
      `);

    case 'devops-k8s':
      return wrapSvg('Kubernetes control plane and worker node architecture diagram', `
        ${label(20, 24, 'KUBERNETES ARCHITECTURE · DECLARATIVE RECONCILIATION LOOP', '#7ee8d1', 10)}
        <rect x="20" y="38" width="218" height="168" rx="10" fill="#0d2838" stroke="#a78bfa" stroke-width="1.5"/>
        ${label(129, 58, 'CONTROL PLANE', '#d9c9ff', 10, 'middle')}
        ${box(34, 68, 190, 34, 'kube-apiserver', 'Auth + Admission', '#a78bfa')}
        ${box(34, 110, 90, 38, 'etcd', 'Cluster State', '#f5b056')}
        ${box(134, 110, 90, 38, 'Scheduler', 'Pod Placement', '#38bdf8')}
        ${box(34, 156, 190, 36, 'Controller Manager', 'Desired == Actual', '#2ee2c0')}
        <line x1="238" y1="118" x2="278" y2="118" stroke="#2ee2c0" stroke-width="1.8" marker-end="url(#arr-teal)"/>
        <rect x="280" y="38" width="260" height="168" rx="10" fill="#0d2838" stroke="#2ee2c0" stroke-width="1.5"/>
        ${label(410, 58, 'WORKER NODE (DATA PLANE)', '#8cf5df', 10, 'middle')}
        ${box(296, 68, 110, 38, 'kubelet', 'Node Agent', '#38bdf8')}
        ${box(416, 68, 110, 38, 'kube-proxy', 'Service Routing', '#38bdf8')}
        ${box(296, 118, 110, 72, 'Pod A', 'Container + Sidecar', '#2ee2c0')}
        ${box(416, 118, 110, 72, 'Pod B (HPA)', 'Auto-scaled replica', '#2ee2c0')}
      `);

    case 'devops-iac-gitops':
      return wrapSvg('Infrastructure as Code and GitOps continuous reconciliation loop', `
        ${label(20, 24, 'IAC (TERRAFORM / BICEP) + GITOPS RECONCILIATION LOOP', '#7ee8d1', 10)}
        ${box(20, 76, 114, 66, 'Git Repo', 'Declarative State', '#38bdf8')}
        <line x1="134" y1="109" x2="168" y2="109" stroke="#38bdf8" stroke-width="1.8" marker-end="url(#arr-sky)"/>
        ${box(170, 76, 128, 66, 'Plan / Diff', 'PR Review + Policy', '#f5b056')}
        <line x1="298" y1="109" x2="332" y2="109" stroke="#2ee2c0" stroke-width="1.8" marker-end="url(#arr-teal)"/>
        ${box(334, 76, 102, 66, 'GitOps Agent', 'ArgoCD / TF', '#a78bfa')}
        <line x1="436" y1="109" x2="464" y2="109" stroke="#2ee2c0" stroke-width="1.8" marker-end="url(#arr-teal)"/>
        ${box(466, 76, 78, 66, 'Cloud', 'Live Infra', '#2ee2c0')}
        <path d="M505 142 Q390 198 385 144" fill="none" stroke="#f472b6" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#arr-pink)"/>
        ${label(280, 198, 'Continuous Drift Detection: Manual console edits are automatically flagged & reconciled', '#9bc5d1', 9.2, 'middle')}
      `);

    case 'devops-observability':
      return wrapSvg('Three pillars of observability and OpenTelemetry distributed trace waterfall', `
        ${label(20, 24, 'OBSERVABILITY · METRICS + STRUCTURED LOGS + DISTRIBUTED TRACES', '#7ee8d1', 10)}
        ${box(20, 42, 164, 48, 'Metrics (RED/USE)', 'p95 latency · Error rate', '#2ee2c0')}
        ${box(198, 42, 164, 48, 'Structured Logs', 'JSON + trace_id', '#38bdf8')}
        ${box(376, 42, 164, 48, 'Traces (OTel)', 'Cross-service spans', '#a78bfa')}
        <rect x="20" y="106" width="520" height="104" rx="8" fill="#0d2635" stroke="#234d60"/>
        ${label(32, 124, 'DISTRIBUTED TRACE WATERFALL (trace_id=8f2a9c · Total 142ms)', '#ffe094', 9)}
        ${[
          ['API Gateway', 32, 480, '#38bdf8', '142ms'],
          ['Auth Service', 52, 85, '#2ee2c0', '22ms'],
          ['Orders Service', 137, 360, '#a78bfa', '112ms'],
          ['PostgreSQL Query', 175, 290, '#f472b6', '91ms (Bottleneck!)'],
        ].map(([name, x, w, c, dur], i) => `
          <rect x="${x}" y="${133 + i * 18}" width="${w}" height="13" rx="3" fill="${c}" opacity=".85"/>
          <text x="${x + 6}" y="${143 + i * 18}" fill="#071822" font-size="8.5" font-weight="800">${name} · ${dur}</text>`).join('')}
      `);

    /* ==================== 7. MODERN AI, LLMs & AGENTS ==================== */
    case 'ai-transformer':
      return wrapSvg('Transformer LLM pipeline from tokenization to self-attention and next-token prediction', `
        ${label(20, 24, 'TRANSFORMER LLM PIPELINE · NEXT-TOKEN PREDICTION ENGINE', '#7ee8d1', 10)}
        ${box(16, 70, 92, 68, 'Tokenizer', 'Text -> IDs', '#38bdf8')}
        <line x1="108" y1="104" x2="128" y2="104" stroke="#38bdf8" stroke-width="1.6" marker-end="url(#arr-sky)"/>
        ${box(130, 70, 96, 68, 'Embeddings', 'Vectors + Pos', '#a78bfa')}
        <line x1="226" y1="104" x2="246" y2="104" stroke="#a78bfa" stroke-width="1.6" marker-end="url(#arr-violet)"/>
        ${box(248, 52, 146, 104, 'Self-Attention x N', 'Q · K^T / sqrt(d) · V', '#2ee2c0', '#113c3a')}
        <line x1="394" y1="104" x2="414" y2="104" stroke="#2ee2c0" stroke-width="1.6" marker-end="url(#arr-teal)"/>
        ${box(416, 70, 126, 68, 'Softmax Logits', 'Sample Next Token', '#f5b056')}
        ${label(280, 196, 'Context Window = finite working memory · Attention cost scales O(n²) with sequence length (mitigated by KV Cache)', '#9bc5d1', 8.8, 'middle')}
      `);

    case 'ai-rag':
      return wrapSvg('Retrieval-Augmented Generation hybrid search and grounded prompt pipeline', `
        ${label(20, 24, 'RAG ARCHITECTURE · HYBRID SEARCH (VECTOR + BM25) + RERANKER', '#7ee8d1', 10)}
        ${box(18, 46, 114, 48, 'Docs -> Chunks', 'Overlap + Meta', '#38bdf8')}
        <line x1="132" y1="70" x2="162" y2="70" stroke="#38bdf8" stroke-width="1.6" marker-end="url(#arr-sky)"/>
        ${box(164, 46, 128, 48, 'Embed + Vector DB', 'HNSW + BM25 Index', '#a78bfa')}
        ${box(18, 134, 114, 52, 'User Query', 'Embed + Keywords', '#2ee2c0')}
        <line x1="132" y1="160" x2="218" y2="96" stroke="#2ee2c0" stroke-width="1.8" marker-end="url(#arr-teal)"/>
        <line x1="292" y1="70" x2="322" y2="108" stroke="#a78bfa" stroke-width="1.6" marker-end="url(#arr-violet)"/>
        ${box(318, 92, 98, 56, 'Top-K Rerank', 'ACL Filter!', '#f5b056')}
        <line x1="416" y1="120" x2="438" y2="120" stroke="#f5b056" stroke-width="1.6" marker-end="url(#arr-amber)"/>
        ${box(440, 84, 102, 72, 'LLM Prompt', 'Grounded + Cites', '#2ee2c0')}
        ${label(280, 210, 'Critical production rule: Enforce user document ACL permissions BEFORE retrieval enters the prompt!', '#ff9aa0', 9, 'middle')}
      `);

    case 'ai-agents-mcp':
      return wrapSvg('AI Agent ReAct loop with MCP tool calling and guardrails', `
        ${label(20, 24, 'AI AGENTS · PLAN -> TOOL CALL (MCP) -> OBSERVE -> GUARDRAILS', '#7ee8d1', 10)}
        ${box(20, 74, 116, 62, 'Goal + Context', 'System Policy', '#38bdf8')}
        <line x1="136" y1="105" x2="168" y2="105" stroke="#38bdf8" stroke-width="1.8" marker-end="url(#arr-sky)"/>
        ${box(170, 56, 134, 98, 'Agent LLM Core', 'Reason & Plan Loop', '#a78bfa', '#1c2444')}
        <line x1="304" y1="84" x2="362" y2="68" stroke="#2ee2c0" stroke-width="1.7" marker-end="url(#arr-teal)"/>
        <line x1="362" y1="134" x2="306" y2="122" stroke="#f5b056" stroke-width="1.7" marker-end="url(#arr-amber)"/>
        ${box(366, 44, 174, 52, 'MCP Tool Servers', 'SQL · Git · Docs · APIs', '#2ee2c0')}
        ${box(366, 112, 174, 52, 'Guardrails & Approvals', 'Sandboxed · Human-in-Loop', '#f472b6', '#331a29')}
        ${label(280, 202, 'MCP (Model Context Protocol) standardizes how any agent discovers & calls tools securely with schemas', '#9bc5d1', 9, 'middle')}
      `);

    case 'ai-evals-ops':
      return wrapSvg('LLM evaluation pyramid, inference optimization and fine-tuning trade-offs', `
        ${label(20, 24, 'PRODUCTION AI ENGINEERING · EVALS + LATENCY/COST LADDER', '#7ee8d1', 10)}
        ${box(18, 46, 166, 74, '1. Prompt + RAG', 'Fastest iteration; 80% of wins', '#2ee2c0')}
        ${box(196, 46, 166, 74, '2. Eval Harness', 'Golden dataset + LLM-as-Judge', '#38bdf8')}
        ${box(374, 46, 166, 74, '3. Fine-Tune (LoRA/DPO)', 'Style, format & narrow domain', '#a78bfa')}
        ${box(18, 136, 166, 68, 'KV & Prompt Cache', 'Reuse prefixes -> cut TTFT & cost', '#f5b056')}
        ${box(196, 136, 166, 68, 'Quantization (INT8/4)', 'Smaller VRAM · higher throughput', '#f5b056')}
        ${box(374, 136, 166, 68, 'Model Routing', 'Small fast model -> Frontier fallback', '#2ee2c0')}
      `);

    /* ==================== 8. SECURITY, CONCURRENCY & CLEAN ARCHITECTURE ==================== */
    case 'sec-owasp':
      return wrapSvg('Defense-in-depth Zero Trust layers and OWASP Top 10 protections', `
        ${label(20, 24, 'ZERO TRUST DEFENSE-IN-DEPTH · NEVER TRUST ANY SINGLE LAYER', '#7ee8d1', 10)}
        ${box(20, 48, 116, 134, '1. Edge WAF', 'Rate Limit · DDoS', '#38bdf8')}
        ${box(150, 48, 120, 134, '2. AuthN / AuthZ', 'OIDC · RBAC · IDOR', '#a78bfa')}
        ${box(284, 48, 120, 134, '3. App Controls', 'Param SQL · CSP', '#2ee2c0')}
        ${box(418, 48, 122, 134, '4. Data & Secrets', 'KMS · TLS · Vault', '#f5b056')}
        <line x1="136" y1="115" x2="148" y2="115" stroke="#2ee2c0" stroke-width="1.8" marker-end="url(#arr-teal)"/>
        <line x1="270" y1="115" x2="282" y2="115" stroke="#2ee2c0" stroke-width="1.8" marker-end="url(#arr-teal)"/>
        <line x1="404" y1="115" x2="416" y2="115" stroke="#2ee2c0" stroke-width="1.8" marker-end="url(#arr-teal)"/>
        ${label(280, 206, 'Top killers: Broken Access Control (IDOR), Injection (SQL/Prompt), SSRF, Leaked Secrets', '#ff9aa0', 9.2, 'middle')}
      `);

    case 'sec-concurrency':
      return wrapSvg('Async event loop versus multi-threading and race condition locks', `
        ${label(20, 24, 'ASYNC EVENT LOOP (I/O-BOUND)', '#2ee2c0', 10)}
        ${label(292, 24, 'THREADS + LOCKS (CPU-BOUND)', '#f5b056', 10)}
        ${box(20, 46, 110, 48, 'Call Stack', 'Single Thread', '#2ee2c0')}
        ${box(148, 46, 110, 48, 'OS epoll/kqueue', 'Non-blocking I/O', '#38bdf8')}
        ${box(20, 118, 238, 44, 'Microtask + Event Queue', 'Promises / Callbacks', '#a78bfa')}
        <path d="M130 70 L146 70" stroke="#38bdf8" stroke-width="1.6" marker-end="url(#arr-sky)"/>
        <path d="M203 94 L203 116" stroke="#a78bfa" stroke-width="1.6" marker-end="url(#arr-violet)"/>
        <path d="M75 118 L75 96" stroke="#2ee2c0" stroke-width="1.6" marker-end="url(#arr-teal)"/>
        <line x1="274" y1="30" x2="274" y2="210" stroke="#1b3e50" stroke-dasharray="4 4"/>
        ${box(292, 46, 112, 42, 'Thread 1', 'Lock A -> wait B', '#f5b056')}
        ${box(426, 46, 114, 42, 'Thread 2', 'Lock B -> wait A', '#f472b6')}
        ${box(292, 112, 248, 52, 'Deadlock / Race Prevention', 'Consistent lock order · Channels · Immutability', '#2ee2c0')}
        ${label(280, 204, 'Rule: Use async/await for network I/O; worker pools/threads for heavy CPU compute', '#9bc5d1', 9, 'middle')}
      `);

    case 'sec-clean-arch':
    default:
      return wrapSvg('Hexagonal Clean Architecture with ports, adapters and dependency inversion', `
        ${label(20, 24, 'HEXAGONAL / CLEAN ARCHITECTURE · DEPENDENCIES POINT INWARD', '#7ee8d1', 10)}
        <rect x="176" y="44" width="208" height="148" rx="14" fill="#10363f" stroke="#2ee2c0" stroke-width="1.8"/>
        ${label(280, 68, 'DOMAIN CORE', '#8af5de', 10.5, 'middle')}
        ${box(202, 82, 156, 44, 'Business Rules', 'Pure · Zero DB/HTTP', '#2ee2c0')}
        ${box(202, 136, 156, 40, 'Ports (Interfaces)', 'Repo / PaymentPort', '#38bdf8')}
        ${box(18, 60, 128, 48, 'HTTP / gRPC', 'Inbound Adapter', '#a78bfa')}
        ${box(18, 126, 128, 48, 'CLI / Queue', 'Inbound Adapter', '#a78bfa')}
        ${box(414, 60, 128, 48, 'Postgres Repo', 'Outbound Adapter', '#f5b056')}
        ${box(414, 126, 128, 48, 'Stripe / Mock', 'Outbound Adapter', '#f5b056')}
        <line x1="146" y1="84" x2="174" y2="96" stroke="#a78bfa" stroke-width="1.8" marker-end="url(#arr-violet)"/>
        <line x1="146" y1="150" x2="174" y2="146" stroke="#a78bfa" stroke-width="1.8" marker-end="url(#arr-violet)"/>
        <line x1="414" y1="84" x2="386" y2="148" stroke="#f5b056" stroke-width="1.8" marker-end="url(#arr-amber)"/>
        <line x1="414" y1="150" x2="386" y2="156" stroke="#f5b056" stroke-width="1.8" marker-end="url(#arr-amber)"/>
        ${label(280, 212, 'Result: Swap Postgres, Stripe, or REST without touching core domain logic or unit tests', '#9bc5d1', 9, 'middle')}
      `);
  }
}

/* ==================== INTERACTIVE DSA VISUAL SANDBOX ==================== */
export function createDsaSandboxState() {
  return {
    kind: 'array', // array | stack | queue | hashmap | bst | heap
    items: [12, 28, 45, 63],
    hashEntries: [{ k: 'ana', v: 'Senior' }, { k: 'priya', v: 'SDET' }, { k: 'marco', v: 'SDE II' }],
    bstValues: [50, 30, 75, 20, 40, 65],
    heapValues: [8, 15, 12, 30, 24],
    highlight: null,
    log: 'Pick any Data Structure below and run live operations to see pointers, buckets, or tree paths update visually.',
  };
}

function hashBucket(key, cap = 5) {
  let h = 0;
  for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) % cap;
  return h;
}

function heapPush(arr, val) {
  const next = [...arr, val];
  let i = next.length - 1;
  while (i > 0) {
    const p = Math.floor((i - 1) / 2);
    if (next[p] <= next[i]) break;
    [next[p], next[i]] = [next[i], next[p]];
    i = p;
  }
  return next;
}

function heapPop(arr) {
  if (!arr.length) return { min: null, next: [] };
  const min = arr[0];
  const next = [...arr];
  const last = next.pop();
  if (next.length) {
    next[0] = last;
    let i = 0;
    while (true) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      let small = i;
      if (l < next.length && next[l] < next[small]) small = l;
      if (r < next.length && next[r] < next[small]) small = r;
      if (small === i) break;
      [next[i], next[small]] = [next[small], next[i]];
      i = small;
    }
  }
  return { min, next };
}

export function runDsaSandboxOp(state, op, rawVal = '') {
  const nextNum = Number(rawVal);
  const val = Number.isFinite(nextNum) && String(rawVal).trim() !== ''
    ? Math.max(1, Math.min(99, Math.round(nextNum)))
    : Math.floor(10 + Math.random() * 85);

  if (op === 'switch') {
    state.kind = rawVal;
    state.highlight = null;
    state.log = `Switched interactive visualizer to ${rawVal.toUpperCase()}.`;
    return state;
  }

  if (op === 'reset') {
    const fresh = createDsaSandboxState();
    fresh.kind = state.kind;
    Object.assign(state, fresh);
    state.log = `Reset ${state.kind.toUpperCase()} to default sample data.`;
    return state;
  }

  if (state.kind === 'array') {
    if (op === 'push') {
      if (state.items.length >= 8) { state.log = 'Capacity reached (8 slots) — in real dynamic arrays, a 2x resize copies O(n) elements once!'; return state; }
      state.items.push(val);
      state.highlight = state.items.length - 1;
      state.log = `Appended ${val} at index [${state.highlight}] in O(1) amortized time.`;
    } else if (op === 'pop') {
      if (!state.items.length) { state.log = 'Array is empty.'; return state; }
      const removed = state.items.pop();
      state.highlight = null;
      state.log = `Popped tail value ${removed} in O(1) time (no shifting required).`;
    } else if (op === 'search') {
      const idx = state.items.indexOf(val);
      state.highlight = idx >= 0 ? idx : null;
      state.log = idx >= 0
        ? `Found ${val} at index [${idx}] after scanning ${idx + 1} cell(s) (O(n) linear search).`
        : `${val} not found after checking all ${state.items.length} elements (O(n)).`;
    }
  } else if (state.kind === 'stack') {
    if (op === 'push') {
      if (state.items.length >= 6) { state.log = 'Stack overflow guard (max 6 frames shown). Pop a frame first!'; return state; }
      state.items.push(val);
      state.highlight = state.items.length - 1;
      state.log = `PUSH(${val}) onto TOP in O(1). LIFO: ${val} will be popped first.`;
    } else if (op === 'pop') {
      if (!state.items.length) { state.log = 'Stack underflow: stack is empty.'; return state; }
      const top = state.items.pop();
      state.highlight = state.items.length - 1;
      state.log = `POP() returned ${top} in O(1) from TOP.`;
    }
  } else if (state.kind === 'queue') {
    if (op === 'push') {
      if (state.items.length >= 7) { state.log = 'Queue buffer full (7 items). Dequeue from FRONT first.'; return state; }
      state.items.push(val);
      state.highlight = state.items.length - 1;
      state.log = `ENQUEUE(${val}) at REAR in O(1). Waiting behind ${state.items.length - 1} item(s).`;
    } else if (op === 'pop') {
      if (!state.items.length) { state.log = 'Queue is empty.'; return state; }
      const front = state.items.shift();
      state.highlight = 0;
      state.log = `DEQUEUE() served ${front} from FRONT in O(1) (FIFO order preserved).`;
    }
  } else if (state.kind === 'hashmap') {
    const key = String(rawVal || `k${val}`).trim().toLowerCase().slice(0, 8);
    const b = hashBucket(key, 5);
    if (op === 'push') {
      const existing = state.hashEntries.find(e => e.k === key);
      if (existing) existing.v = `v${val}`;
      else state.hashEntries.push({ k: key, v: `v${val}` });
      state.highlight = b;
      const chainLen = state.hashEntries.filter(e => hashBucket(e.k, 5) === b).length;
      state.log = `PUT("${key}") -> hash % 5 = bucket [${b}] (${chainLen > 1 ? `collision chained: ${chainLen} keys` : 'O(1) direct slot'}).`;
    } else if (op === 'search') {
      const hit = state.hashEntries.find(e => e.k === key);
      state.highlight = b;
      state.log = hit
        ? `GET("${key}") -> bucket [${b}] -> FOUND value "${hit.v}" in O(1) avg.`
        : `GET("${key}") -> bucket [${b}] -> Key miss.`;
    } else if (op === 'pop') {
      const before = state.hashEntries.length;
      state.hashEntries = state.hashEntries.filter(e => e.k !== key);
      state.highlight = b;
      state.log = state.hashEntries.length < before
        ? `DELETE("${key}") removed from bucket [${b}] in O(1) avg.`
        : `Key "${key}" not present in bucket [${b}].`;
    }
  } else if (state.kind === 'bst') {
    if (op === 'push') {
      if (state.bstValues.includes(val)) { state.highlight = val; state.log = `${val} already exists in the BST.`; return state; }
      if (state.bstValues.length >= 11) { state.log = 'Visual BST capped at 11 nodes for crisp display — click Reset to try a new tree.'; return state; }
      state.bstValues.push(val);
      state.highlight = val;
      state.log = `Inserted ${val} following Left < Node < Right invariant in O(log n) avg.`;
    } else if (op === 'search') {
      const path = [];
      let root = buildBst(state.bstValues);
      let found = false;
      while (root) {
        path.push(root.val);
        if (root.val === val) { found = true; break; }
        root = val < root.val ? root.left : root.right;
      }
      state.highlight = found ? val : null;
      state.log = found
        ? `BST Search(${val}): FOUND in ${path.length} step(s)! Path: ${path.join(' -> ')}`
        : `BST Search(${val}): Miss after ${path.length} step(s). Path: ${path.join(' -> ')} -> NULL`;
    }
  } else if (state.kind === 'heap') {
    if (op === 'push') {
      if (state.heapValues.length >= 7) { state.log = 'Visual Min-Heap capped at 7 nodes — click Extract Min!'; return state; }
      state.heapValues = heapPush(state.heapValues, val);
      state.highlight = state.heapValues.indexOf(val);
      state.log = `PUSH(${val}) + sift-up in O(log n). Current minimum at root = ${state.heapValues[0]}.`;
    } else if (op === 'pop') {
      if (!state.heapValues.length) { state.log = 'Heap is empty.'; return state; }
      const { min, next } = heapPop(state.heapValues);
      state.heapValues = next;
      state.highlight = 0;
      state.log = `EXTRACT-MIN() returned ${min} in O(log n) after sift-down. New root = ${next[0] ?? 'empty'}.`;
    }
  }
  return state;
}

function buildBst(vals) {
  let root = null;
  for (const v of vals) {
    const node = { val: v, left: null, right: null };
    if (!root) { root = node; continue; }
    let cur = root;
    while (true) {
      if (v < cur.val) {
        if (!cur.left) { cur.left = node; break; }
        cur = cur.left;
      } else {
        if (!cur.right) { cur.right = node; break; }
        cur = cur.right;
      }
    }
  }
  return root;
}

export function dsaSandboxSvg(state) {
  if (state.kind === 'array') {
    return wrapSvg('Interactive Dynamic Array Visualizer', `
      ${label(20, 24, `DYNAMIC ARRAY · LENGTH ${state.items.length} / CAPACITY 8 · O(1) INDEXING`, '#7ee8d1', 10)}
      ${Array.from({ length: 8 }, (_, i) => {
        const x = 24 + i * 64;
        const has = i < state.items.length;
        const hi = state.highlight === i;
        return `<rect x="${x}" y="68" width="58" height="54" rx="7" fill="${hi ? '#19544e' : has ? '#123846' : '#0c2330'}" stroke="${hi ? '#ffe094' : has ? '#2ee2c0' : '#264b5c'}" stroke-dasharray="${has ? '' : '4 3'}" stroke-width="${hi ? 2.4 : 1.5}"/>
          <text x="${x + 29}" y="100" text-anchor="middle" fill="${has ? '#fff' : '#537b8a'}" font-size="14" font-weight="800" font-family="Consolas,monospace">${has ? state.items[i] : '·'}</text>
          <text x="${x + 29}" y="140" text-anchor="middle" fill="#8bc2cf" font-size="10" font-family="Consolas,monospace">[${i}]</text>`;
      }).join('')}
      ${label(24, 186, 'Contiguous memory cells mean CPU prefetching makes array iteration blazingly fast.', '#95c1ce', 9.5)}
    `, 560, 210);
  }

  if (state.kind === 'stack') {
    const shown = [...state.items].reverse();
    return wrapSvg('Interactive Stack LIFO Visualizer', `
      ${label(20, 24, `STACK (LIFO) · SIZE ${state.items.length} · TOP = ${state.items.at(-1) ?? 'EMPTY'}`, '#7ee8d1', 10)}
      <rect x="200" y="38" width="160" height="156" rx="10" fill="#0d2533" stroke="#2d5f72" stroke-width="1.6"/>
      ${shown.map((val, idx) => {
        const y = 46 + idx * 24;
        const isTop = idx === 0;
        return `<rect x="212" y="${y}" width="136" height="20" rx="5" fill="${isTop ? '#17544e' : '#123747'}" stroke="${isTop ? '#ffe094' : '#38bdf8'}"/>
          <text x="280" y="${y + 14}" text-anchor="middle" fill="#fff" font-size="11" font-weight="700" font-family="Consolas,monospace">${val}${isTop ? '  ← TOP' : ''}</text>`;
      }).join('') || label(280, 118, '(empty stack)', '#6f96a4', 10.5, 'middle')}
    `, 560, 210);
  }

  if (state.kind === 'queue') {
    return wrapSvg('Interactive Queue FIFO Visualizer', `
      ${label(20, 24, `QUEUE (FIFO) · SIZE ${state.items.length} · FRONT = ${state.items[0] ?? 'EMPTY'} · REAR = ${state.items.at(-1) ?? 'EMPTY'}`, '#7ee8d1', 10)}
      ${state.items.map((val, i) => {
        const x = 34 + i * 70;
        const isFront = i === 0;
        const isRear = i === state.items.length - 1;
        return `<rect x="${x}" y="78" width="60" height="48" rx="7" fill="${isFront ? '#3b2c14' : isRear ? '#154b49' : '#123545'}" stroke="${isFront ? '#f5b056' : isRear ? '#2ee2c0' : '#38bdf8'}" stroke-width="1.8"/>
          <text x="${x + 30}" y="107" text-anchor="middle" fill="#fff" font-size="13.5" font-weight="800" font-family="Consolas,monospace">${val}</text>
          ${isFront ? label(x + 30, 66, 'FRONT', '#f5b056', 9.5, 'middle') : ''}
          ${isRear ? label(x + 30, 146, 'REAR', '#2ee2c0', 9.5, 'middle') : ''}`;
      }).join('') || label(280, 108, '(empty queue — enqueue a value!)', '#6f96a4', 11, 'middle')}
    `, 560, 210);
  }

  if (state.kind === 'hashmap') {
    return wrapSvg('Interactive Hash Map Visualizer', `
      ${label(20, 24, 'HASH MAP (5 BUCKETS · SEPARATE CHAINING) · O(1) AVG GET/PUT', '#7ee8d1', 10)}
      ${[0, 1, 2, 3, 4].map(b => {
        const y = 38 + b * 32;
        const entries = state.hashEntries.filter(e => hashBucket(e.k, 5) === b);
        const hi = state.highlight === b;
        return `<rect x="24" y="${y}" width="54" height="24" rx="5" fill="${hi ? '#17544e' : '#102d3c'}" stroke="${hi ? '#ffe094' : '#38bdf8'}"/>
          <text x="51" y="${y + 16}" text-anchor="middle" fill="#fff" font-size="10.5" font-family="Consolas,monospace">[${b}]</text>
          ${entries.map((e, idx) => `
            <line x1="${78 + idx * 116}" y1="${y + 12}" x2="${98 + idx * 116}" y2="${y + 12}" stroke="#2ee2c0" stroke-width="1.4" marker-end="url(#arr-teal)"/>
            <rect x="${100 + idx * 116}" y="${y}" width="96" height="24" rx="5" fill="#133a48" stroke="${idx > 0 ? '#f5b056' : '#2ee2c0'}"/>
            <text x="${148 + idx * 116}" y="${y + 15.5}" text-anchor="middle" fill="#eef9f8" font-size="9.5" font-family="Consolas,monospace">${escape(e.k)}:${escape(e.v)}</text>`).join('')}`;
      }).join('')}
    `, 560, 210);
  }

  if (state.kind === 'bst') {
    const root = buildBst(state.bstValues);
    const edges = [];
    const nodes = [];
    const walk = (node, x, y, dx, depth) => {
      if (!node || depth > 3) return;
      if (node.left && depth < 3) {
        edges.push(`<line x1="${x}" y1="${y}" x2="${x - dx}" y2="${y + 48}" stroke="#2e677a" stroke-width="1.8"/>`);
        walk(node.left, x - dx, y + 48, dx * 0.52, depth + 1);
      }
      if (node.right && depth < 3) {
        edges.push(`<line x1="${x}" y1="${y}" x2="${x + dx}" y2="${y + 48}" stroke="#2e677a" stroke-width="1.8"/>`);
        walk(node.right, x + dx, y + 48, dx * 0.52, depth + 1);
      }
      const hi = state.highlight === node.val;
      nodes.push(`<circle cx="${x}" cy="${y}" r="16" fill="${hi ? '#17544e' : '#102e3d'}" stroke="${hi ? '#ffe094' : '#2ee2c0'}" stroke-width="${hi ? 2.5 : 1.7}"/>
        <text x="${x}" y="${y + 4}" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="800" font-family="Consolas,monospace">${node.val}</text>`);
    };
    walk(root, 280, 50, 120, 0);
    return wrapSvg('Interactive Binary Search Tree Visualizer', `
      ${label(20, 22, `BINARY SEARCH TREE · ${state.bstValues.length} NODES · LEFT < NODE < RIGHT`, '#7ee8d1', 10)}
      ${edges.join('')}${nodes.join('')}
    `, 560, 210);
  }

  // Min-Heap visualizer
  const coords = [[165, 52], [95, 106], [235, 106], [56, 162], [134, 162], [196, 162], [274, 162]];
  const edges = [];
  for (let i = 1; i < Math.min(state.heapValues.length, 7); i++) {
    const p = Math.floor((i - 1) / 2);
    edges.push(`<line x1="${coords[p][0]}" y1="${coords[p][1]}" x2="${coords[i][0]}" y2="${coords[i][1]}" stroke="#2e677a" stroke-width="1.8"/>`);
  }
  const nodes = state.heapValues.slice(0, 7).map((v, i) => {
    const [cx, cy] = coords[i];
    const hi = state.highlight === i || i === 0;
    return `<circle cx="${cx}" cy="${cy}" r="16" fill="${i === 0 ? '#17544e' : '#102e3d'}" stroke="${hi ? '#ffe094' : '#38bdf8'}" stroke-width="${hi ? 2.3 : 1.6}"/>
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#fff" font-size="11" font-weight="800" font-family="Consolas,monospace">${v}</text>`;
  }).join('');
  return wrapSvg('Interactive Min-Heap Visualizer', `
    ${label(20, 22, `MIN-HEAP · MIN AT ROOT = ${state.heapValues[0] ?? 'EMPTY'} · TREE + ARRAY SYNC`, '#7ee8d1', 10)}
    ${edges.join('')}${nodes}
    ${label(320, 68, 'ARRAY REPRESENTATION', '#f5b056', 9.5)}
    ${state.heapValues.slice(0, 7).map((v, i) => `
      <rect x="${320 + (i % 4) * 56}" y="${80 + Math.floor(i / 4) * 54}" width="48" height="36" rx="5" fill="${i === 0 ? '#17544e' : '#113040'}" stroke="${i === 0 ? '#2ee2c0' : '#38bdf8'}"/>
      <text x="${344 + (i % 4) * 56}" y="${102 + Math.floor(i / 4) * 54}" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700" font-family="Consolas,monospace">${v}</text>
      <text x="${344 + (i % 4) * 56}" y="${127 + Math.floor(i / 4) * 54}" text-anchor="middle" fill="#7aa9b7" font-size="8.5" font-family="Consolas,monospace">[${i}]</text>`).join('')}
  `, 560, 210);
}
