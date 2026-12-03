# Other Uninformed Search Methods; IDDFS and UCS

> **Sources for this session:** Source 1 (Russell & Norvig, 2016), Source 11 (instructor's material)

---

## Session Objectives
By the end of this session the student will be able to:
1. Name the limitations of BFS and DFS and explain why other methods are needed.
2. Describe the idea of Iterative Deepening, execute it **step by step** on a graph, and analyze the cost of repeatedly expanding nodes.
3. Execute the UCS (uniform-cost search) algorithm by hand on a weighted graph **with a priority-queue table** and report the final path cost.
4. Compare the four uninformed search methods (BFS, DFS, IDDFS, UCS) in terms of completeness, optimality, time, and memory, and choose the appropriate method for a given problem.

---

## 🗺️ Session Roadmap

```mermaid
flowchart LR
    BFS["BFS<br/>✅ Fewest-edge path<br/>❌ Exponential memory"]
    DFS["DFS<br/>✅ Low memory<br/>❌ Not optimal, may get stuck"]
    IDDFS["IDDFS<br/>Linear memory + fewest-edge path"]
    UCS["UCS<br/>Lowest cumulative cost"]
    BFS -->|"Problem: memory"| IDDFS
    DFS -->|"Problem: not optimal and cycles"| IDDFS
    BFS -.->|"Problem: weights are ignored"| UCS
    DFS -.->|"Problem: weights are ignored"| UCS
    IDDFS -.->|"Still: weights are ignored"| UCS
    style IDDFS fill:#d3f9d8,stroke:#2f9e44
    style UCS fill:#d0ebff,stroke:#1c7ed6
```

This session brings two remedies:
- **BFS's memory is large and DFS is not optimal** ← IDDFS
- **None of BFS, DFS, and IDDFS sees edge weights** ← UCS

---

## 1. A Brief Review and Why Two New Methods

In session 5, on the hospital graph, we saw: BFS gave a path with cost 11 and DFS (accidentally) gave a path with cost 7. Each method has its own fundamental weakness:

| Method | Strength | Main weakness |
|---|---|---|
| BFS | Complete and (with equal-cost edges) optimal | Memory $O(b^d)$ — blows up quickly |
| DFS | Low memory $O(bm)$ | Does not give the optimal path and depends on the order of neighbors |
| **Both** | — | They see only "the existence of an edge" and **ignore edge weights** |

In this session we look at two corrections to this same family: **IDDFS** solves both the memory problem of BFS and the weaknesses of DFS (not being optimal, getting stuck in a deep branch); but it still pays no attention to weights. **UCS** solves the problem of ignoring weights and guarantees the lowest cost.

The symbols $b$, $d$, $m$ and the concepts of frontier and expanding are the same as in session 5. Three new symbols: $g(n)$ the cumulative cost from the start to node $n$, $C^*$ the cost of the optimal path, and $\epsilon$ the smallest edge cost.

### 1-1. Why is memory a problem? A back-of-the-envelope calculation

Suppose $b=10$ and $d=10$ and each node takes about 100 bytes:
<div dir="ltr">

| Method | Number of nodes retained | Approximate memory |
|---|:--|---|
| BFS | about $10^{10}$ | about **1 terabyte** |
| IDDFS | about $b \cdot d = 100$ | about **10 kilobytes** |
</div>

At a rate of one million nodes per second, examining $10^{10}$ nodes takes about three hours; that is, **the time is tolerable but the memory is not**.

### 1-2. What does "uninformed" mean?

Uninformed search means that, apart from the structure of the graph (nodes and costs), the algorithm knows nothing about the "**distance to the goal**"; it is like searching blindfolded.

> [!NOTE]
> UCS sees edge weights, but it is still uninformed; because $g(n)$ measures only "the cost of the path traveled so far" and has no guess about "the remaining cost to the goal". Guessing the distance to the goal is the job of **informed** methods (such as A*).

---

## 2. Example Graph (the same graph as session 5)

The same patient transfer network (undirected; goal `ER → WARD_B`). For an exact step-by-step execution, we make two conventions:
1. The order of neighbors during expansion is according to the table below.
2. In UCS, if two nodes have equal cumulative cost, English alphabetical order decides.
<div dir="ltr">

| Node | Neighbors (in order) and edge cost |
|---|---|
| ER | RAD(4), LAB(2), PHARM(1) |
| RAD | ER(4), ICU(5), LAB(3) |
| LAB | ER(2), RAD(3), OR(2) |
| PHARM | ER(1) |
| OR | LAB(2), ICU(1) |
| ICU | RAD(5), OR(1), WARD_B(2) |
| WARD_B | ICU(2) |
</div>

`PHARM` is a dead end, so we have only four simple paths (without repeating a node) from ER to WARD_B:

<div dir="ltr">

| Path | Number of edges | Cost (minutes) |
|---|---|---|
| ER → RAD → ICU → WARD_B | **3 (fewest)** | 4+5+2 = **11** |
| ER → LAB → OR → ICU → WARD_B | 4 | 2+2+1+2 = **7 (cheapest)** |
| ER → LAB → RAD → ICU → WARD_B | 4 | 2+3+5+2 = 12 |
| ER → RAD → LAB → OR → ICU → WARD_B | 5 | 4+3+2+1+2 = 12 |
</div>

The **green** path belongs only to UCS, the **orange** path only to BFS and IDDFS, and the **purple** edge (ICU–WARD_B) is shared by both:

```mermaid
flowchart LR
    ER(["ER - start"]) ---|4| RAD["RAD"]
    ER ---|2| LAB["LAB"]
    ER ---|1| PHARM["PHARM"]
    RAD ---|5| ICU["ICU"]
    RAD ---|3| LAB
    LAB ---|2| OR["OR"]
    OR ---|1| ICU
    ICU ---|2| WB(["WARD_B - goal"])
    linkStyle 1,5,6 stroke:#2f9e44,stroke-width:4px
    linkStyle 0,3 stroke:#e8590c,stroke-width:4px
    linkStyle 7 stroke:#6741d9,stroke-width:4px
```

> [!IMPORTANT]
> **The path with the fewest steps is not the same as the cheapest path.** This entire session revolves around this difference.

---

## 3. Iterative Deepening

### 3-1. First: Depth-Limited Search (DLS)

**Depth-Limited Search** means ordinary DFS that has a "ruler": if the depth of a node reaches the limit $L$, it does not go any deeper (we call that a **cutoff**).

The problem with DLS is choosing $L$:
- $L$ very small ← we do not reach the goal.
- $L$ very large ← wasted time and work (and the risk of getting stuck in deep branches).

### 3-2. The IDDFS idea: search for $L$ itself!

Run **depth-first search with a depth limit** several times: the first time with limit 0, the second time with limit 1, and so on until the goal is reached. Each time we start over from the root and the nodes of the upper levels are expanded again.

> **Analogy:** You are looking for a lost key. First you search everything around yourself (radius 1 meter) completely; if it is not there, radius 2 meters; if not, radius 3 meters... The first time the key is found, you know it must have been at the nearest possible place, because you had already searched the smaller circles completely.

This same argument proves that **the first successful $L$ = the depth of the shallowest goal ($d$)**; hence IDDFS, like BFS, finds the path with the fewest edges.

The search frontier in every IDDFS iteration is the same **LIFO stack** as in DFS (in code, the stack of recursive calls). So at any moment only the current path and the not-yet-seen neighbors of the nodes on it are in memory, and this is the reason for the $O(bd)$ memory.

```text
function IDDFS(start, goal):
    for limit = 0, 1, 2, 3, ...:
        result ← DLS(start, goal, limit)
        if result ≠ cutoff:         # یا هدف پیدا شد، یا کل درخت گشته شد و هدفی نیست
            return result

function DLS(node, goal, limit):
    if node == goal:  return path
    if limit == 0:    return cutoff           # خط‌کش تمام شد
    cutoff_occurred ← false
    for each neighbor m of node:
        result ← DLS(m, goal, limit - 1)
        if result == cutoff:        cutoff_occurred ← true
        else if result ≠ failure:   return result      # مسیر پیدا شد
    return cutoff if cutoff_occurred else failure
```

### 3-3. Step-by-step execution on the example graph (goal `WARD_B` from `ER`)

**Counting rules (the same rules as the lesson code):**

1. Neighbors are seen in the order of the table in section 2.
2. We do not go back to a node that is currently on the current path (cycle prevention).
3. Every time a node is "seen" (one DLS call), one unit is added to the counter; even if it stops at the depth limit.
4. The symbol ⛔ means "reached the depth limit and was not expanded", the symbol 🎯 means the goal.

<div dir="ltr">

| Iteration (limit $L$) | Order in which nodes are seen (depth) | Result | Number of sightings |
|---|---|---|---|
| L=0 | ER(0)⛔ | Not the goal | 1 |
| L=1 | ER(0), RAD(1)⛔, LAB(1)⛔, PHARM(1)⛔ | Not the goal | 4 |
| L=2 | ER(0), RAD(1), ICU(2)⛔, LAB(2)⛔, LAB(1), RAD(2)⛔, OR(2)⛔, PHARM(1) | Not the goal | 8 |
| L=3 | ER(0), RAD(1), ICU(2), OR(3)⛔, WARD_B(3)🎯 | **Goal found** | 5 |
| **Total** | | | **18** |
</div>

**Explanation of each iteration:**
- **L=0:** We see only the root; ER is not the goal and we are not allowed to go deeper.
- **L=1:** The root and its three children (RAD, LAB, PHARM). None of them is the goal.
- **L=2:** From RAD we go to ICU and LAB; from LAB to RAD and OR; from PHARM we cannot go anywhere (ER is on the path). Again not the goal; because WARD_B is at depth 3.
- **L=3:** At ICU we have two allowed neighbors (RAD is on the path): first OR (depth 3, not the goal, ⛔) and then WARD_B (depth 3, **the goal!**). Path: `ER → RAD → ICU → WARD_B` with 3 steps and cost 11 minutes.

**The complete search tree up to depth 3 and what was seen in the last iteration:**

```mermaid
flowchart TD
    n0["ER (0)"] --> n1["RAD (1)"]
    n0 --> n2["LAB (1)"]
    n0 --> n3["PHARM (1)"]
    n1 --> n4["ICU (2)"]
    n1 --> n5["LAB (2)"]
    n2 --> n6["RAD (2)"]
    n2 --> n7["OR (2)"]
    n4 --> n8["OR (3)"]
    n4 --> n9["WARD_B (3) 🎯"]
    n5 --> n10["OR (3)"]
    n6 --> n11["ICU (3)"]
    n7 --> n12["ICU (3)"]
    classDef seen fill:#fff3bf,stroke:#f08c00,stroke-width:2px
    classDef goal fill:#d3f9d8,stroke:#2f9e44,stroke-width:3px
    classDef skipped fill:#f1f3f5,stroke:#adb5bd,color:#868e96,stroke-dasharray:4 3
    class n0,n1,n4,n8 seen
    class n9 goal
    class n2,n3,n5,n6,n7,n10,n11,n12 skipped
```

The yellow ones were seen in iteration L=3, the green one is the goal, and the gray ones were not seen at all (because the goal was found earlier). If the goal had not been found, iteration L=3 would see 13 nodes in total.

**How many times was each node seen over the whole run?**

| Node | ER | RAD | LAB | PHARM | ICU | OR | WARD_B | Total |
|---|---|---|---|---|---|---|---|---|
| Number of sightings | 4 | 4 | 3 | 2 | 2 | 2 | 1 | **18** |

Nodes close to the root have been repeated many times and deep nodes less. This is exactly the "repetition overhead".

### 3-4. Is this repetition not a waste of work?

It seems so, but the overhead is small. The reason: **the number of nodes at each level grows by a factor of $b$, so most nodes are at the last level** and the repeated nodes of the upper levels are a small share of the whole. Level $k$ of the tree is generated $(d-k+1)$ times:

<div dir="ltr" align="center">
$N_{\text{IDDFS}} = (d+1) + b \cdot d + b^2 (d-1) + \dots + b^d$
</div>

**Numerical example** ($10=b$ and $5=d$):

| Level | Number of nodes at the level | How many times it is generated | Share in IDDFS |
|---|---|---|---|
| 0 | 1 | 6 | 6 |
| 1 | 10 | 5 | 50 |
| 2 | 100 | 4 | 400 |
| 3 | 1,000 | 3 | 3,000 |
| 4 | 10,000 | 2 | 20,000 |
| 5 | 100,000 | 1 | 100,000 |
| **Total** | | | **123,456** |

BFS would have generated the same tree with $1+10+100+1000+10000+100000 = 111{,}111$ nodes; that is, IDDFS has only **about 11% extra work**, yet instead of keeping 100 thousand nodes it keeps only one path.

> [!NOTE]
> The overhead grows as $b$ gets smaller: for $2=b$ and $5=d$ the value of N for IDDFS is 120 and for BFS it is 63 (roughly double). The bushier the tree, the cheaper IDDFS turns out to be.

As a result the time is still $O(b^d)$, but the memory is only $O(bd)$ (only the current path and its neighbors) — IDDFS's main win is exactly this linear memory.

### 3-5. IDDFS at a glance

| Feature | Status | Explanation |
|---|---|---|
| Completeness | ✅ Yes (finite branching factor) | Always finds the shallowest goal |
| Optimality | ✅ Only if edge costs are equal | Gives the path with the fewest edges, not the cheapest one |
| Time | $O(b^d)$ | |
| Memory | $O(bd)$ | Main advantage |

> [!WARNING]
> In our graph IDDFS gave the path with cost **11** although a path with cost **7** exists. IDDFS does not see weights at all. For a weighted problem one must turn to UCS.

> [!TIP]
> IDDFS is the combination of the best of both worlds: the completeness and (with equal cost) the optimality of BFS together with the memory of DFS. In large trees (such as games) this method is the standard.

---

## 4. Uniform-Cost Search (UCS)

### 4-1. The idea

Uniform-Cost Search, instead of minimizing the number of steps, minimizes **the cumulative cost from the start**. For each node, $g(n)$ is the sum of the edge costs from the start node to $n$ (along the best path known so far):

$$g(n) = \sum_{i} c(a_i)$$

> **Analogy:** Imagine an ink drop on paper that spreads at a uniform speed. Nodes that are "closer (cheaper)" get colored sooner, not necessarily those with fewer edges. UCS expands nodes in exactly this order (in increasing order of $g$). If you have seen Dijkstra's algorithm in a data structures or graphs course, UCS is the same, except that it stops as soon as it reaches the goal.

Until now none of BFS, DFS, and IDDFS saw edge weights; UCS is the first method that brings cost into the decision. The search frontier this time is a **priority queue**: the node with the smallest $g(n)$ is always expanded.

### 4-2. Components of the algorithm

| Component | Role |
|---|---|
| Priority queue | In place of the FIFO queue (BFS) and the stack (DFS); keeps the search frontier ordered by $g$ |
| Explored set | Nodes that have been removed from the queue and expanded; we never go back to them |
| $g(n)$ | The best cost we know so far for reaching $n$ |
| Parent | The previous node on the best path; for building the final path backwards from the goal |

```text
function UCS(start, goal):
    frontier ← priority queue ordered by g;  insert (start, g = 0)
    explored ← { }
    loop:
        if frontier is empty: return failure
        n ← frontier.pop_min()                 # ارزان‌ترین گره مرز
        if n == goal: return path(n), g(n)     # ⚠️ آزمون هدف: هنگام «خروج» از صف
        explored.add(n)
        for each neighbor m of n with edge cost c:
            g_new ← g(n) + c
            if m not in explored and m not in frontier:
                frontier.insert(m, g_new)      # گره‌ی جدید
            else if m in frontier and g_new < g(m):
                frontier.update(m, g_new)      # مسیر ارزان‌تر پیدا شد؛ به‌روزرسانی
```

> In Python we build the priority queue with `heapq`: each element is a tuple `(g, node)` and `heappop` always takes the smallest $g$. The old FIFO queue takes the oldest node and the LIFO stack takes the newest node, but the order of removal in UCS depends only on **the cumulative cost**.

### 4-3. Step-by-step execution on the example graph (goal `WARD_B`)

**Symbols:** ✅ a new node entered the queue · 🔄 a cheaper path was found and the cost was updated · ❌ the path found is worse and is ignored · ⛔ already expanded.

**Initial state:** queue = `ER:0`, explored = { }

<div dir="ltr">

| Step | Dequeue (g) | Neighbor examination | Priority queue after the step (node:cost) |
|---|---|---|---|
| 1 | **ER (0)** | RAD: 0+4=4 ✅ · LAB: 0+2=2 ✅ · PHARM: 0+1=1 ✅ | PHARM:1, LAB:2, RAD:4 |
| 2 | **PHARM (1)** | ER ⛔ (dead end) | LAB:2, RAD:4 |
| 3 | **LAB (2)** | ER ⛔ · RAD: 2+3=5 ❌ (worse than 4) · OR: 2+2=4 ✅ | OR:4, RAD:4 |
| 4 | **OR (4)** | LAB ⛔ · ICU: 4+1=5 ✅ | RAD:4, ICU:5 |
| 5 | **RAD (4)** | ER ⛔ · ICU: 4+5=9 ❌ (worse than 5) · LAB ⛔ | ICU:5 |
| 6 | **ICU (5)** | RAD ⛔ · OR ⛔ · WARD_B: 5+2=7 ✅ | WARD_B:7 |
| 7 | **WARD_B (7)** | 🎯 Goal! The goal test was satisfied on removal from the queue | — |
</div>

**Key points of each step:**
- **Step 3:** In the queue we have two nodes with cost 4 (OR and RAD). By convention, alphabetical order: `OR` is removed before `RAD` (O before R).
- **Step 3:** RAD via LAB would cost 5, which is worse than 4 (via ER); so nothing changes.
- **Step 4:** ICU entered the queue for the first time with cost 5 (via OR).
- **Step 5:** The path RAD→ICU has cost 9 and is worse than 5; so it is not updated.

**Order in which nodes are removed from the queue** (note that $g$ never decreases: 0, 1, 2, 4, 4, 5, 7):

```mermaid
flowchart LR
    a["1. ER<br/>g=0"] --> b["2. PHARM<br/>g=1"] --> c["3. LAB<br/>g=2"] --> d["4. OR<br/>g=4"] --> e["5. RAD<br/>g=4"] --> f["6. ICU<br/>g=5"] --> g["7. WARD_B<br/>g=7 🎯"]
```

**Building the final path:** each node keeps its parent; we go backwards from the goal, so the final path is: `WARD_B ← ICU ← OR ← LAB ← ER` with cost 2+2+1+2 = **7 minutes**. Note that BFS in session 5 had given cost 11 for this same problem.

> [!NOTE]
> UCS expanded even the node `PHARM`, although it is a dead end and has nothing to do with the goal. UCS "does not see the goal" and spreads like a wave in all directions. This same weakness is the motivation for informed methods (A*).

### 4-4. Why is the goal test performed on "removal" from the queue?

When a node has only **entered** the queue, a cheaper path to it may still be found. Only when it is **removed** are we sure it has the cheapest possible path.

**A small example** (directed edges; goal G):

```mermaid
flowchart LR
    S((S)) -->|1| A((A))
    S -->|2| B((B))
    A -->|100| G((G))
    B -->|3| G
```

<div dir="ltr">

| Step | Dequeue | Neighbor examination | Queue after the step |
|---|---|---|---|
| 1 | S (0) | A: 1 ✅ · B: 2 ✅ | A:1, B:2 |
| 2 | A (1) | G: 1+100 = 101 ✅ | B:2, G:101 |
| 3 | B (2) | G: 2+3 = **5** 🔄 (better than 101) | G:5 |
| 4 | G (5) | 🎯 Goal | — |
</div>

If we performed the goal test **on entry**, then at step 2, upon seeing G, we would accept it with cost **101** and the algorithm would end; whereas the optimal answer is **5** (via B). This is the most common mistake in implementing UCS.

> [!IMPORTANT]
> Two conditions for the correctness of UCS: all edge weights must be **positive**, and the goal test must be performed **on removal from the queue**, not on entry. UCS must also be able to update the cost of a node in the queue (like 🔄 in the table above).

### 4-5. Why is UCS optimal? (intuition)

At the moment node $n$ is removed from the queue, it is the cheapest node of the frontier. Any other path to $n$ must pass through one of the frontier nodes whose cost is at least $g(n)$; and since all edges have **positive** cost, continuing that path only adds to the cost. So there is no cheaper path to $n$.

If we had a negative edge, this same argument would collapse: a "costly" path might become cheap further along through a negative edge, and UCS would never see it.

### 4-6. UCS at a glance

| Feature | Status | Explanation |
|---|---|---|
| Completeness | ✅ Yes (positive weights) | |
| Optimality | ✅ Yes (positive weights) | Gives the lowest **cost** |
| Time and memory | $O(b^{1+\lfloor C^*/\epsilon \rfloor})$ | Pessimistic bound |

In the formula above $C^*$ is the optimal cost and $\epsilon$ is the smallest edge weight; for example with $C^*=7$ and $\epsilon=1$ the exponent becomes 8. That is, UCS is expensive when the costs are small and fine-grained. Limiting case: if all edges have equal cost, UCS behaves like BFS (with a little more work, because it performs the goal test later).

---

## 5. Full Comparison of the Uninformed Methods

| Feature | BFS | DFS | IDDFS | UCS |
|---|---|---|---|---|
| Completeness | Yes | Yes (without cycles) | Yes | Yes (positive weights) |
| Optimality | Equal-cost edges | No | Equal-cost edges | Yes (positive weights) |
| Time | $O(b^d)$ | $O(b^m)$ | $O(b^d)$ | Depends on the optimal cost |
| Memory | $O(b^d)$ | $O(bm)$ | $O(bd)$ | $O(b^{1+\lfloor C^*/\epsilon \rfloor})$ |
| Does it need edge weights? | No | No | No | Yes |
| Frontier structure | Queue (FIFO) | Stack (LIFO) | Stack (LIFO) | Priority queue |

**Which method should I choose?**

```mermaid
flowchart TD
    Q1{"Are the edge costs equal?"}
    Q1 -- "No (positive weights)" --> UCS["UCS ✅"]
    Q1 -- "Yes" --> Q2{"Is memory limited<br/>or is the goal depth unknown?"}
    Q2 -- "Yes" --> IDDFS["IDDFS ✅"]
    Q2 -- "No" --> BFS["BFS ✅"]
    Q1 -- "Negative weights" --> X["None of these four methods ❌<br/>(algorithms such as Bellman-Ford)"]
```

(If only "one answer" is enough, optimality does not matter, and memory is very limited, DFS is also an option.)

**Result on the example graph:**

| Result on the example graph | BFS | DFS | IDDFS | UCS |
|---|---|---|---|---|
| Path | ER→RAD→ICU→WARD_B | ER→LAB→OR→ICU→WARD_B | ER→RAD→ICU→WARD_B | ER→LAB→OR→ICU→WARD_B |
| Cost (minutes) | 11 | 7 | 11 | 7 |
| Number of expanded nodes | 7 | 6 | 18 | 7 |

The number 18 in IDDFS is the effect of repeating the expansion of the upper levels in each iteration; as we saw in the table of section 3-3 (1+4+8+5).

> [!WARNING]
> The IDDFS counter in the code counts all recursive calls (including the nodes at the depth-limit frontier), whereas in BFS and DFS only the nodes removed from the frontier are counted; so 18 and 7 should not be compared exactly, and they only show the "order of magnitude" of the work.

---

## ⚠️ Common Mistakes

| Mistake | Reality |
|---|---|
| "IDDFS is a waste of work" | The repetition overhead is usually small (for example about 11% for $b=10$ and $d=5$); in exchange, memory goes from exponential to linear |
| "IDDFS is always optimal" | Only in the **number of edges**; for unequal costs it gave path 11, not 7 |
| "In UCS I should check the goal when it enters the queue" | It must be checked on **removal** from the queue (the example S, A, B, G) |
| "UCS also works with zero or negative weights" | The weight must be positive; otherwise optimality (and even termination) is not guaranteed |
| "UCS sees the goal and goes straight to it" | UCS is uninformed and spreads in all directions (even the PHARM dead end) |

---

## 🔬 Connection to Biomedical Engineering

The scenario of transferring a patient between the hospitals of a network (for example, referral from a county hospital to a trauma center): each edge is a road and its weight is the transfer time including traffic.

If the ambulance must take the fastest route based on time, UCS is the correct formulation; if the criterion is the fewest number of intermediate centers (for example for admission-coordination reasons), BFS answers and UCS suggests a different path. In large networks with limited memory and the "number of centers" criterion, IDDFS takes the place of BFS.

This same difference shows that "optimal" is meaningless without a precise definition of cost. Transfer times are always positive, so the condition for UCS holds.

> [!CAUTION]
> This example is educational and non-diagnostic and is not used for real clinical decisions. In reality the transfer time changes with traffic and time of day, whereas here the weights are assumed fixed.

---

## ✍️ Class Activity

### Activity 1: Manual execution of UCS on a new graph
In this directed graph, execute UCS from `S` to `G`. After each expansion, write the contents of the priority queue and specify where 🔄 (update) occurs. Then say what path BFS would give and with what cost.

```mermaid
flowchart LR
    S((S)) -->|1| A((A))
    S -->|4| B((B))
    A -->|2| B
    A -->|6| C((C))
    B -->|1| C
    B -->|9| G((G))
    C -->|3| G
```

<details>
<summary>Activity 1 answer key</summary>
<div dir="ltr">

| Step | Dequeue (g) | Neighbor examination | Queue after the step |
|---|---|---|---|
| 1 | S (0) | A: 1 ✅ · B: 4 ✅ | A:1, B:4 |
| 2 | A (1) | B: 1+2=3 🔄 (better than 4) · C: 1+6=7 ✅ | B:3, C:7 |
| 3 | B (3) | C: 3+1=4 🔄 (better than 7) · G: 3+9=12 ✅ | C:4, G:12 |
| 4 | C (4) | G: 4+3=7 🔄 (better than 12) | G:7 |
| 5 | G (7) | 🎯 Goal | — |
</div>

UCS path: `S → A → B → C → G` with cost 1+2+1+3 = **7**, with 5 expansions. Three updates (🔄) occurred.

BFS gives the path with the fewest edges: `S → B → G` (2 edges) with cost 4+9 = **13**, that is, roughly double the optimal path.

</details>

### Activity 2: Manual execution of IDDFS on the same graph
On the graph of Activity 1 (ignore the costs), execute IDDFS from `S` to `G`. Consider the neighbors in the order `A` then `B` for S, `B` then `C` for A, `C` then `G` for B, and `G` for C. In each iteration write the order in which the nodes are seen, count the total number of sightings, and compute the cost of the final path. Is this path cost-optimal?

<details>
<summary>Activity 2 answer key</summary>
<div dir="ltr">

| Iteration | Order in which nodes are seen | Result | Count |
|---|---|---|---|
| $L=0$ | S(0) | — | 1 |
| $L=1$ | S(0), A(1), B(1) | — | 3 |
| $L=2$ | S(0), A(1), B(2), C(2), B(1), C(2), G(2) 🎯 | Goal | 7 |
</div>

Total: 1+3+7 = **11** sightings. Path: `S → B → G` (depth 2) with cost 4+9 = **13**; this path has the fewest edges but is **not cost-optimal** (UCS finds the path with 7).

</details>

### Activity 3: Filling in the comparison table with the code
Run the code `code/session_06_uninformed_search_ucs_ids.py` and fill the UCS, IDDFS, and BFS outputs into the comparison table of section 5. Then answer: why is the number of IDDFS expansions almost three times that of BFS, yet it is still said to be "better" than BFS?

<details>
<summary>Activity 3 answer key</summary>

The number of IDDFS expansions on the example graph is 18 and that of BFS is 7. Nevertheless, IDDFS's main advantage is its memory: $O(bd)$ memory versus $O(b^d)$ for BFS. In real trees where $b$ and $d$ are large, BFS cannot be run at all because of memory, and IDDFS is the only complete and optimal (in the number of edges) option with linear memory. The repetition overhead becomes relatively smaller as $b$ grows, because the nodes of the upper levels play a small role overall (the example of section 3-4: only 11% overhead).

</details>

---

## 💻 Lesson Code

The file `code/session_06_uninformed_search_ucs_ids.py` (Python standard library only, with `heapq`):
- The function `ucs(graph, start, goal)`: priority queue, cost updating, returning the path and the final cost, and counting expansions.
- The function `iddfs(graph, start, goal)`: a loop over the depth limit with the recursive function `dls` (depth-limited search).
- The function `bfs(graph, start, goal)` for a direct comparison of cost and expansions on the same graph.
- The graph `GRAPH` is the same patient transfer network as in session 5, so that the results of the two sessions are comparable.

Running the program:

For step-by-step tracing: ` trace--` and for the supplementary examples: `demo--` to the end of the command with a space

```python
python code/session_06_uninformed_search_ucs_ids.py
```

> [!TIP]
> Note that `UCS` with `heapq` resolves equal costs automatically in alphabetical order (because the tuple `(g, node)` is compared), and `iddfs` counts exactly the same table 1+4+8+5 = 18.
>
> iddfs with the `trace--` option prints the same table 1+4+8+5 = 18.

---

## 🧾 One-Page Summary

| | IDDFS | UCS |
|---|---|---|
| **In one sentence** | DFS with depth limit 0, 1, 2, ... | Always expand the cheapest frontier node |
| **Frontier** | Stack (current path) | Priority queue (ordered by $g$) |
| **What does it minimize?** | Number of edges | Sum of edge costs |
| **Goal test** | When the node is seen | **On removal from the queue** |
| **Correctness condition** | $b$ finite | Weights **positive** |
| **Strength** | $O(bd)$ memory | Optimality in cost |
| **Weakness** | Repeated expansion (small overhead), oblivious to weights | Unaware of the distance to the goal; high memory |
| **Result on the example graph** | 3 steps, cost 11, 18 sightings | 4 steps, cost 7, 7 expansions |

Key formulas:

$$N_{\text{IDDFS}} = (d+1) + b \cdot d + b^2 (d-1) + \dots + b^d \qquad g(n)=\sum c(a_i)$$

---

## 📘 Glossary

| Term | Meaning |
|---|---|
| Uninformed Search | Uninformed search (search that knows nothing about the distance to the goal) |
| Depth-Limited Search (DLS) | Depth-limited search |
| Cutoff | Cutoff because the depth limit has been reached |
| Iterative Deepening (IDDFS) | Iterative deepening |
| Uniform-Cost Search (UCS) | Uniform-cost search |
| Priority Queue | Priority queue |
| Explored Set | The set of expanded nodes |
| g(n) | The cumulative cost from the start to node n |

---

## ❓ Self-Test Questions
1. Why is the goal test in UCS performed on removal from the queue rather than on entry? Explain with an example.
2. Explain the repetition overhead of expansion in IDDFS; why, despite the repetition, is the total time still $O(b^d)$?
3. On the example graph, BFS gave the path of cost 11 and UCS the path of cost 7. Which one is "optimal"? Why can both be correct?
4. Which method (or methods) is suitable for a graph with negative weights? Why?
5. With $b=4$ and $d=3$, compute the number of nodes generated by IDDFS and BFS and state their ratio.
6. If all edges have cost 1, what difference is there between UCS and BFS?

<details>
<summary>Show answer key</summary>

1. **Goal test in UCS:** as long as a node has not been removed from the queue, a cheaper path to the same node may be found and its position in the queue may change. Small example: `S→A` cost 1, `S→B` cost 2, `A→G` cost 100, and `B→G` cost 3. If we accept the goal on entry to the queue, G is accepted with cost 101 (via A), whereas the optimal answer is 5 (via B).
2. **IDDFS overhead:** the nodes of the upper levels are expanded again in each iteration, but their number is small compared with the last level; the total of expansions is still dominated by $b^d$, so the time remains $O(b^d)$ and the memory is $O(bd)$.
3. **Which one is optimal:** both are correct, but with respect to a different definition of cost: BFS is optimal with respect to the "number of edges" and UCS with respect to the "sum of weights". Without an explicit definition of cost (time? distance? number of centers?), "optimal" is meaningless; in patient transfer, cumulative time is usually the criterion, so UCS is the more appropriate answer.
4. **Negative weight:** neither. With a negative weight UCS loses the guarantee of optimality and even of termination (cost-decreasing cycles). Zero is also problematic; the condition for UCS is positive weights.
5. **Computation:** $N_{\text{IDDFS}} = 4 + 3\cdot4 + 2\cdot16 + 1\cdot64 = 4+12+32+64 = 112$. For BFS: $1+4+16+64 = 85$. Ratio ≈ 1.32; that is, about 32% overhead (with $b=10$ it was only 11%; the larger $b$ is, the smaller the overhead).
6. **UCS with equal cost:** both find the path with the fewest edges. The difference is that UCS performs the goal test on removal from the queue and usually expands one more level (order $b^{d+1}$ instead of $b^d$); and it must keep a priority queue, which is more expensive than a simple queue.

</details>

---

## 📝 Assignment
1. Execute UCS by hand on the graph of session 5 (the graph of section 2 of this handout) (the priority-queue table like section 4-3, with the "neighbor examination" column) and match it with the code output.
2. Suppose the weight of the edge `RAD ↔ ICU` changes from 5 to 1. Without running the code, predict what the path and cost of UCS will be (hint: recompute all paths and note that a tie may occur), then check by changing one line in the code and report the result.
3. (Bonus) With the new weight `RAD ↔ ICU = 1`, also execute IDDFS by hand. Do the path and the number of sightings change compared with before? Why?

## 📚 Suggested Reading
- Russell & Norvig (2016), Chapter 3: the section on completeness and optimality of uninformed search and the comparison of UCS and IDDFS.
