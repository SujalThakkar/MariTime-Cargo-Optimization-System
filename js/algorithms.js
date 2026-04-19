/* ============================================================
   MARITIME CARGO OPTIMIZATION — ALGORITHM IMPLEMENTATIONS
   All algorithms mirror the C logic described in the project spec.
   ============================================================ */

// ==================== SAMPLE DATA ====================
const CARGO_ITEMS = [
  { id: 1, name: 'Electronics',       weight: 120, profit: 800,  priority: 'High',   port: 'Singapore' },
  { id: 2, name: 'Textiles',          weight: 200, profit: 400,  priority: 'Medium', port: 'Dubai'     },
  { id: 3, name: 'Machinery',         weight: 350, profit: 1200, priority: 'High',   port: 'Rotterdam' },
  { id: 4, name: 'Pharmaceuticals',   weight: 80,  profit: 950,  priority: 'High',   port: 'Mumbai'    },
  { id: 5, name: 'Furniture',         weight: 300, profit: 500,  priority: 'Low',    port: 'New York'  },
  { id: 6, name: 'Auto Parts',        weight: 180, profit: 700,  priority: 'Medium', port: 'Shanghai'  },
  { id: 7, name: 'Chemical Supplies', weight: 150, profit: 600,  priority: 'Medium', port: 'Singapore' },
  { id: 8, name: 'Food Cargo',        weight: 100, profit: 300,  priority: 'Low',    port: 'Dubai'     }
];

// ==================== PORT GRAPH ====================
const PORT_GRAPH = {
  'Mumbai':    [{ to:'Dubai', distance:1200, cost:800 }, { to:'Singapore', distance:3900, cost:2000 }],
  'Dubai':     [{ to:'Mumbai', distance:1200, cost:800 }, { to:'Singapore', distance:3500, cost:1800 }, { to:'Rotterdam', distance:6200, cost:3100 }],
  'Singapore': [{ to:'Mumbai', distance:3900, cost:2000 }, { to:'Dubai', distance:3500, cost:1800 }, { to:'Shanghai', distance:2600, cost:1200 }, { to:'Rotterdam', distance:8400, cost:4200 }],
  'Rotterdam': [{ to:'Dubai', distance:6200, cost:3100 }, { to:'Singapore', distance:8400, cost:4200 }, { to:'New York', distance:5700, cost:2900 }],
  'New York':  [{ to:'Rotterdam', distance:5700, cost:2900 }, { to:'Shanghai', distance:10200, cost:5100 }],
  'Shanghai':  [{ to:'Singapore', distance:2600, cost:1200 }, { to:'New York', distance:10200, cost:5100 }]
};

const PORTS = Object.keys(PORT_GRAPH);
const SHIP_SPEED_KMH = 55.56; // ~30 knots

// ==================== 0/1 KNAPSACK (DP) ====================
/**
 * 0/1 Knapsack using bottom-up dynamic programming.
 * dp[i][w] = max profit using first i items with weight limit w.
 * Time: O(n*W), Space: O(n*W)
 */
function knapsack(items, capacity) {
  const n = items.length;
  // Build DP table
  const dp = [];
  for (let i = 0; i <= n; i++) {
    dp.push(new Int32Array(capacity + 1));
  }

  for (let i = 1; i <= n; i++) {
    const item = items[i - 1];
    for (let w = 0; w <= capacity; w++) {
      dp[i][w] = dp[i - 1][w]; // exclude item
      if (item.weight <= w) {
        const include = dp[i - 1][w - item.weight] + item.profit;
        if (include > dp[i][w]) dp[i][w] = include;
      }
    }
  }

  // Backtrack to find selected items
  const selected = [];
  let w = capacity;
  for (let i = n; i >= 1; i--) {
    if (dp[i][w] !== dp[i - 1][w]) {
      selected.push({ ...items[i - 1] });
      w -= items[i - 1].weight;
    }
  }
  selected.reverse();

  const totalWeight = selected.reduce((s, x) => s + x.weight, 0);
  const maxProfit = dp[n][capacity];
  const efficiency = capacity > 0 ? Math.round((totalWeight / capacity) * 100) : 0;

  return { selected, maxProfit, totalWeight, efficiency, dpTable: dp };
}

// ==================== GREEDY ALGORITHM ====================
/**
 * Greedy cargo selection by profit-to-weight ratio.
 * Sort items by ratio desc, greedily pick until capacity full.
 * Time: O(n log n), Space: O(n)
 */
function greedy(items, capacity) {
  const sorted = [...items]
    .map(item => ({ ...item, ratio: +(item.profit / item.weight).toFixed(3) }))
    .sort((a, b) => b.ratio - a.ratio);

  const selected = [];
  let totalWeight = 0;
  let totalProfit = 0;
  const steps = [];

  for (const item of sorted) {
    const fits = totalWeight + item.weight <= capacity;
    if (fits) {
      selected.push({ ...item });
      totalWeight += item.weight;
      totalProfit += item.profit;
      steps.push({ item, action: 'selected', totalWeight, totalProfit });
    } else {
      steps.push({ item, action: 'skipped', totalWeight, totalProfit });
    }
  }

  const efficiency = capacity > 0 ? Math.round((totalWeight / capacity) * 100) : 0;
  return { selected, totalProfit, totalWeight, efficiency, steps, sorted };
}

// ==================== DIJKSTRA'S ALGORITHM ====================
/**
 * Dijkstra's shortest path on the port graph.
 * Uses a min-priority queue (simulated with sorted array).
 * Optimizes by distance; also tracks parallel cost.
 * Time: O((V + E) log V), Space: O(V)
 */
function dijkstra(source, destination) {
  const dist = {}, cost = {}, prev = {}, visited = new Set();

  PORTS.forEach(p => { dist[p] = Infinity; cost[p] = Infinity; prev[p] = null; });
  dist[source] = 0; cost[source] = 0;

  const queue = [{ node: source, d: 0 }];
  const steps = []; // step-by-step for visualization

  while (queue.length > 0) {
    queue.sort((a, b) => a.d - b.d);
    const { node } = queue.shift();
    if (visited.has(node)) continue;
    visited.add(node);

    steps.push({
      visiting: node,
      distances: PORTS.reduce((o, p) => { o[p] = dist[p]; return o; }, {}),
      visited: [...visited]
    });

    if (node === destination) break;

    for (const edge of (PORT_GRAPH[node] || [])) {
      if (visited.has(edge.to)) continue;
      const nd = dist[node] + edge.distance;
      const nc = cost[node] + edge.cost;
      if (nd < dist[edge.to]) {
        dist[edge.to] = nd;
        cost[edge.to] = nc;
        prev[edge.to] = node;
        queue.push({ node: edge.to, d: nd });
      }
    }
  }

  // Build path
  const path = [];
  let cur = destination;
  while (cur !== null) { path.unshift(cur); cur = prev[cur]; }

  const valid = path[0] === source && dist[destination] !== Infinity;
  const totalDist = valid ? dist[destination] : Infinity;
  const totalCost = valid ? cost[destination] : Infinity;
  const estimatedDays = valid ? +(totalDist / SHIP_SPEED_KMH / 24).toFixed(1) : null;

  return { path: valid ? path : [], distance: totalDist, cost: totalCost, time: estimatedDays, steps, valid };
}

// ==================== ALTERNATIVE ROUTES ====================
/**
 * Find 2 alternative routes via intermediate ports.
 */
function findAlternatives(source, destination) {
  const main = dijkstra(source, destination);
  const mainKey = main.path.join('→');
  const alts = [];

  PORTS.forEach(mid => {
    if (mid === source || mid === destination) return;
    const r1 = dijkstra(source, mid);
    const r2 = dijkstra(mid, destination);
    if (!r1.valid || !r2.valid) return;

    const path = [...r1.path, ...r2.path.slice(1)];
    const distance = r1.distance + r2.distance;
    const cost = r1.cost + r2.cost;
    const time = +(distance / SHIP_SPEED_KMH / 24).toFixed(1);
    const pathKey = path.join('→');

    if (pathKey !== mainKey && !alts.some(a => a.path.join('→') === pathKey)) {
      alts.push({ path, distance, cost, time, via: mid });
    }
  });

  alts.sort((a, b) => a.distance - b.distance);
  return alts.slice(0, 3);
}

// ==================== SORTING ====================
/**
 * Sort cargo by various criteria.
 * criteria: 'profit' | 'weight' | 'ratio' | 'priority'
 */
function sortCargo(items, criteria) {
  const priorityVal = { High: 3, Medium: 2, Low: 1 };
  return [...items]
    .map(item => ({ ...item, ratio: +(item.profit / item.weight).toFixed(2) }))
    .sort((a, b) => {
      switch (criteria) {
        case 'profit':   return b.profit - a.profit;
        case 'weight':   return a.weight - b.weight;
        case 'ratio':    return b.ratio - a.ratio;
        case 'priority': return priorityVal[b.priority] - priorityVal[a.priority];
        default:         return 0;
      }
    });
}

// ==================== UTILITIES ====================
function fmt$(n)   { return n === Infinity ? '∞' : '$' + Number(n).toLocaleString(); }
function fmtKm(n)  { return n === Infinity ? '∞' : Number(n).toLocaleString() + ' km'; }
function fmtDays(n){ return n === null ? '—' : n + ' days'; }

function priorityBadge(p) {
  const cls = { High: 'priority-high', Medium: 'priority-medium', Low: 'priority-low' };
  return `<span class="badge ${cls[p] || ''}"><span>${p === 'High' ? '🔴' : p === 'Medium' ? '🟡' : '🟢'}</span>${p}</span>`;
}

// Build HTML rows for a cargo list in a given table body
function buildCargoRows(items, tbodyId, { showAction, actionLabel, onAction, showSelected, selectedIds } = {}) {
  const tbody = document.getElementById(tbodyId);
  if (!tbody) return;
  if (!items || items.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:32px">No items added yet</td></tr>`;
    return;
  }
  tbody.innerHTML = items.map((item, i) => {
    const isSelected = selectedIds ? selectedIds.has(item.id || item.name) : false;
    const ratio = (item.profit / item.weight).toFixed(2);
    const actionBtn = showAction ? `<td><button class="btn btn-sm btn-danger" onclick="${onAction}(${i})" style="padding:5px 10px">🗑 ${actionLabel || 'Remove'}</button></td>` : '';
    return `
      <tr class="${isSelected ? 'selected-row' : ''}">
        <td style="font-weight:600;color:var(--text-primary)">${item.name}</td>
        <td>${item.weight} kg</td>
        <td style="color:var(--green);font-weight:600">${fmt$(item.profit)}</td>
        <td><span style="font-weight:600;color:var(--ocean)">${ratio}</span></td>
        ${priorityBadge(item.priority) ? `<td>${priorityBadge(item.priority)}</td>` : ''}
        <td><span class="port-tag">${item.port || '—'}</span></td>
        ${actionBtn}
      </tr>`;
  }).join('');
}

// CSV Export
function exportCSV(headers, rows, filename = 'maritime_export') {
  const csvContent = [headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `${filename}_${Date.now()}.csv`;
  a.click(); URL.revokeObjectURL(url);
}

// PDF-like print export
function exportPDF() {
  window.print();
}
