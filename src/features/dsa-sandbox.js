/* Interactive DSA Visual Sandbox — 9 live graphical data structures styled in the
   light-theme 2D cartoon paper-office aesthetic (Somehow We Manage). */

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const DSA_KINDS = [
  ['array', 'Dynamic Array'],
  ['linkedlist', 'Linked List'],
  ['stack', 'Stack (LIFO)'],
  ['queue', 'Queue (FIFO)'],
  ['hashmap', 'Hash Map'],
  ['bst', 'Binary Search Tree'],
  ['heap', 'Min-Heap'],
  ['graph', 'Graph BFS / Dijkstra'],
  ['trie', 'Trie & Bloom'],
];

export function createSandboxState(kind = 'array') {
  return {
    kind, // array | linkedlist | stack | queue | hashmap | bst | heap | graph | trie
    items: [14, 27, 42, 58],
    listItems: [12, 34, 56, 78],
    hashEntries: [{ k: 'tim', v: 'SDE II' }, { k: 'penny', v: 'Front' }, { k: 'dale', v: 'SOP' }],
    bstValues: [50, 30, 75, 20, 40, 65],
    heapValues: [8, 15, 12, 30, 24],
    graphMode: 'dijkstra',
    graphHeavy: false,
    graphPath: ['A', 'C', 'E', 'F'],
    trieWords: ['api', 'app', 'auth', 'sql'],
    trieQuery: 'ap',
    highlight: null,
    log: 'Try inserting, popping, searching, or toggling operations to watch nodes, pointers, and paths update live.',
  };
}

function hashBucket(key, cap = 5) {
  let h = 0;
  for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) % cap;
  return h;
}

function bloomBits(words) {
  const bits = Array(8).fill(0);
  for (const w of words) {
    let h1 = 0; let h2 = 7;
    for (const ch of w) {
      h1 = (h1 * 31 + ch.charCodeAt(0)) % 8;
      h2 = (h2 * 17 + ch.charCodeAt(0) * 3) % 8;
    }
    bits[h1] = 1; bits[h2] = 1;
  }
  return bits;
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
      const l = 2 * i + 1; const r = 2 * i + 2;
      let sm = i;
      if (l < next.length && next[l] < next[sm]) sm = l;
      if (r < next.length && next[r] < next[sm]) sm = r;
      if (sm === i) break;
      [next[i], next[sm]] = [next[sm], next[i]];
      i = sm;
    }
  }
  return { min, next };
}

function buildBst(vals) {
  let root = null;
  for (const v of vals) {
    const node = { val: v, left: null, right: null };
    if (!root) { root = node; continue; }
    let cur = root;
    while (true) {
      if (v < cur.val) { if (!cur.left) { cur.left = node; break; } cur = cur.left; }
      else { if (!cur.right) { cur.right = node; break; } cur = cur.right; }
    }
  }
  return root;
}

export function stepSandbox(state, op, rawVal = '') {
  const num = Number(rawVal);
  const val = Number.isFinite(num) && String(rawVal).trim() !== ''
    ? Math.max(1, Math.min(99, Math.round(num)))
    : Math.floor(10 + Math.random() * 85);

  if (op === 'switch') {
    state.kind = rawVal;
    state.highlight = null;
    state.log = `Switched interactive visualizer to ${rawVal.toUpperCase()}.`;
    return state;
  }
  if (op === 'reset') {
    const fresh = createSandboxState(state.kind);
    Object.assign(state, fresh);
    state.log = `Reset ${state.kind.toUpperCase()} to default values.`;
    return state;
  }

  if (state.kind === 'array') {
    if (op === 'push') {
      if (state.items.length >= 8) { state.log = 'Capacity full (8 slots) — dynamic arrays double to 16 and copy O(n) once.'; return state; }
      state.items.push(val);
      state.highlight = state.items.length - 1;
      state.log = `Appended ${val} at [${state.highlight}] in O(1) amortized time.`;
    } else if (op === 'pop') {
      if (!state.items.length) { state.log = 'Array is empty.'; return state; }
      const out = state.items.pop();
      state.highlight = null;
      state.log = `Popped tail value ${out} in O(1) with zero shifts.`;
    } else if (op === 'search') {
      const idx = state.items.indexOf(val);
      state.highlight = idx >= 0 ? idx : null;
      state.log = idx >= 0 ? `Found ${val} at [${idx}] after scanning ${idx + 1} cell(s) (O(n)).` : `${val} not found after scanning ${state.items.length} cells.`;
    }
  } else if (state.kind === 'linkedlist') {
    if (op === 'push') {
      if (state.listItems.length >= 5) { state.log = 'Displayed list capped at 5 nodes — delete head or reverse!'; return state; }
      state.listItems.unshift(val);
      state.highlight = 0;
      state.log = `Prepend(${val}): rewired HEAD pointer in O(1) with zero element shifting!`;
    } else if (op === 'pop') {
      if (!state.listItems.length) { state.log = 'Linked list is empty (HEAD -> NULL).'; return state; }
      const out = state.listItems.shift();
      state.highlight = 0;
      state.log = `DeleteHead() removed ${out} in O(1) by moving HEAD to HEAD.next.`;
    } else if (op === 'search') {
      state.listItems.reverse();
      state.highlight = 0;
      state.log = `Reversed all next pointers in-place in O(n) time and O(1) extra space!`;
    }
  } else if (state.kind === 'stack') {
    if (op === 'push') {
      if (state.items.length >= 6) { state.log = 'Stack full (6 frames). Pop from TOP first.'; return state; }
      state.items.push(val); state.highlight = state.items.length - 1;
      state.log = `PUSH(${val}) onto TOP in O(1) — LIFO means ${val} leaves first.`;
    } else if (op === 'pop') {
      if (!state.items.length) { state.log = 'Stack empty.'; return state; }
      const top = state.items.pop(); state.highlight = state.items.length - 1;
      state.log = `POP() returned ${top} from TOP in O(1).`;
    }
  } else if (state.kind === 'queue') {
    if (op === 'push') {
      if (state.items.length >= 7) { state.log = 'Queue buffer full (7 items). Dequeue from FRONT first.'; return state; }
      state.items.push(val); state.highlight = state.items.length - 1;
      state.log = `ENQUEUE(${val}) at REAR in O(1) (FIFO order).`;
    } else if (op === 'pop') {
      if (!state.items.length) { state.log = 'Queue empty.'; return state; }
      const front = state.items.shift(); state.highlight = 0;
      state.log = `DEQUEUE() served ${front} from FRONT in O(1).`;
    }
  } else if (state.kind === 'hashmap') {
    const key = String(rawVal || `k${val}`).trim().toLowerCase().slice(0, 8);
    const b = hashBucket(key, 5);
    if (op === 'push') {
      const ex = state.hashEntries.find(e => e.k === key);
      if (ex) ex.v = `v${val}`; else state.hashEntries.push({ k: key, v: `v${val}` });
      state.highlight = b;
      state.log = `PUT("${key}") -> hash % 5 = bucket [${b}] (O(1) avg).`;
    } else if (op === 'search') {
      const hit = state.hashEntries.find(e => e.k === key);
      state.highlight = b;
      state.log = hit ? `GET("${key}") -> bucket [${b}] -> "${hit.v}".` : `GET("${key}") -> bucket [${b}] -> Miss.`;
    } else if (op === 'pop') {
      state.hashEntries = state.hashEntries.filter(e => e.k !== key);
      state.highlight = b;
      state.log = `DELETE("${key}") at bucket [${b}].`;
    }
  } else if (state.kind === 'bst') {
    if (op === 'push') {
      if (state.bstValues.includes(val)) { state.highlight = val; state.log = `${val} is already in the BST.`; return state; }
      if (state.bstValues.length >= 11) { state.log = 'BST capped at 11 nodes for clarity — click Reset.'; return state; }
      state.bstValues.push(val); state.highlight = val;
      state.log = `Inserted ${val} using Left < Node < Right invariant in O(log n) avg.`;
    } else if (op === 'search') {
      const path = [];
      let cur = buildBst(state.bstValues); let found = false;
      while (cur) { path.push(cur.val); if (cur.val === val) { found = true; break; } cur = val < cur.val ? cur.left : cur.right; }
      state.highlight = found ? val : null;
      state.log = found ? `Found ${val} in ${path.length} step(s): ${path.join(' -> ')}` : `${val} not found. Path: ${path.join(' -> ')} -> NULL`;
    }
  } else if (state.kind === 'heap') {
    if (op === 'push') {
      if (state.heapValues.length >= 7) { state.log = 'Min-Heap capped at 7 nodes — click Extract Min!'; return state; }
      state.heapValues = heapPush(state.heapValues, val);
      state.highlight = state.heapValues.indexOf(val);
      state.log = `PUSH(${val}) + sift-up in O(log n). Minimum at root = ${state.heapValues[0]}.`;
    } else if (op === 'pop') {
      if (!state.heapValues.length) { state.log = 'Heap empty.'; return state; }
      const { min, next } = heapPop(state.heapValues);
      state.heapValues = next; state.highlight = 0;
      state.log = `EXTRACT-MIN() returned ${min} in O(log n). New root = ${next[0] ?? 'empty'}.`;
    }
  } else if (state.kind === 'graph') {
    if (op === 'push') {
      state.graphMode = 'dijkstra';
      state.graphPath = state.graphHeavy ? ['A', 'B', 'D', 'F'] : ['A', 'C', 'E', 'F'];
      const cost = state.graphHeavy ? 8 : 5;
      state.log = `Dijkstra(A -> F) found lowest-weight path ${state.graphPath.join(' -> ')} (cost = ${cost}) using a Min-Heap!`;
    } else if (op === 'pop') {
      state.graphMode = 'bfs';
      state.graphPath = ['A', 'B', 'D', 'F'];
      state.log = `BFS(A -> F) explored level-by-level (3 hops: A -> B -> D -> F), ignoring edge weights.`;
    } else if (op === 'search') {
      state.graphHeavy = !state.graphHeavy;
      state.graphPath = state.graphHeavy ? ['A', 'B', 'D', 'F'] : ['A', 'C', 'E', 'F'];
      state.log = state.graphHeavy
        ? 'Congested edge C->E raised to weight 12! Dijkstra rerouted via A -> B -> D -> F (cost 8).'
        : 'Cleared congestion on C->E (weight 2). Dijkstra returned to A -> C -> E -> F (cost 5).';
    }
  } else if (state.kind === 'trie') {
    const word = String(rawVal || 'app').trim().toLowerCase().replace(/[^a-z]/g, '').slice(0, 7) || 'app';
    if (op === 'push') {
      if (!state.trieWords.includes(word) && state.trieWords.length < 7) state.trieWords.push(word);
      state.trieQuery = word.slice(0, 2);
      state.log = `Inserted "${word}" in O(${word.length}) char hops + set 2 Bloom Filter bits.`;
    } else if (op === 'search') {
      state.trieQuery = word;
      const matches = state.trieWords.filter(w => w.startsWith(word));
      state.log = matches.length
        ? `Prefix "${word}*" matched ${matches.length} word(s) in O(${word.length}): ${matches.join(', ')}`
        : `Prefix "${word}*" has 0 matches — Bloom Filter / Trie short-circuits before disk I/O!`;
    } else if (op === 'pop') {
      if (state.trieWords.length > 1) {
        const rm = state.trieWords.pop();
        state.log = `Removed "${rm}" from Trie (note: standard Bloom Filters cannot delete without Counting Bloom).`;
      }
    }
  }
  return state;
}

const COLORS = ['#BBD8F2', '#BBE0C2', '#F9DF9B', '#D8CBF2', '#F6C3B8', '#B3E2E0'];

const wrap = (title, inner) => `<svg class="sandbox-svg" viewBox="0 0 600 215" role="img" aria-label="${esc(title)}">
  <rect x="0" y="0" width="600" height="215" rx="10" fill="#F4F1EA"/>
  ${inner}
</svg>`;

export function renderSandboxSvg(state) {
  if (state.kind === 'array') {
    const cells = Array.from({ length: 8 }, (_, i) => {
      const x = 32 + i * 68; const has = i < state.items.length; const hi = state.highlight === i;
      const fill = hi ? '#F2C45A' : has ? COLORS[i % COLORS.length] : '#FFFFFF';
      return `${has ? `<rect x="${x + 3}" y="69" width="60" height="54" rx="8" fill="#1A1A1A"/>` : ''}
        <rect x="${x}" y="66" width="60" height="54" rx="8" fill="${fill}" stroke="#1A1A1A" stroke-dasharray="${has ? '' : '4 3'}" stroke-width="${hi ? 2.8 : 2.2}"/>
        <text x="${x + 30}" y="99" text-anchor="middle" fill="${has ? '#141414' : '#8A9199'}" font-size="14.5" font-weight="800" font-family="Consolas,monospace">${has ? state.items[i] : '·'}</text>
        <text x="${x + 30}" y="140" text-anchor="middle" fill="#4E555D" font-size="10.5" font-weight="700" font-family="Consolas,monospace">[${i}]</text>`;
    }).join('');
    return wrap('Dynamic Array Sandbox', `<rect x="28" y="12" width="350" height="22" rx="8" fill="#141414"/><text x="40" y="27" fill="#FFFFFF" font-size="10.5" font-weight="800" font-family="Consolas,monospace">DYNAMIC ARRAY · ${state.items.length}/8 SLOTS · O(1) INDEX</text>${cells}`);
  }
  if (state.kind === 'linkedlist') {
    const nodes = state.listItems.map((v, i) => {
      const x = 32 + i * 106; const hi = state.highlight === i;
      return `<rect x="${x + 3}" y="81" width="76" height="46" rx="9" fill="#1A1A1A"/>
        <rect x="${x}" y="78" width="52" height="46" rx="9" fill="${hi ? '#F2C45A' : COLORS[i % COLORS.length]}" stroke="#1A1A1A" stroke-width="2.2"/>
        <rect x="${x + 52}" y="78" width="24" height="46" rx="6" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="2.2"/>
        <text x="${x + 26}" y="106" text-anchor="middle" fill="#141414" font-size="14" font-weight="800" font-family="Consolas,monospace">${v}</text>
        <circle cx="${x + 64}" cy="101" r="4" fill="#1A1A1A"/>
        ${i === 0 ? `<text x="${x + 38}" y="66" text-anchor="middle" fill="#141414" font-size="10" font-weight="800" font-family="Consolas,monospace">HEAD</text>` : ''}
        <line x1="${x + 76}" y1="101" x2="${x + 104}" y2="101" stroke="#1A1A1A" stroke-width="2.4"/>
        <polygon points="${x + 104},101 ${x + 96},96 ${x + 96},106" fill="#1A1A1A"/>`;
    }).join('');
    const nullX = 36 + state.listItems.length * 106;
    return wrap('Linked List Sandbox', `<rect x="24" y="10" width="330" height="22" rx="8" fill="#141414"/><text x="36" y="25" fill="#FFFFFF" font-size="10.5" font-weight="800" font-family="Consolas,monospace">SINGLY LINKED LIST · O(1) HEAD SPLICE</text>${nodes}<rect x="${Math.min(nullX, 536)}" y="88" width="46" height="26" rx="6" fill="#141414"/><text x="${Math.min(nullX, 536) + 23}" y="105" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="800" font-family="Consolas,monospace">NULL</text>`);
  }
  if (state.kind === 'stack') {
    const shown = [...state.items].reverse();
    const bars = shown.map((v, idx) => {
      const y = 44 + idx * 24; const top = idx === 0;
      return `<rect x="220" y="${y}" width="160" height="20" rx="6" fill="${top ? '#F2C45A' : COLORS[idx % COLORS.length]}" stroke="#1A1A1A" stroke-width="2"/>
        <text x="300" y="${y + 14}" text-anchor="middle" fill="#141414" font-size="11.5" font-weight="800" font-family="Consolas,monospace">${v}${top ? '  ← TOP' : ''}</text>`;
    }).join('') || '<text x="300" y="116" text-anchor="middle" fill="#5A626A" font-size="12" font-weight="700">(empty stack)</text>';
    return wrap('Stack LIFO Sandbox', `<rect x="20" y="10" width="210" height="22" rx="8" fill="#141414"/><text x="32" y="25" fill="#FFFFFF" font-size="10.5" font-weight="800" font-family="Consolas,monospace">STACK (LIFO) · SIZE ${state.items.length}</text><rect x="208" y="38" width="188" height="162" rx="12" fill="#1A1A1A"/><rect x="204" y="34" width="188" height="162" rx="12" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="2.4"/>${bars}`);
  }
  if (state.kind === 'queue') {
    const boxes = state.items.map((v, i) => {
      const x = 36 + i * 76; const fr = i === 0; const rr = i === state.items.length - 1;
      return `<rect x="${x + 3}" y="85" width="64" height="48" rx="8" fill="#1A1A1A"/>
        <rect x="${x}" y="82" width="64" height="48" rx="8" fill="${fr ? '#F2C45A' : COLORS[i % COLORS.length]}" stroke="#1A1A1A" stroke-width="2.2"/>
        <text x="${x + 32}" y="111" text-anchor="middle" fill="#141414" font-size="14.5" font-weight="800" font-family="Consolas,monospace">${v}</text>
        ${fr ? `<text x="${x + 32}" y="68" text-anchor="middle" fill="#141414" font-size="10.5" font-weight="800" font-family="Consolas,monospace">FRONT</text>` : ''}
        ${rr ? `<text x="${x + 32}" y="150" text-anchor="middle" fill="#2D7A4E" font-size="10.5" font-weight="800" font-family="Consolas,monospace">REAR</text>` : ''}`;
    }).join('') || '<text x="300" y="110" text-anchor="middle" fill="#5A626A" font-size="12" font-weight="700">(empty queue)</text>';
    return wrap('Queue FIFO Sandbox', `<rect x="20" y="10" width="210" height="22" rx="8" fill="#141414"/><text x="32" y="25" fill="#FFFFFF" font-size="10.5" font-weight="800" font-family="Consolas,monospace">QUEUE (FIFO) · SIZE ${state.items.length}</text>${boxes}`);
  }
  if (state.kind === 'hashmap') {
    const rows = [0, 1, 2, 3, 4].map(b => {
      const y = 39 + b * 33; const hi = state.highlight === b;
      const entries = state.hashEntries.filter(e => hashBucket(e.k, 5) === b);
      return `<rect x="28" y="${y}" width="52" height="25" rx="6" fill="${hi ? '#F2C45A' : '#BBD8F2'}" stroke="#1A1A1A" stroke-width="2"/>
        <text x="54" y="${y + 16.5}" text-anchor="middle" fill="#141414" font-size="11" font-weight="800" font-family="Consolas,monospace">[${b}]</text>
        ${entries.map((e, idx) => `<line x1="${80 + idx * 124}" y1="${y + 12.5}" x2="${102 + idx * 124}" y2="${y + 12.5}" stroke="#1A1A1A" stroke-width="2"/>
          <rect x="${104 + idx * 124}" y="${y}" width="104" height="25" rx="6" fill="${COLORS[(b + idx + 1) % COLORS.length]}" stroke="#1A1A1A" stroke-width="2"/>
          <text x="${156 + idx * 124}" y="${y + 16.5}" text-anchor="middle" fill="#141414" font-size="10.5" font-weight="700" font-family="Consolas,monospace">${esc(e.k)}:${esc(e.v)}</text>`).join('')}`;
    }).join('');
    return wrap('Hash Map Sandbox', `<rect x="24" y="8" width="290" height="22" rx="8" fill="#141414"/><text x="36" y="23" fill="#FFFFFF" font-size="10.5" font-weight="800" font-family="Consolas,monospace">HASH MAP · 5 BUCKETS · CHAINING</text>${rows}`);
  }
  if (state.kind === 'bst') {
    const root = buildBst(state.bstValues);
    const edges = []; const nodes = [];
    const walk = (nd, x, y, dx, d) => {
      if (!nd || d > 3) return;
      if (nd.left && d < 3) { edges.push(`<line x1="${x}" y1="${y}" x2="${x - dx}" y2="${y + 46}" stroke="#1A1A1A" stroke-width="2.2"/>`); walk(nd.left, x - dx, y + 46, dx * 0.52, d + 1); }
      if (nd.right && d < 3) { edges.push(`<line x1="${x}" y1="${y}" x2="${x + dx}" y2="${y + 46}" stroke="#1A1A1A" stroke-width="2.2"/>`); walk(nd.right, x + dx, y + 46, dx * 0.52, d + 1); }
      const hi = state.highlight === nd.val;
      nodes.push(`<circle cx="${x + 2.5}" cy="${y + 2.5}" r="17" fill="#1A1A1A"/>
        <circle cx="${x}" cy="${y}" r="17" fill="${hi ? '#F2C45A' : COLORS[d % COLORS.length]}" stroke="#1A1A1A" stroke-width="2.2"/>
        <text x="${x}" y="${y + 4.5}" text-anchor="middle" fill="#141414" font-size="11.5" font-weight="800" font-family="Consolas,monospace">${nd.val}</text>`);
    };
    walk(root, 300, 52, 128, 0);
    return wrap('Binary Search Tree Sandbox', `<rect x="20" y="8" width="295" height="22" rx="8" fill="#141414"/><text x="32" y="23" fill="#FFFFFF" font-size="10.5" font-weight="800" font-family="Consolas,monospace">BINARY SEARCH TREE · LEFT &lt; NODE &lt; RIGHT</text>${edges.join('')}${nodes.join('')}`);
  }
  if (state.kind === 'graph') {
    const pts = { A: [80, 118], B: [215, 62], C: [215, 170], D: [380, 62], E: [380, 170], F: [515, 118] };
    const edgeList = [
      ['A', 'B', 3], ['A', 'C', 1], ['B', 'D', 3], ['C', 'E', state.graphHeavy ? 12 : 2],
      ['B', 'E', 5], ['D', 'F', 2], ['E', 'F', 2],
    ];
    const inPath = (u, v) => {
      const p = state.graphPath;
      for (let i = 0; i < p.length - 1; i++) if (p[i] === u && p[i + 1] === v) return true;
      return false;
    };
    const eSvg = edgeList.map(([u, v, w]) => {
      const [x1, y1] = pts[u]; const [x2, y2] = pts[v];
      const on = inPath(u, v);
      const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2 - 8;
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${on ? '#D96B27' : '#5A626A'}" stroke-width="${on ? 4 : 2.2}"/>
        <rect x="${mx - 12}" y="${my - 10}" width="24" height="17" rx="6" fill="${on ? '#F9DF9B' : '#FFFFFF'}" stroke="#1A1A1A" stroke-width="1.5"/>
        <text x="${mx}" y="${my + 2}" text-anchor="middle" fill="#141414" font-size="10" font-weight="800" font-family="Consolas,monospace">${w}</text>`;
    }).join('');
    const nSvg = Object.entries(pts).map(([k, [x, y]], i) => {
      const on = state.graphPath.includes(k);
      return `<circle cx="${x + 2.5}" cy="${y + 2.5}" r="20" fill="#1A1A1A"/>
        <circle cx="${x}" cy="${y}" r="20" fill="${on ? '#F2C45A' : COLORS[i % COLORS.length]}" stroke="#1A1A1A" stroke-width="2.4"/>
        <text x="${x}" y="${y + 5}" text-anchor="middle" fill="#141414" font-size="13.5" font-weight="800" font-family="Consolas,monospace">${k}</text>`;
    }).join('');
    return wrap('Weighted Graph Sandbox', `<rect x="20" y="8" width="370" height="22" rx="8" fill="#141414"/><text x="32" y="23" fill="#FFFFFF" font-size="10.5" font-weight="800" font-family="Consolas,monospace">GRAPH (${state.graphMode.toUpperCase()}) · PATH: ${state.graphPath.join(' -> ')}</text>${eSvg}${nSvg}`);
  }
  if (state.kind === 'trie') {
    const bits = bloomBits(state.trieWords);
    const matches = state.trieWords.filter(w => w.startsWith(state.trieQuery));
    const chips = state.trieWords.map((w, i) => {
      const hit = matches.includes(w);
      const x = 28 + (i % 4) * 136; const y = 46 + Math.floor(i / 4) * 44;
      return `<rect x="${x + 2.5}" y="${y + 2.5}" width="122" height="32" rx="8" fill="#1A1A1A"/>
        <rect x="${x}" y="${y}" width="122" height="32" rx="8" fill="${hit ? '#F2C45A' : COLORS[i % COLORS.length]}" stroke="#1A1A1A" stroke-width="2"/>
        <text x="${x + 61}" y="${y + 20}" text-anchor="middle" fill="#141414" font-size="12" font-weight="800" font-family="Consolas,monospace">"${esc(w)}"</text>`;
    }).join('');
    const bitRow = bits.map((b, i) => `<rect x="${28 + i * 68}" y="152" width="56" height="34" rx="7" fill="${b ? '#BBE0C2' : '#FFFFFF'}" stroke="#1A1A1A" stroke-width="2"/>
      <text x="${56 + i * 68}" y="174" text-anchor="middle" fill="#141414" font-size="13" font-weight="800" font-family="Consolas,monospace">${b}</text>`).join('');
    return wrap('Prefix Trie & Bloom Filter Sandbox', `<rect x="20" y="8" width="390" height="22" rx="8" fill="#141414"/><text x="32" y="23" fill="#FFFFFF" font-size="10.5" font-weight="800" font-family="Consolas,monospace">TRIE PREFIX "${esc(state.trieQuery)}*" (${matches.length} hits) + 8-BIT BLOOM FILTER</text>${chips}<text x="28" y="144" fill="#141414" font-size="10.5" font-weight="800" font-family="Consolas,monospace">BLOOM FILTER BITSET (0 = DEFINITELY ABSENT, 1 = MAYBE PRESENT)</text>${bitRow}`);
  }
  // Min-Heap
  const coords = [[175, 54], [105, 110], [245, 110], [66, 166], [144, 166], [206, 166], [284, 166]];
  const edges = [];
  for (let i = 1; i < Math.min(state.heapValues.length, 7); i++) {
    const p = Math.floor((i - 1) / 2);
    edges.push(`<line x1="${coords[p][0]}" y1="${coords[p][1]}" x2="${coords[i][0]}" y2="${coords[i][1]}" stroke="#1A1A1A" stroke-width="2.2"/>`);
  }
  const nodes = state.heapValues.slice(0, 7).map((v, i) => {
    const [cx, cy] = coords[i]; const hi = state.highlight === i || i === 0;
    return `<circle cx="${cx + 2.5}" cy="${cy + 2.5}" r="17" fill="#1A1A1A"/>
      <circle cx="${cx}" cy="${cy}" r="17" fill="${hi ? '#F2C45A' : COLORS[i % COLORS.length]}" stroke="#1A1A1A" stroke-width="2.2"/>
      <text x="${cx}" y="${cy + 4.5}" text-anchor="middle" fill="#141414" font-size="12" font-weight="800" font-family="Consolas,monospace">${v}</text>`;
  }).join('');
  const arrBoxes = state.heapValues.slice(0, 7).map((v, i) => `<rect x="${340 + (i % 4) * 58}" y="${81 + Math.floor(i / 4) * 56}" width="50" height="36" rx="7" fill="#1A1A1A"/>
    <rect x="${337 + (i % 4) * 58}" y="${78 + Math.floor(i / 4) * 56}" width="50" height="36" rx="7" fill="${i === 0 ? '#F2C45A' : COLORS[i % COLORS.length]}" stroke="#1A1A1A" stroke-width="2"/>
    <text x="${362 + (i % 4) * 58}" y="${101 + Math.floor(i / 4) * 56}" text-anchor="middle" fill="#141414" font-size="12.5" font-weight="800" font-family="Consolas,monospace">${v}</text>
    <text x="${362 + (i % 4) * 58}" y="${129 + Math.floor(i / 4) * 56}" text-anchor="middle" fill="#4E555D" font-size="9.5" font-weight="700" font-family="Consolas,monospace">[${i}]</text>`).join('');
  return wrap('Min-Heap Sandbox', `<rect x="20" y="8" width="320" height="22" rx="8" fill="#141414"/><text x="32" y="23" fill="#FFFFFF" font-size="10.5" font-weight="800" font-family="Consolas,monospace">MIN-HEAP · ROOT MIN = ${state.heapValues[0] ?? 'EMPTY'} · TREE + ARRAY</text>${edges.join('')}${nodes}<text x="338" y="66" fill="#141414" font-size="10.5" font-weight="800" font-family="Consolas,monospace">BACKING ARRAY</text>${arrBoxes}`);
}
