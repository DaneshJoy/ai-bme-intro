# A* Search

> **Sources for this session:** Source 1 (Russell & Norvig, 2016), Source 11 (instructor's material)

---

## Session Objectives
By the end of this session the student will be able to:
1. Explain the composition $f(n) = g(n) + h(n)$ and state the role of each component.
2. Read the A* pseudocode and execute it step by step on one small example and one grid example (filling in the queue table themselves).
3. Explain the role of the admissible and consistent properties of a heuristic in guaranteeing the optimality of A*, and evaluate them on an example.
4. Compare A* with UCS and Greedy in terms of path cost and number of expanded nodes.


---

## 0. Quick Review: Where Have We Come From?

In the previous sessions we saw two "informed/cost-based search" algorithms. Each of them had one **weakness**:

| Algorithm | Queue ordering by | Strength | Weakness |
|---|---|---|---|
| UCS | $g(n)$ — the cost we have paid so far | It finds the **optimal** path | It is **blind**; it expands uniformly in all directions and expands many nodes |
| Greedy | $h(n)$ — our guess of the distance to the goal | It is **fast** and goal-directed | It does not pay attention to the cost paid so far; it is **not optimal** |

**Everyday example:** suppose you are driving a car from city A to city B.

- The **UCS** driver looks only at the odometer and continues along whichever road has had the fewest kilometers so far. The result: it wanders a little everywhere.
- The **Greedy** driver looks only at the map and goes wherever it is "closer to the destination as the crow flies". It may enter a road that leads to a dead end or to a very long route.
- The **A\*** driver takes both into account: "how far I have come + how far I think is left".

> [!NOTE]
> **A reminder of two concepts from session 7.**
> - **Heuristic $h(n)$**: an "informed guess" of the remaining cost to the goal (for example, straight-line distance).
> - **True optimal cost $h^*(n)$**: the *true* cost of the shortest path from $n$ to the goal. We usually do not know it (if we knew it, the problem would already be solved!) and we use it only for theoretical analysis.

---

## 1. The Core Idea of A*: Combining the Past and the Future

The A* algorithm (pronounced "A-star") **adds** two pieces of information:

$$f(n) = g(n) + h(n)$$

| Symbol | Meaning | Origin | Car-trip example |
|---|---|---|---|
| $g(n)$ | the true cost travelled from the start to $n$ | **exact** (measured) | the odometer reading: we have driven 60 km |
| $h(n)$ | an estimate of the cost from $n$ to the goal | **a guess** (heuristic) | the straight-line distance to the destination on the map: 80 km |
| $f(n)$ | an estimate of the total cost of a path that passes through $n$ | a combination | 60 + 80 = 140 km estimated for the whole trip |

**Intuition:** $f(n)$ is the answer to this question: "If I pass through node $n$, how much will my whole trip cost in the best case?" A* always expands **the node with the lowest $f$** (that is, the most promising option).

```mermaid
flowchart LR
    G["g(n): true cost from the start"] --> F["f(n) = g(n) + h(n)"]
    H["h(n): estimate to the goal"] --> F
    F --> S["Expand the node with the lowest f"]
    S --> R["UCS is the special case with h = 0"]
```

> [!NOTE]
> The more accurate $h$ is (while still being an underestimate), the more goal-directed the expansion and the smaller the number of expanded nodes. If our guess is **greater** than reality, goal-directedness increases but we lose the optimality guarantee (sections 2 and 4).

---

## 2. Two Important Properties of a Heuristic: Admissible and Consistent

The optimality of A* depends on the "quality" of $h$. We have two important conditions.

### 2.1 Admissible Heuristic
$h$ is admissible if it **never overestimates**, that is, for every node $n$:

$$h(n) \le h^*(n)$$

In plain words: "my guess is never greater than the true cost; it is optimistic, but it does not lie."

**Why is the straight-line distance admissible?** Because no road can be shorter than the straight line.

### 2.2 Consistent Heuristic or Monotone
$h$ is consistent if for every edge $n \to n'$ with cost $c(n,n')$ we have:

$$h(n) \le c(n,n') + h(n')$$

In plain words: **"my guess at $n$ must not be greater than 'the cost of going to $n'$ plus my guess at $n'$'."** This is the same **triangle inequality**: taking a shortcut through an intermediate node can never be cheaper than the direct guess.

```mermaid
flowchart LR
    N["node n"] -- "c(n,n') edge cost" --> M["node n'"]
    M -- "h(n') guess at n'" --> T(("goal"))
    N -. "h(n) guess at n" .-> T
```

> [!IMPORTANT]
> **The relation between the two conditions:** every **consistent** heuristic is also **admissible**; but the converse does not always hold. So "consistent" is the stronger condition.

---

## 3. A* Pseudocode

The structure is the same as UCS from session 6 with **one difference**: the priority of the queue is determined by $g(n) + h(n)$ (in UCS only by $g(n)$).

```text
A*(Graph G, Start S, Goal T, Heuristic h):
    Priority Queue ← {(h(S), S)}          # Ordered by f = g + h
    g[S] ← 0, Parent[S] ← None

    While the queue is not empty:
        u ← Node with the lowest f-value from the queue

        If u has already been expanded:
            Continue                       # Skip stale entry

        If u = T:
            Reconstruct the path using parent pointers and terminate

        Mark u as expanded

        For each neighbor v with edge cost c(u, v):
            g_new ← g[u] + c(u, v)

            If g_new < g[v]:
                g[v] ← g_new
                Parent[v] ← u
                Add (g_new + h(v), v) to the queue

    Report failure
```

### Line-by-Line Explanation

| Part | Plain meaning |
|---|---|
| Priority queue | The list of "waiting nodes" whose lowest $f$ is always at the front. It is also called the **Open List**. |
| $g[v]$ | The best true cost we have found so far for reaching $v$. |
| Parent[v] | "Which node did we come from?" — for reconstructing the path at the end. |
| "Expanded" (Closed) | A node that we have taken out of the queue and whose neighbors we have examined. We never go back to it. |
| If g_new < g[v] | Only if we have found a **cheaper** route do we update the information of $v$. |
| Stale entry | A node may enter the queue several times (with different $g$ values). We ignore the old, more expensive versions that come out later. |
| If u = T | **Stop when the goal comes out of the queue, not when it goes in!** (the reason is in section 6) |

```mermaid
flowchart TD
    A["Start: put S in the queue with f = h(S)"] --> B{"Is the queue empty?"}
    B -- yes --> Z["Failure: no path exists"]
    B -- no --> C["u = the node with the lowest cost"]
    C --> D{"Has u been expanded before?"}
    D -- yes --> B
    D -- no --> E{"Is u the goal?"}
    E -- yes --> Y["Build the path from the parents and finish"]
    E -- no --> F["Mark u as expanded"]
    F --> G["For each neighbor v: g_new = g[u] + c"]
    G --> H{"g_new < g[v] ?"}
    H -- yes --> I["Update g[v] and Parent[v].<br/>Add (g_new + h(v), v) to the priority queue"]
    H -- no --> J["Ignore"]
    I --> B
    J --> B
```

### Two Terms That Are Often Confused
- **Generate:** a node enters the queue for the first time (or with a better $g$).
- **Expand:** a node comes out of the queue and its neighbors are generated.

The "number of expanded nodes" that we count in comparisons is the number of **effective removals from the queue** (the goal node is also counted as the last removal).

### The Tie-breaking Rule
Sometimes several nodes have equal $f$. In this handout we apply the following fixed rule so that everyone arrives at the same answer:

1. the lowest $f$ first;
2. if equal, the node that **entered the queue earlier** (first in, first out);
3. neighbors are examined in the order "down, right, up, left" (in the grid example).

### Important Implementation Notes
- **Closing a node when it leaves the queue:** with a consistent heuristic, the first time a node leaves the queue its $g$ is optimal and there is no need to expand it again (Reopening).
- **Completeness:** on finite graphs with positive edge costs, A* finds an answer if a solution exists.
- **Memory:** A* keeps all generated nodes; on large graphs this can be a bottleneck (in practice memory usually runs out before time does).

---

## 4. Step-by-Step Example 1: A Small Graph (Comparing A*, UCS and Greedy)

### The Problem
Let us go from **S** to **G**. The graph is undirected; the number on each edge is its cost, and $h$ is given for every node:

```mermaid
graph LR
    S["S<br/>h=5"] ---|1| A["A<br/>h=4"]
    S ---|4| B["B<br/>h=2"]
    S ---|2| E["E<br/>h=7"]
    A ---|2| C["C<br/>h=2"]
    A ---|5| D["D<br/>h=2"]
    B ---|6| G(("G<br/>h=0"))
    C ---|4| G
    D ---|2| G
```

| Node | S | A | B | C | D | E | G |
|---|---|---|---|---|---|---|---|
| $h(n)$ | 5 | 4 | 2 | 2 | 2 | 7 | 0 |
| $h^*(n)$ (true cost to G) | 7 | 6 | 6 | 4 | 2 | 9 | 0 |

Since $h(n) \le h^*(n)$ for all nodes, this $h$ is **admissible** (and, by checking the edges, it is also consistent — activity 3).

**Possible paths from S to G:**
- S→B→G: cost $4+6 = 10$
- S→A→D→G: cost $1+5+2 = 8$
- S→A→C→G: cost $1+2+4 = 7$ ← **optimal**

### Running A* Step by Step

Table convention: each queue entry is written in the form **node(f)**, and the queue is ordered from left to right (leftmost = the lowest $f$).

| Step | Node removed $(g,\;h,\;f)$ | Nodes generated $(g,\;h,\;f)$ | Queue after the step |
|---|---|---|---|
| 1 | **S** (0, 5, **5**) | A (1,4,5), B (4,2,6), E (2,7,9) | A(5), B(6), E(9) |
| 2 | **A\*** (1, 4, **5**) | C (3,2,5), D (6,2,8) | C(5), B(6), D(8), E(9) |
| 3 | **C** (3, 2, **5**) | G (7,0,7) | B(6), G(7), D(8), E(9) |
| 4 | **B** (4, 2, **6**) | G via B: since the cost (10) is not less than 7, it is ignored | G(7), D(8), E(9) |
| 5 | **G** (7, 0, **7**) | It is the goal; **stop** | — |

**Reconstructing the path with the parents:** **S→A→C→G with cost 7** ✅

**Result:** 5 nodes were expanded: S, A, C, B, G. Nodes **D** and **E** were never expanded.

```mermaid
graph LR
    S["S<br/>h=5"] ---|1| A["A<br/>h=4"]
    S ---|4| B["B<br/>h=2"]
    S ---|2| E["E<br/>h=7"]
    A ---|2| C["C<br/>h=2"]
    A ---|5| D["D<br/>h=2"]
    B ---|6| G(("G"))
    C ---|4| G
    D ---|2| G
    classDef path fill:#c8f7c5,stroke:#1e8e3e,color:#111,stroke-width:2px
    classDef skipped fill:#eeeeee,stroke:#999,color:#111
    class S,A,C,G path
    class D,E skipped
    linkStyle 0,3,6 stroke:#1e8e3e,stroke-width:4px
```

### The Same Problem with UCS (that is, h=0, ordered by $g$)

The order of removal from the queue: **S(0) → A(1) → E(2) → C(3) → B(4) → D(6) → G(7)** → 7 nodes expanded. The optimal path (cost 7) is found, but nodes E and D, which did not help at all, were also expanded.

### The Same Problem with Greedy (ordered only by $h$)

S is expanded; the queue contains A (h=4), B (h=2), E (h=7). The smallest $h$ belongs to **B** ← B is expanded, G is generated with h=0, and G comes out. The path S→B→G with **cost 10** (instead of 7). Only 3 nodes were expanded, but the path is **not optimal**.

| Algorithm | Path | Cost | Expanded nodes | Optimal? |
|---|---|---|---|---|
| UCS | S→A→C→G | 7 | 7 | ✅ |
| Greedy | S→B→G | 10 | 3 | ❌ |
| **A\*** | S→A→C→G | **7** | **5** | ✅ |

> [!TIP]
> A* is both optimal (like UCS) and more efficient (fewer nodes); it is slower than Greedy, but it provides a guarantee in return.

### 4.1 What Happens If $h$ Is Inadmissible?
We change only one number: instead of h(C)=2 we set h(C)=6. This is an **overestimate** because $h^*(C)=4$.

| Step | Node removed $(g,h,f)$ | Nodes generated | Queue after the step |
|---|---|---|---|
| 1 | S (0,5,5) | A (1,4,5), B (4,2,6), E (2,7,9) | A(5), B(6), E(9) |
| 2 | A (1,4,5) | **C (3,6,9)** ← it became expensive!, D (6,2,8) | B(6), D(8), C(9), E(9) |
| 3 | B (4,2,6) | G (10,0,10) | D(8), C(9), E(9), G(10) |
| 4 | D (6,2,8) | G via D and g=8 < 10 ← **update** G (8,0,8); parent D | G(8), C(9), E(9) |
| 5 | G (8,0,8) | goal; **stop** | — |

Result: the path **S→A→D→G with cost 8**, which is **not optimal** (the optimal cost was 7). The reason: node C, which lies on the optimal path, received $f=9$ because of the overestimating $h$ and stayed at the back of the queue; the goal came out earlier with $f=8$.

> [!WARNING]
> One subtle point: in step 4 you can see that $G$ entered the queue twice (once with $g=10$ and once with $g=8$). The $g=10$ version is still left in the queue, and if it comes out later it is ignored as a "stale entry"; that is exactly the line "If u has already been expanded: continue" in the pseudocode.

---

## 5. Step-by-Step Example 2: The Hospital Corridor Grid

### The Problem
A stretcher-bearer must go from **the entrance $S=(0,0)$** to **the operating room $G=(4,4)$**. The hospital is a 5×5 grid; movement is only up/down/left/right and each step costs 1. The black cells are closed. Coordinates are in the form (column, row).

<div dir="ltr" style="display:flex;gap:28px;flex-wrap:wrap;justify-content:center;margin:12px 0">

<div>
<div style="text-align:center;font-weight:bold;margin-bottom:6px">Corridor map</div>
<table style="border-collapse:collapse;text-align:center;font-family:monospace">
<tr><td style="width:46px;height:46px;border:1px solid #666;background:#a5d6a7;color:#111;font-weight:bold">S</td><td style="width:46px;height:46px;border:1px solid #666;background:#222;color:#fff">■</td><td style="width:46px;height:46px;border:1px solid #666;background:#fff;color:#111">&nbsp;</td><td style="width:46px;height:46px;border:1px solid #666;background:#fff;color:#111">&nbsp;</td><td style="width:46px;height:46px;border:1px solid #666;background:#fff;color:#111">&nbsp;</td></tr>
<tr><td style="height:46px;border:1px solid #666;background:#fff;color:#111">&nbsp;</td><td style="border:1px solid #666;background:#222;color:#fff">■</td><td style="border:1px solid #666;background:#fff;color:#111">&nbsp;</td><td style="border:1px solid #666;background:#fff;color:#111">&nbsp;</td><td style="border:1px solid #666;background:#fff;color:#111">&nbsp;</td></tr>
<tr><td style="height:46px;border:1px solid #666;background:#fff;color:#111">&nbsp;</td><td style="border:1px solid #666;background:#222;color:#fff">■</td><td style="border:1px solid #666;background:#fff;color:#111">&nbsp;</td><td style="border:1px solid #666;background:#fff;color:#111">&nbsp;</td><td style="border:1px solid #666;background:#fff;color:#111">&nbsp;</td></tr>
<tr><td style="height:46px;border:1px solid #666;background:#fff;color:#111">&nbsp;</td><td style="border:1px solid #666;background:#fff;color:#111">&nbsp;</td><td style="border:1px solid #666;background:#fff;color:#111">&nbsp;</td><td style="border:1px solid #666;background:#222;color:#fff">■</td><td style="border:1px solid #666;background:#fff;color:#111">&nbsp;</td></tr>
<tr><td style="height:46px;border:1px solid #666;background:#fff;color:#111">&nbsp;</td><td style="border:1px solid #666;background:#fff;color:#111">&nbsp;</td><td style="border:1px solid #666;background:#fff;color:#111">&nbsp;</td><td style="border:1px solid #666;background:#222;color:#fff">■</td><td style="border:1px solid #666;background:#ef9a9a;color:#111;font-weight:bold">G</td></tr>
</table>
</div>

<div>
<div style="text-align:center;font-weight:bold;margin-bottom:6px"> h: Manhattan distance to G</div>
<table style="border-collapse:collapse;text-align:center;font-family:monospace">
<tr><td style="width:46px;height:46px;border:1px solid #666;background:#e3f2fd;color:#111">8</td><td style="width:46px;height:46px;border:1px solid #666;background:#222;color:#fff">■</td><td style="width:46px;height:46px;border:1px solid #666;background:#e3f2fd;color:#111">6</td><td style="width:46px;height:46px;border:1px solid #666;background:#e3f2fd;color:#111">5</td><td style="width:46px;height:46px;border:1px solid #666;background:#e3f2fd;color:#111">4</td></tr>
<tr><td style="height:46px;border:1px solid #666;background:#e3f2fd;color:#111">7</td><td style="border:1px solid #666;background:#222;color:#fff">■</td><td style="border:1px solid #666;background:#e3f2fd;color:#111">5</td><td style="border:1px solid #666;background:#e3f2fd;color:#111">4</td><td style="border:1px solid #666;background:#e3f2fd;color:#111">3</td></tr>
<tr><td style="height:46px;border:1px solid #666;background:#e3f2fd;color:#111">6</td><td style="border:1px solid #666;background:#222;color:#fff">■</td><td style="border:1px solid #666;background:#e3f2fd;color:#111">4</td><td style="border:1px solid #666;background:#e3f2fd;color:#111">3</td><td style="border:1px solid #666;background:#e3f2fd;color:#111">2</td></tr>
<tr><td style="height:46px;border:1px solid #666;background:#e3f2fd;color:#111">5</td><td style="border:1px solid #666;background:#e3f2fd;color:#111">4</td><td style="border:1px solid #666;background:#e3f2fd;color:#111">3</td><td style="border:1px solid #666;background:#222;color:#fff">■</td><td style="border:1px solid #666;background:#e3f2fd;color:#111">1</td></tr>
<tr><td style="height:46px;border:1px solid #666;background:#e3f2fd;color:#111">4</td><td style="border:1px solid #666;background:#e3f2fd;color:#111">3</td><td style="border:1px solid #666;background:#e3f2fd;color:#111">2</td><td style="border:1px solid #666;background:#222;color:#fff">■</td><td style="border:1px solid #666;background:#ef9a9a;color:#111;font-weight:bold">0</td></tr>
</table>
</div>

</div>

**Before running, two observations:**

- The Manhattan distance from S to G is 8, but because of the walls the shortest path is **10**; so $h$ is an underestimate (admissible ✅).
- $h$ **knows nothing** about the existence of the walls.

### Running A* with the Manhattan Heuristic (14 steps)

| Step | Node removed<br/>$(g,h,f)$ | Nodes generated<br/>$(g,h,f)$ | Queue after the step (node(f)) |
|---|---|---|---|
| 1 | **(0,0)** (0,8,**8**) | (1,0) (1,7,8) | (1,0)(8) |
| 2 | **(1,0)** (1,7,**8**) | (2,0) (2,6,8) | (2,0)(8) |
| 3 | **(2,0)** (2,6,**8**) | (3,0) (3,5,8) | (3,0)(8) |
| 4 | **(3,0)** (3,5,**8**) | (4,0) (4,4,8), (3,1) (4,4,8) | (4,0)(8), (3,1)(8) |
| 5 | **(4,0)** (4,4,**8**) | (4,1) (5,3,8) | (3,1)(8), (4,1)(8) |
| 6 | **(3,1)** (4,4,**8**) | (3,2) (5,3,8); (4,1) already exists and did not improve | (4,1)(8), (3,2)(8) |
| 7 | **(4,1)** (5,3,**8**) | (4,2) (6,2,8) | (3,2)(8), (4,2)(8) |
| 8 | **(3,2)** (5,3,**8**) | (2,2) (6,4,**10**); $(3,3)$ is closed | (4,2)(8), (2,2)(10) |
| 9 | **(4,2)** (6,2,**8**) | **none** ← dead end! ((4,3) is closed; the other neighbors are already closed) | (2,2)(10) |
| 10 | **(2,2)** (6,4,**10**) | (2,3) (7,3,10), (1,2) (7,5,12) | (2,3)(10), (1,2)(12) |
| 11 | **(2,3)** (7,3,**10**) | (2,4) (8,2,10), (1,3) (8,4,12) | (2,4)(10), (1,2)(12), (1,3)(12) |
| 12 | **(2,4)** (8,2,**10**) | (3,4) (9,1,10), (1,4) (9,3,12) | (3,4)(10), (1,2)(12), (1,3)(12), (1,4)(12) |
| 13 | **(3,4)** (9,1,**10**) | (4,4) (10,0,10) | (4,4)(10), (1,2)(12), (1,3)(12), (1,4)(12) |
| 14 | **(4,4)** (10,0,**10**) | it is the goal; **stop** ✅ | — |

**Result:** path cost = **10**, number of expanded nodes = **14**.

**Reconstructing the path from last to first with the "parent" links**

The optimal path:

`(0,0) → (1,0) → (2,0) → (3,0) → (3,1) → (3,2) → (2,2) → (2,3) → (2,4) → (3,4) → (4,4)`

### Map of the Execution Result
The numbers are the expansion order.

<div dir="ltr" style="display:flex;gap:24px;flex-wrap:wrap;justify-content:center;align-items:flex-start;margin:12px 0">
<table style="border-collapse:collapse;text-align:center;font-family:monospace">
<tr><td style="width:50px;height:50px;border:1px solid #666;background:#81c784;color:#111;font-weight:bold">1<br/>S</td><td style="width:50px;border:1px solid #666;background:#222;color:#fff">■</td><td style="width:50px;border:1px solid #666;background:#e0e0e0;color:#111">—</td><td style="width:50px;border:1px solid #666;background:#e0e0e0;color:#111">—</td><td style="width:50px;border:1px solid #666;background:#e0e0e0;color:#111">—</td></tr>
<tr><td style="height:50px;border:1px solid #666;background:#81c784;color:#111;font-weight:bold">2</td><td style="border:1px solid #666;background:#222;color:#fff">■</td><td style="border:1px solid #666;background:#fff59d;color:#111">f=12</td><td style="border:1px solid #666;background:#fff59d;color:#111">f=12</td><td style="border:1px solid #666;background:#fff59d;color:#111">f=12</td></tr>
<tr><td style="height:50px;border:1px solid #666;background:#81c784;color:#111;font-weight:bold">3</td><td style="border:1px solid #666;background:#222;color:#fff">■</td><td style="border:1px solid #666;background:#81c784;color:#111;font-weight:bold">10</td><td style="border:1px solid #666;background:#81c784;color:#111;font-weight:bold">11</td><td style="border:1px solid #666;background:#81c784;color:#111;font-weight:bold">12</td></tr>
<tr><td style="height:50px;border:1px solid #666;background:#81c784;color:#111;font-weight:bold">4</td><td style="border:1px solid #666;background:#81c784;color:#111;font-weight:bold">6</td><td style="border:1px solid #666;background:#81c784;color:#111;font-weight:bold">8</td><td style="border:1px solid #666;background:#222;color:#fff">■</td><td style="border:1px solid #666;background:#81c784;color:#111;font-weight:bold">13</td></tr>
<tr><td style="height:50px;border:1px solid #666;background:#ffcc80;color:#111;font-weight:bold">5</td><td style="border:1px solid #666;background:#ffcc80;color:#111;font-weight:bold">7</td><td style="border:1px solid #666;background:#ffcc80;color:#111;font-weight:bold">9</td><td style="border:1px solid #666;background:#222;color:#fff">■</td><td style="border:1px solid #666;background:#81c784;color:#111;font-weight:bold">14<br/>G</td></tr>
</table>
<div style="font-size:14px;line-height:1.9">
<div style="background:#81c784;color:#111;padding:2px 10px;border:1px solid #666;width:20px;">&nbsp;</div> expanded and on the optimal path
<div style="background:#ffcc80;color:#111;padding:2px 10px;border:1px solid #666;width:20px;">&nbsp;</div> expanded but in vain (the dead end at the bottom)
<div style="background:#fff59d;color:#111;padding:2px 10px;border:1px solid #666;width:20px;">&nbsp;</div> only generated (left in the queue)
<div style="background:#e0e0e0;color:#111;padding:2px 10px;border:1px solid #666;width:20px;">&nbsp;</div> never visited at all
<div style="background:#222;color:#fff;padding:2px 10px;border:1px solid #666;width:20px;">&nbsp;</div> blocked
</div>
</div>


### The Search Tree (the "parent–child" relation)

```mermaid
graph TD
    n00["(0,0)<br/>g=0 f=8"] --> n10["(1,0)<br/>g=1 f=8"]
    n10 --> n20["(2,0)<br/>g=2 f=8"]
    n20 --> n30["(3,0)<br/>g=3 f=8"]
    n30 --> n40["(4,0)<br/>g=4 f=8"]
    n30 --> n31["(3,1)<br/>g=4 f=8"]
    n40 --> n41["(4,1)<br/>g=5 f=8"]
    n41 --> n42["(4,2)<br/>g=6 f=8<br/>dead end"]
    n31 --> n32["(3,2)<br/>g=5 f=8"]
    n32 --> n22["(2,2)<br/>g=6 f=10"]
    n22 --> n23["(2,3)<br/>g=7 f=10"]
    n22 --> n12["(1,2)<br/>g=7 f=12"]
    n23 --> n24["(2,4)<br/>g=8 f=10"]
    n23 --> n13["(1,3)<br/>g=8 f=12"]
    n24 --> n34["(3,4)<br/>g=9 f=10"]
    n24 --> n14["(1,4)<br/>g=9 f=12"]
    n34 --> n44["(4,4) goal<br/>g=10 f=10"]
    classDef path fill:#c8f7c5,stroke:#1e8e3e,color:#111,stroke-width:2px
    classDef dead fill:#ffe0b2,stroke:#e65100,color:#111
    classDef open fill:#fff9c4,stroke:#999,color:#111
    class n00,n10,n20,n30,n31,n32,n22,n23,n24,n34,n44 path
    class n40,n41,n42 dead
    class n12,n13,n14 open
```

### What Should We Learn from This Table?

1. **$f$ never decreases.** The $f$ order of the expanded nodes: 8,8,8,8,8,8,8,8,8 ← 10,10,10,10,10. (Thanks to the consistency of the heuristic)
2. **The jump from 8 to 10 at step 8:** Manhattan said "the total cost is 8", but when the wall came into the way, $f$ reached $10$, which is in fact the true optimal cost. Before going to any node with $f=10$, A* finished **all** nodes with $f=8$; that is why it also visited the three cells at the bottom (4,0), (4,1), (4,2) (it was in vain, but it was necessary in order to be sure that there was no cheaper path there).
3. The beauty of how A* works: the three gray cells in the top row (and (1,2) to (1,4), which were only generated) were never expanded. UCS would have explored all of these.
4. **At the moment of stopping:** the goal node came out when $f=10$; the lowest $f$ in the queue. No other node with an $f$ less than 10 was left; that is, no cheaper path was possible.

---

## 6. Why Is A* Optimal? (An Intuitive Explanation)

### The Theorem (in plain language)
- If $h$ is **admissible**, A* (the tree version, or a version that reopens closed nodes when a better $g$ is found) finds the optimal path.
- If $h$ is **consistent**, the graph version of A* — the one given in the pseudocode of section 3, with a closed list and **without** reopening — finds the optimal path and expands each node **at most once**.

### Step-by-Step Argument

Suppose the cost of the optimal path is $C$ and the optimal path passes through nodes $p_i$.

**Step 1 —** On the optimal path there is always a node with $f \le C$ in the queue.

- Initially $S$ is in the queue and $f(S) = h(S) \le h^*(S) = C$ (admissibility).
- In general, every node $p_i$ on the optimal path that has the correct (optimal) $g$ in the queue satisfies this:
  $$f(p_i) = g(p_i) + h(p_i) \le g(p_i) + h^*(p_i) = C$$
  That is, "the cost so far + the underestimating guess of the remainder" cannot be greater than the optimal total cost.
- When a node on the optimal path is expanded, its successor comes into the queue; so the chain is not broken.

**Step 2 —** A* never expands a more expensive node before it.

- A* always picks the lowest $f$. As long as there is a node with $f \le C$ in the queue, a node with $f > C$ does not get its turn.

**Step 3 —** A more expensive goal is never removed earlier.

- Every non-optimal path to the goal has a cost greater than $C$; so when the goal enters the queue through that path, it has $f = g + 0 > C$ and it stays behind the nodes of the optimal path.
- Therefore the first time the goal is **removed**, its cost is $C$. For this reason we perform the goal test **when nodes leave the queue**, not when they enter.

```mermaid
flowchart LR
    A["h admissible ← f on the optimal path ≤ C"] --> B["the queue always contains a node with f ≤ C"]
    B --> C["no node with f > C is expanded before it"]
    C --> D["the goal with cost C is removed before any more expensive goal"]
    D --> E["A* is optimal ✅"]
```

### Why Is Consistency Needed?
Admissibility guarantees "optimality" in the tree version. But in the **graph** version, where we close nodes, a node may come out earlier through a **worse path** and be closed. The consistency condition guarantees that this does not happen:

- With consistency, $f$ does not decrease along a path (section 2.4); so the first time node $n$ comes out, its path $g(n)$ is optimal.
- Therefore closing the node and ignoring later versions is safe, and each node is expanded at most once.

### What Does an Inadmissible Heuristic Do?
The optimality guarantee is lost: the algorithm may consider the optimal path "expensive" and set it aside. This is exactly what we saw in example 4.1: $h(C)=6$ made $f(C)=9$, and we lost the path of cost 7 and were handed the path of cost 8.

| State of $h$ | Tree version | Graph version without reopening |
|---|---|---|
| Consistent (and admissible) | optimal ✅ | optimal ✅ |
| Admissible but not consistent | optimal ✅ | **no guarantee** (except with reopening) |
| Inadmissible | no guarantee ❌ | no guarantee ❌ |

> [!NOTE]
> Ordinary heuristics (Manhattan distance, straight-line distance) are both admissible and consistent; examples of "admissible but not consistent" are mostly theoretical and rarely occur in practice.

## 7. Properties of A* at a Glance

| Property | Status |
|---|---|
| Completeness | Yes, on a finite graph with positive edge costs |
| Optimality | Yes, with an admissible/consistent $h$ (depending on the version) |
| Time | Exponential worst case in depth; in practice it depends heavily on the quality of $h$ |
| Memory | Keeps all generated nodes; usually the main bottleneck |
| Note | With the same heuristic, any other optimal algorithm usually expands at least as many nodes (A* is "optimally efficient" in this sense; the details are in Russell & Norvig) |

| Algorithm | Queue ordered by | Optimal? (with the right condition on h) | Main difference |
|---|---|---|---|
| UCS | $g(n)$ | yes | uniform expansion, many nodes |
| Greedy | $h(n)$ | no | fast, with no guarantee |
| A\* | $g(n) + h(n)$ | yes, if $h$ is consistent (graph version) | a balance between the true cost and the estimate |



### Which Heuristic Is Better? (The Concept of "Dominance")
If we have two **admissible** heuristics h1 and h2 and $h_2(n) \ge h_1(n)$ for all nodes, we say that h2 **dominates** h1. A* with h2 never expands more nodes than A* with h1 (just as A* with h1 is better than UCS with $h=0$).

On our grid: Manhattan $\ge$ Euclidean (because the sum of the two sides ≥ the hypotenuse); so Manhattan is "more informed". The number of expansions was 14 for both, but the **order** of expansion is different (activity 2).

```mermaid
flowchart LR
    Z["h = 0<br/>(UCS)"] -->|less than| E["Euclidean"]
    E -->|less than| M["Manhattan"]
    M -->|less than| T["h* true cost<br/>(ideal)"]
    T -->|beyond that| X["inadmissible<br/>e.g. 2×Manhattan"]
```

> [!TIP]
> The golden rule of designing $h$: **as large as possible, but never larger than the true cost.**

---

## 8. Common Student Mistakes

| Mistake | Correct |
|---|---|
| "A* is always faster than Greedy." | Greedy usually expands fewer nodes; A* gives **optimality** instead. |
| Testing the goal while the goal is **generated** | Do the test when the node **leaves** the queue; otherwise you may accept an expensive path. |
| Forgetting to update $g$ when a cheaper path is found | Always check the condition `g_new < g[v]`. |
| Ordering the queue only by $h$ | The queue is ordered by $f = g + h$. |
| "A larger $h$ is always better" | Only up to the bound $h^*$; beyond that it is inadmissible and dangerous. |
| Confusing "generate" with "expand" | expand = leaving the queue; generate = entering the queue. |
| "If an optimal answer came out in one run, then $h$ is admissible." | Remember the $2\times$ Manhattan example; luck ≠ guarantee. |

---

## 9. Link to Biomedical Engineering

**Ambulance dispatch in a gridded city (teaching example):** the street map of many cities is approximately a grid; if the cost of every city block is assumed equal, the Manhattan distance is an admissible and consistent heuristic, and A* gives the shortest-distance route to the hospital and examines fewer nodes than UCS — that is, it responds quickly even on simple devices.

But if the criterion is **arrival time** (traffic, one-way streets), the same distance-based $h$ can no longer be used, unless the $h$ estimate also remains admissible with respect to time (for example, multiplying the straight-line distance by the maximum permitted speed). Choosing $h$ badly means losing the optimality guarantee, even if the output looks reasonable.

**A numerical example (hypothetical):** if the fastest possible time to cross one block is 0.5 minutes and 6 blocks remain to the hospital, then $h = 6 \times 0.5 = 3$ minutes is an admissible estimate; because the true time (with traffic lights and traffic) is never less than that. But if we compute $h$ with the "average speed" (for example, 1 minute per block ← 6 minutes), then on empty streets it overestimates and the optimality guarantee is lost.

---

## 10. Summary and Cheat Sheet

The method for solving A* by hand in 7 steps:

1. Draw a table with the columns "step, node removed $(g,h,f)$, nodes generated, queue".
2. Start: put $S$ in the queue with $g=0$ and $f=h(S)$.
3. At each step: take the node with the **lowest $f$** (ties: first in).
4. If it was already expanded, ignore it; if it is the goal, **stop**.
5. Examine the neighbors: g_new = g(u) + c. If it is **less** than the previous $g$, update it, add it to the queue (f = g_new + h) and record the parent.
6. Repeat until the goal comes out.
7. Reconstruct the path by following the parents from the goal to the start.

| Question | Short answer |
|---|---|
| What does A* minimize? | the estimate of the total cost $f=g+h$ |
| When is it UCS? | $h=0$ |
| What does optimality require? | $h$ admissible (tree) / consistent (graph) |
| When should we test the goal? | when it **leaves** the queue |
| The fastest way to check admissibility? | compare $h(n)$ with $h^*(n)$; wherever $h(n) > h^*(n)$, it is inadmissible |

---

## ✍️ Class Activity

### Activity 1: Manual Trace of A*
On the grid of the session, after expanding node (3,0), the newly queued nodes are as follows (duplicate versions of closed nodes remain in the queue but are ignored; the heuristic is Manhattan and the goal is $(4,4)$):

| Node in the queue | $g$ | $h$ | $f = g + h$ |
|---|---|---|---|
| (4,0) | 4 | 4 | 8 |
| (3,1) | 4 | 4 | 8 |

1. Which node is expanded next? If two nodes have equal $f$, our implementation decides by the order of entry into the queue.

2. After expanding the chosen node, compute $g$ and $h$ and $f$ for the new neighbors, and say which node is expanded after that.

3. The actual expansion order of the code is: `(0,0) (1,0) (2,0) (3,0) (4,0) (3,1) ...` — does your manual result agree with it?

<details>
<summary>Answer key for activity 1 (sample)</summary>

1. Both nodes have $f = 8$; based on the entry order, (4,0), which was added earlier during the expansion of (3,0), is expanded.

2. The new neighbors of (4,0): node (4,1) with $g = 5$ and $h = 3$ and $f = 8$. After that the queue contains (3,1) and (4,1), both of which have $f = 8$, and (3,1) is expanded because it entered earlier (and then (4,1)).

3. The complete actual order of the code: `(0,0) (1,0) (2,0) (3,0) (4,0) (3,1) (4,1) (3,2) (4,2) (2,2) (2,3) (2,4) (3,4) (4,4)`. The manual trace is consistent with it up to this point (see the table in section 5).

</details>

### Activity 2: The Effect of the Heuristic
1. In the table of section 7 the number of nodes expanded by A* with Manhattan and Euclidean is equal. Is their expansion order also the same? Check the code run and compare the result with the behavior of Greedy in session 7.

2. If we double all edge costs but keep the same $h$ function, does the optimal path change? What happens to the cost and to the number of expansions? And what if we also scale up $h$ by the same factor?

<details>
<summary>Answer key for activity 2 (sample)</summary>

1. The number of expansions is equal (both 14 nodes with cost 10), but **the expansion order is not the same** (the actual run of the code):

- Manhattan: `(0,0) (1,0) (2,0) (3,0) (4,0) (3,1) (4,1) (3,2) (4,2) (2,2) (2,3) (2,4) (3,4) (4,4)`
- Euclidean: `(0,0) (1,0) (2,0) (3,0) (3,1) (3,2) (4,0) (4,1) (4,2) (2,2) (2,3) (2,4) (3,4) (4,4)`

The reason: at node (3,0) the Euclidean estimate for the shortcut (3,1) is smaller ($f \approx 7.16$ versus $f = 8$ for (4,0)), so (3,1) and then (3,2) are expanded earlier; with Manhattan these two nodes both have $f = 8$ and the order of entry into the queue decides. Greedy has a completely different ordering (only $h$), so its behavior cannot be directly compared with A*.

2. With doubled costs and the same Manhattan, the optimal path is the same path and its cost becomes 20; UCS expands (approximately) an unchanged 20 nodes (a uniform scaling of $g$ does not change the queue order), but A* with the same $h$ this time expands 16 nodes: in $f = g + h$, $g$ has now doubled but $h$ has not, so the relative weight of $h$ is smaller and the search becomes less goal-directed. If we also scale up $h$ in the same proportion ($2h$), the number of expansions returns to 14 and the expansion order returns to the original state.

</details>

### Activity 3: Checking Admissibility and Consistency (the small graph of section 4)
1. For every edge of the small graph (in both directions) check the condition $h(n) \le c(n,n') + h(n')$. Is $h$ consistent?

2. Now check $h(C)=6$ (example 4.1): which condition (admissible or consistent) is violated, and on which edge?

<details>
<summary>Answer key for activity 3 (sample)</summary>

1. Checking the edges (both directions):

| Edge | $h(n) \le c + h(n')$ | $h(n') \le c + h(n)$ |
|---|---|---|
| S–A (1) | $5 \le 1+4$ ✅ (equal) | $4 \le 1+5$ ✅ |
| S–B (4) | $5 \le 4+2$ ✅ | $2 \le 4+5$ ✅ |
| S–E (2) | $5 \le 2+7$ ✅ | $7 \le 2+5$ ✅ (equal) |
| A–C (2) | $4 \le 2+2$ ✅ (equal) | $2 \le 2+4$ ✅ |
| A–D (5) | $4 \le 5+2$ ✅ | $2 \le 5+4$ ✅ |
| B–G (6) | $2 \le 6+0$ ✅ | $0 \le 6+2$ ✅ |
| C–G (4) | $2 \le 4+0$ ✅ | $0 \le 4+2$ ✅ |
| D–G (2) | $2 \le 2+0$ ✅ (equal) | $0 \le 2+2$ ✅ |

All of them hold; so $h$ is consistent (and therefore admissible).

2. With $h(C)=6$: admissibility is violated because $h(C)=6 > h^*(C)=4$. Consistency is violated on the edge **C–G**: $h(C)=6 \le 4 + h(G)=4$ does not hold ❌. (The edge A–C still holds: $6 \le 2+4$.)

</details>

---

## 💻 Accompanying Code File
The file `code/session_08_a_star.py` (standard library only) accompanies this session, and the handout has deliberately been written without code so that the focus stays on the concept:

```bash
python3 code/session_08_a_star.py
```

This script:
1. Builds the same graph as session 7.
2. Runs A* with the priority queue $f = g + h$, and UCS is the same function with $h = 0$.
3. Checks and prints the admissibility and consistency of the heuristics by computing $h^*$ (uniform-cost search from the goal).
4. Prints the optimal path, the cost, the number of expanded nodes and the expansion order, and compares the cost of A* with UCS.

> [!TIP]
> After running it, compare the printed "expansion order" with the 14-step table of section 5; they must be the same.

> [!NOTE]
> All the code in this course is educational and non-diagnostic; the hospital grid and the costs are fictitious.

## 📘 Glossary

| Term | Meaning |
|---|---|
| A\* Search | the A* algorithm; best-first search with $f = g + h$ |
| g(n) | the true cost from the start to node $n$ |
| h(n) | the heuristic; an estimate of the cost from $n$ to the goal |
| h*(n) | the true optimal cost from $n$ to the goal |
| f(n) | an estimate of the total cost of a path through $n$ |
| Heuristic | a heuristic; an informed guess / a rule of thumb |
| Admissible | $h(n) \le h^*(n)$ (it does not overestimate) |
| Consistent / Monotone | $h(n) \le c(n,n')+h(n')$ |
| Dominance | domination; h1 <= h2 with both admissible |
| Optimal | optimal; the lowest total cost |
| Expand / Generate | expand (leaving the queue) / generate (entering the queue) |
| Open list / Closed list | the open list (the queue) / the closed list (the expanded nodes) |
| Tie-breaking | the rule for breaking ties among equally valued nodes |
| Reopening | expanding a closed node again with a better $g$ |
| Manhattan / Euclidean | city-block distance (the sum of absolute differences) / straight-line distance |
| Priority Queue / heapq | a priority queue / the heap implementation in Python |

## ❓ Self-Assessment Questions
1. What does each of $g(n)$, $h(n)$ and $f(n)$ show, and which one is exact and which is an estimate?
2. Why is UCS a special case of A*?
3. If the heuristic is inadmissible, which guarantee of A* is lost? Explain with the $2 \times$ Manhattan example.
4. With a consistent heuristic, why is each node expanded at most once?
5. We have three nodes in the queue: X(g=3,h=7), Y(g=5,h=4), Z(g=1,h=10). Which one does UCS choose, which one Greedy, and which one A*?
6. Why do we perform the goal test when the node "leaves the queue"?
7. True or false: "If $h$ is consistent, it is certainly admissible as well." and "If $h$ is admissible, it is certainly consistent."

## 📝 Assignment
1. Run the code `code/session_08_a_star.py` and report the comparison table of UCS and A* (cost and number of expansions).
2. Add the cell (2,3) as `BLOCKED` and run it again. What is the new path and its cost? Does A* still obtain the same cost as UCS? Compare the number of expansions and analyze the result in a few sentences.
3. (By hand) Draw a table like the one in section 4 for the small graph, with the difference that $h(B) = 1$. Is the path found still optimal? Why?

## 📚 Suggested Reading
- Russell & Norvig (2016), chapter 3: the informed search section (A* and its properties)
- A review of session 7 for the admissible/consistent concepts
