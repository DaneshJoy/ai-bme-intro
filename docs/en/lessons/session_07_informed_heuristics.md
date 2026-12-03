# Informed Search and Heuristic Functions

> **Sources for this session:** Source 1 (Russell & Norvig, 2016), Source 11 (instructor's material)

> [!NOTE]
> **How should this handout be read?** Each section starts with a "simple intuition", then the formula comes, and at the end it has a **step-by-step example**. If you did not understand a formula, first follow the numerical example and then return to the formula. All numbers in this handout (tables, traces, and figures) have been checked by actually running the code on the same hospital grid.

---

## Session Objectives
By the end of this session the student can:
1. Explain the difference between uninformed search and informed search.
2. Compute two common heuristic functions — Manhattan distance and Euclidean distance — on a grid.
3. Check the admissibility and consistency of a heuristic function using the true cost $h^*(n)$.
4. Run Greedy Best-First Search and say why its output has no optimality guarantee.
5. Compute the true value of $h^*(n)$ with a reverse search from the goal (the UCS/Dijkstra idea).
6. Trace a Greedy run on paper and as an OPEN/CLOSED table.

## Road Map

```mermaid
flowchart LR
    S5["BFS and DFS"] --> S6["UCS and IDDFS"]
    S6 --> S7["heuristic function h and Greedy"]
    S7 --> S8["A* = g + h"]
```

## 0. Quick Review of Prerequisites
These terms come from previous sessions and are used a lot today:

| Term | Simple meaning | Example in this session |
|---|---|---|
| State | "where we are right now" | the cell $(3,0)$ |
| Successors | the places reachable with one move | from $(3,0)$ to $(2,0)$, $(4,0)$, $(3,1)$ |
| $g(n)$ | the **true** cost of the path from the start to $n$ (what we have paid so far) | $g(3,0)=3$ |
| OPEN (frontier) | nodes that have been discovered but not yet expanded | the waiting queue |
| CLOSED (expanded) | nodes we have already expanded | the "seen" set |
| Expand | we take a node out of OPEN and add its neighbors to OPEN | one "step" of the tables |
| parent | every node remembers which node discovered it; the path is reconstructed with it | $(4,2)$ is the parent of $(3,2)$ |

---

## 1. From Uninformed Search to Informed Search

### 1.1 An analogy
Imagine you are looking for the "operating room" in a large hospital:

- **Uninformed (BFS / UCS):** you see no signs. You have to look at all the rooms near you first, then the farther ones; like a wave that spreads from one point in all directions.
- **Informed (Greedy / A\*):** a guide sign says "the operating room is roughly this way". Now you first try the directions that look closer to the goal.

In sessions 5 and 6 we saw the BFS, DFS, and UCS algorithms. These algorithms only see the structure of the problem (the graph and the edge costs) and have no intuition about "which direction is closer to the goal". Informed search adds this intuition to the algorithm with a **heuristic function**.

A heuristic function $h(n)$ is a number that estimates the **cost of getting from node $n$ to the goal**:
- A small $h(n)$ means "it seems we are close to the goal".
- $h(n)$ is an estimate, not the true cost; we denote the minimum true cost by $h^*(n)$.

### 1.2 The difference between "paid cost" and "estimated cost"

```mermaid
flowchart LR
    S(("start")) -- "g(n): true cost, already paid" --> N(("n"))
    N -- "h(n): estimate, not paid yet" --> G(("goal"))
```

- We **know** $g(n)$ (because we have travelled the path).
- We **guess** $h(n)$ (because we have not travelled it yet).
- The true remaining cost is $h^*(n)$, which we usually do not know until the end of the search; that is why we need $h$.

### 1.3 By what measure is the priority queue ordered?

```mermaid
flowchart TB
    Q["By what measure is the priority queue ordered?"] --> U["Uninformed: g(n) or insertion order"]
    Q --> I["Informed: h(n), the estimated distance to the goal"]
    U --> U1["BFS and DFS and UCS in sessions 5 and 6"]
    I --> I1["Greedy in this session and A* in session 8"]
```

| Property | Uninformed search | Informed search |
|---|---|---|
| Extra knowledge | none | the function $h(n)$ |
| Examples | BFS, DFS, UCS | Greedy, A\* |
| Expansion direction | the same in all directions | guided toward the goal |
| Weak point | expands many nodes | everything depends on the quality of $h$ |

To see the big picture, this table lays out "on what basis each algorithm selects the next node":

| Algorithm | Selection key from OPEN | Is it optimal? |
|---|---|---|
| BFS | the oldest node (FIFO queue) | only when all costs are equal |
| DFS | the newest node (stack) | no |
| UCS | the smallest $g(n)$ | yes |
| **Greedy** | **the smallest $h(n)$** | **no** |
| A\* (next session) | the smallest $g(n)+h(n)$ | yes, if $h$ is admissible (and for graph search: consistent) |

> [!NOTE]
> The word "heuristic" means a rule of thumb. The function $h$ can be wrong; the important question is to know **when we can trust its estimate**. The answer comes in section 4.

---

## 2. Sample Problem: Hospital Corridors
Throughout this session we work on a 5×5 map. This map is fictitious and pedagogical.

<div dir="ltr" align="center">

<table style="border-collapse:collapse;margin:auto"><tr><th></th><th style="font-size:12px;color:#666">c0</th><th style="font-size:12px;color:#666">c1</th><th style="font-size:12px;color:#666">c2</th><th style="font-size:12px;color:#666">c3</th><th style="font-size:12px;color:#666">c4</th></tr><tr><th style="font-size:12px;color:#666">r0</th><td style="background:#7cc4ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>🚑 S</b><br><small style="opacity:.75">(0,0)</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(0,2)</small></td><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(0,3)</small></td><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(0,4)</small></td></tr><tr><th style="font-size:12px;color:#666">r1</th><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(1,0)</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(1,2)</small></td><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(1,3)</small></td><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(1,4)</small></td></tr><tr><th style="font-size:12px;color:#666">r2</th><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(2,0)</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(2,2)</small></td><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(2,3)</small></td><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(2,4)</small></td></tr><tr><th style="font-size:12px;color:#666">r3</th><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(3,0)</small></td><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(3,1)</small></td><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(3,2)</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(3,4)</small></td></tr><tr><th style="font-size:12px;color:#666">r4</th><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(4,0)</small></td><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(4,1)</small></td><td style="background:#fafafa;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">·<br><small style="opacity:.75">(4,2)</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#8be28b;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>🏥 G</b><br><small style="opacity:.75">(4,4)</small></td></tr></table>

<p align="center"><i>Problem map: ■ closed corridor, 🚑 emergency department (start), 🏥 operating room (goal). Coordinates (row, column)</i></p>

</div>

**Problem rules:**
- Movement is **four-directional** only: up, down, left, right (diagonals are not allowed).
- Every move has **cost 1**.
- Closed cells: $(0,1)$, $(1,1)$, $(2,1)$ (the three cells of column 1) and $(3,3)$, $(4,3)$.
- Start: the emergency department at $(0,0)$; goal: the operating room at $(4,4)$.

> [!IMPORTANT]
> **Coordinate convention:** in this handout (and in the course code), $(x, y)$ means **(row number from the top, column number from the left)**. So $(4,0)$ means row 4 and column 0 (the bottom-left corner). Rows are numbered from the top; "down" means increasing the row.

**Neighbor order (for breaking ties):** we always examine the neighbors in this order (the same order as the `neighbors` function in the course code): **down, up, right, left**. When two nodes in OPEN have equal priority, the one that **entered OPEN earlier** is chosen (FIFO). These two rules fully determine the Greedy output; in section 5.6 we see how important they are.

---

## 3. Heuristic Functions: Manhattan and Euclidean Distance

### 3.1 Intuition
- **Manhattan:** the distance a **taxi** travels in a city with grid-like streets: only horizontal and vertical.
- **Euclidean:** the **straight-line** distance, like a bird flying.

On grids with four-directional movement (such as hospital corridors or city streets), the two common estimates are:

$$h_M(n) = |x_n - x_g| + |y_n - y_g|$$

$$h_E(n) = \sqrt{(x_n - x_g)^2 + (y_n - y_g)^2}$$

where:
<div dir="ltr" align="right">
$(x_n, y_n)$ : coordinates of node $n$
$(x_g, y_g)$ : coordinates of the goal
</div>

### 3.2 Step-by-step numerical example
The goal, the operating room, is at $(4, 4)$.

**a) The emergency department at $(0, 0)$:**

<div dir="ltr">

- $h_M = |0-4| + |0-4| = 4 + 4 = 8$
- $h_E = \sqrt{4^2 + 4^2} = \sqrt{32} \approx 5.66$

</div>

Euclidean distance is always less than or equal to Manhattan distance, because the straight line is the shortest way. But actual movement on this grid is four-directional, so Manhattan gives a truer picture of the minimum movement needed.

### 3.3 The value of $h$ in all cells

<div dir="ltr" align="center">

<table style="border-collapse:collapse;margin:auto"><tr><th></th><th style="font-size:12px;color:#666">c0</th><th style="font-size:12px;color:#666">c1</th><th style="font-size:12px;color:#666">c2</th><th style="font-size:12px;color:#666">c3</th><th style="font-size:12px;color:#666">c4</th></tr><tr><th style="font-size:12px;color:#666">r0</th><td style="background:#7cc4ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>8</b></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>6</b></td><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>5</b></td><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4</b></td></tr><tr><th style="font-size:12px;color:#666">r1</th><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>7</b></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>5</b></td><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4</b></td><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>3</b></td></tr><tr><th style="font-size:12px;color:#666">r2</th><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>6</b></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4</b></td><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>3</b></td><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>2</b></td></tr><tr><th style="font-size:12px;color:#666">r3</th><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>5</b></td><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4</b></td><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>3</b></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>1</b></td></tr><tr><th style="font-size:12px;color:#666">r4</th><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4</b></td><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>3</b></td><td style="background:#fff6d6;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>2</b></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#8be28b;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>0</b></td></tr></table>

<div dir="ltr" align="center">
<p align="center"><i>The value of h<sub>M</sub> in each cell (closed corridors are ignored)</i></p>
</div>

</div>

<div dir="ltr" align="center">

<table style="border-collapse:collapse;margin:auto"><tr><th></th><th style="font-size:12px;color:#666">c0</th><th style="font-size:12px;color:#666">c1</th><th style="font-size:12px;color:#666">c2</th><th style="font-size:12px;color:#666">c3</th><th style="font-size:12px;color:#666">c4</th></tr><tr><th style="font-size:12px;color:#666">r0</th><td style="background:#7cc4ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>5.66</b></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4.47</b></td><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4.12</b></td><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4.00</b></td></tr><tr><th style="font-size:12px;color:#666">r1</th><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>5.00</b></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>3.61</b></td><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>3.16</b></td><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>3.00</b></td></tr><tr><th style="font-size:12px;color:#666">r2</th><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4.47</b></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>2.83</b></td><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>2.24</b></td><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>2.00</b></td></tr><tr><th style="font-size:12px;color:#666">r3</th><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4.12</b></td><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>3.16</b></td><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>2.24</b></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>1.00</b></td></tr><tr><th style="font-size:12px;color:#666">r4</th><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4.00</b></td><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>3.00</b></td><td style="background:#e3f0ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>2.00</b></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#8be28b;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>0.00</b></td></tr></table>

<div dir="ltr" align="center">
<p align="center"><i>The value of h<sub>E</sub> in each cell</i></p>
</div>

</div>

> [!TIP]
> Note that these two functions **do not see the closed corridors**; they only use the coordinates of the cell and of the goal. This same "color blindness to walls" is both the source of their speed ($O(1)$ computation) and the source of their error.

### 3.4 Which one to use, and when?

| Type of movement | Suitable heuristic | Explanation |
|:---|:---|:---|
| 4 directions (up/down/left/right), cost 1 | Manhattan | the most precise simple and admissible estimate |
| Free movement in any direction (open space, cost = length) | Euclidean | the straight line is the shortest |
| 8 directions with diagonal cost 1 | Chebyshev | *Extra fact:* $\max(\lvert\Delta x\rvert,\lvert\Delta y\rvert)$ |

> [!WARNING]
> Manhattan is **admissible** only when we truly have no diagonal movement. If diagonal movement is possible in an environment (for example 8-directional), Manhattan can overestimate and is no longer reliable.

### 3.5 An idea for building a heuristic: "problem simplification" (Relaxation)
Where do we get a good heuristic from? A common method: **remove one rule of the problem and solve the simplified problem.**

```mermaid
flowchart LR
    P["Original problem: grid with closed corridors"] -- "remove one rule: ignore the walls" --> R["Simplified problem: free grid"]
    R -- "fast solution by formula" --> H["the optimal cost of the simplified problem = h(n)"]
    H -- "removing a rule decreases the cost, it does not increase it" --> A["h is admissible"]
```

- Manhattan = the optimal cost of this same problem **without the walls**. Because a wall only makes the path harder:
    <div dir="ltr" align="right">
    $h_M \le h^*$
    </div>
- This idea also works in later sessions for problems such as the 8-puzzle.

### 3.6 Two extreme cases
- $0=h(n)$ for all nodes: we have no information. It turns into UCS.
- $h^*(n)=h(n)$: a **perfect** heuristic; the algorithm goes straight toward the goal.

Every real heuristic is somewhere between these two. The closer $h$ is to $h^*(n)$ (and the less it exceeds it), the better.

---

## 4. Admissible and Consistent Heuristics

There are two important properties for trusting a heuristic function:

**Admissibility:** the heuristic never overestimates:

$$h(n) \le h^*(n)$$

**Consistency:** for every edge from $n$ to the neighbor $n'$ with cost $c(n, n')$:

$$h(n) \le c(n, n') + h(n')$$

That is, the estimate $h$ must not drop by more than "the cost of one step toward the neighbor + the estimate of that same neighbor" (the triangle condition). Every consistent heuristic (with $h(goal)=0$) is also admissible, but the converse is not always true.

> Note:
>
> $h(n)$: is the estimate of the remaining cost to the goal.
> $c(n,n')$: is the true cost of moving between two nodes (of the h*(n) type).

### 4.1 Simple intuition
- **Admissible** = "an optimistic friend". He never says the way is **more** than reality; he may say "5 minutes" and it actually becomes 10, but he never says "20 minutes" when 10 is enough.
- **Consistent** = "the optimistic friend's estimates are **compatible with each other**". If he says it is 8 minutes from A to the goal, then from A's neighbor, which is one minute further along, he must not suddenly say 3 minutes; at each step the estimate can decrease by at most the cost of that same step.

```mermaid
flowchart LR
    N(("n")) -- "edge cost c(n, n′)" --> M(("n′"))
    M -- "h(n′)" --> G(("goal"))
    N -. "h(n)" .-> G
```

The consistency condition says "the estimated direct route $h(n)$ must not be longer than the route that detours through $n'$"; exactly like the triangle inequality.

**Why does consistency ⟹ admissibility? (simple proof).** If the following path is the best path:

<div dir="ltr" align="center">
$$n \to n_1 \to n_2 \to \dots \to goal$$
</div>

with the consistency condition we have:

<div dir="ltr" align="center">
$$h(n) \le c_1 + h(n_1) \le c_1 + c_2 + h(n_2) \le \dots \le c_1 + c_2 + \dots + c_k + h(goal) = h^*(n)$$
</div>

Since h(goal)=0, being consistent implies being admissible.

### 4.2 New algorithm 1: computing $h^*(n)$ with a reverse search
To check admissibility we must have $h^*(n)$ (the true cost). Method: **start from the goal itself and go backwards.**

- Because the corridors are bidirectional, the distance "from n to the goal" equals "from the goal to n".
- A UCS/Dijkstra search from the goal gives the distance of **all** nodes to the goal at once.
- Because here all costs are 1, Dijkstra is the same as BFS and the search proceeds "wave by wave".

**Algorithm steps:**
1. Put the goal in the queue (h*(goal)=0).
2. Take node $u$ out of the queue; record each unseen neighbor $v$ with h*(v)=h*(u)+1 and put it in the queue.
3. Repeat until the queue is empty.

**Step-by-step run (the first few steps):**

<div dir="ltr">

| Step | Popped node | New neighbors and the value of $h^*$ | Explanation |
|---|:-:|:--|--:|
| 1 | $(4,4)$ | $(3,4)=1$ | cell (4,3) is closed; there is only one way into the goal |
| 2 | $(3,4)$ | $(2,4)=2$ | cell (3,3) is closed |
| 3 | $(2,4)$ | $(1,4)=3$, $(2,3)=3$ | |
| 4 | $(1,4)$ | $(0,4)=4$, $(1,3)=4$ | |
| 5 | $(2,3)$ | $(2,2)=4$ | cell (1,3) was already seen; cell (3,3) is closed |
| ... | ... | ... | the same process until all 20 open cells are filled |

</div>

**The full result as a "wave":**

<div dir="ltr">

| Wave (value of $h^*$) | Nodes |
|--:|--:|
| 0 | $(4,4)$ |
| 1 | $(3,4)$ |
| 2 | $(2,4)$ |
| 3 | $(1,4)$, $(2,3)$ |
| 4 | $(0,4)$, $(1,3)$, $(2,2)$ |
| 5 | $(0,3)$, $(1,2)$, $(3,2)$ |
| 6 | $(0,2)$, $(3,1)$, $(4,2)$ |
| 7 | $(3,0)$, $(4,1)$ |
| 8 | $(2,0)$, $(4,0)$ |
| 9 | $(1,0)$ |
| 10 | $(0,0)$ |

</div>

<div dir="ltr" align="center">

<table style="border-collapse:collapse;margin:auto"><tr><th></th><th style="font-size:12px;color:#666">c0</th><th style="font-size:12px;color:#666">c1</th><th style="font-size:12px;color:#666">c2</th><th style="font-size:12px;color:#666">c3</th><th style="font-size:12px;color:#666">c4</th></tr><tr><th style="font-size:12px;color:#666">r0</th><td style="background:#7cc4ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>10</b></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:rgb(181,184,151);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>6</b></td><td style="background:rgb(190,195,165);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>5</b></td><td style="background:rgb(199,206,179);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4</b></td></tr><tr><th style="font-size:12px;color:#666">r1</th><td style="background:rgb(154,151,109);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>9</b></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:rgb(190,195,165);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>5</b></td><td style="background:rgb(199,206,179);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4</b></td><td style="background:rgb(208,217,193);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>3</b></td></tr><tr><th style="font-size:12px;color:#666">r2</th><td style="background:rgb(163,162,123);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>8</b></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:rgb(199,206,179);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4</b></td><td style="background:rgb(208,217,193);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>3</b></td><td style="background:rgb(217,228,207);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>2</b></td></tr><tr><th style="font-size:12px;color:#666">r3</th><td style="background:rgb(172,173,137);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>7</b></td><td style="background:rgb(181,184,151);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>6</b></td><td style="background:rgb(190,195,165);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>5</b></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:rgb(226,239,221);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>1</b></td></tr><tr><th style="font-size:12px;color:#666">r4</th><td style="background:rgb(163,162,123);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>8</b></td><td style="background:rgb(172,173,137);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>7</b></td><td style="background:rgb(181,184,151);color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>6</b></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#8be28b;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>0</b></td></tr></table>

<p align="center"><i>The true value of h*(n): the darker, the farther from the goal (with closed corridors)</i></p>

</div>

### 4.3 Comparing $h$ and $h^*$: what do the walls do?

<div dir="ltr" align="center">

<table style="border-collapse:collapse;margin:auto"><tr><th></th><th style="font-size:12px;color:#666">c0</th><th style="font-size:12px;color:#666">c1</th><th style="font-size:12px;color:#666">c2</th><th style="font-size:12px;color:#666">c3</th><th style="font-size:12px;color:#666">c4</th></tr><tr><th style="font-size:12px;color:#666">r0</th><td style="background:#ffd48a;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>2</b><br><small style="opacity:.75">10−8</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#e8f7e8;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>0</b><br><small style="opacity:.75">6−6</small></td><td style="background:#e8f7e8;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>0</b><br><small style="opacity:.75">5−5</small></td><td style="background:#e8f7e8;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>0</b><br><small style="opacity:.75">4−4</small></td></tr><tr><th style="font-size:12px;color:#666">r1</th><td style="background:#ffd48a;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>2</b><br><small style="opacity:.75">9−7</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#e8f7e8;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>0</b><br><small style="opacity:.75">5−5</small></td><td style="background:#e8f7e8;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>0</b><br><small style="opacity:.75">4−4</small></td><td style="background:#e8f7e8;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>0</b><br><small style="opacity:.75">3−3</small></td></tr><tr><th style="font-size:12px;color:#666">r2</th><td style="background:#ffd48a;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>2</b><br><small style="opacity:.75">8−6</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#e8f7e8;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>0</b><br><small style="opacity:.75">4−4</small></td><td style="background:#e8f7e8;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>0</b><br><small style="opacity:.75">3−3</small></td><td style="background:#e8f7e8;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>0</b><br><small style="opacity:.75">2−2</small></td></tr><tr><th style="font-size:12px;color:#666">r3</th><td style="background:#ffd48a;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>2</b><br><small style="opacity:.75">7−5</small></td><td style="background:#ffd48a;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>2</b><br><small style="opacity:.75">6−4</small></td><td style="background:#ffd48a;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>2</b><br><small style="opacity:.75">5−3</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#e8f7e8;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>0</b><br><small style="opacity:.75">1−1</small></td></tr><tr><th style="font-size:12px;color:#666">r4</th><td style="background:#ff9f7a;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4</b><br><small style="opacity:.75">8−4</small></td><td style="background:#ff9f7a;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4</b><br><small style="opacity:.75">7−3</small></td><td style="background:#ff9f7a;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4</b><br><small style="opacity:.75">6−2</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#e8f7e8;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>0</b><br><small style="opacity:.75">0−0</small></td></tr></table>

<p align="center"><i> h*(n) − h<sub>M</sub>(n) : green = exact estimate; the more orange, the more optimistic the estimate</i></p>

</div>

- The number 0: Manhattan is exact
- The number 2 in column 0: the wall in column 1 has made the path 2 units longer, but Manhattan does not see it. The number 2 at $(3,1)$ and $(3,2)$ is also because of the wall $(3,3)$ (one must go up and around).
- The number 4 in row 4 (columns 0 to 2): there the walls $(3,3)$ and $(4,3)$ are the obstacles and one must go back up and around.

The code of this session, on the hospital-corridor grid, computes $h^*(n)$ with the same UCS idea of session 6 (Dijkstra from the goal side) and runs the admissibility and consistency test for every node. Part of the real output:

<div dir="ltr">

| Node | $h^*$ | $h_M$ | $h_E$ | $2h_M$ | 2M / E / M admissible? |
|--:|--:|--:|--:|--:|:-:|
| (0,0) | 10 | 8 | 5.66 | 16 | yes / yes / no |
| (2,0) | 8 | 6 | 4.47 | 12 | yes / yes / no |
| (3,0) | 7 | 5 | 4.12 | 10 | yes / yes / no |
| (3,2) | 5 | 3 | 2.24 | 6 | yes / yes / no |
| (4,0) | 8 | 4 | 4 | 8 | yes / yes / yes |
| (4,2) | 6 | 2 | 2 | 4 | yes / yes / yes |

</div>

Summary of the test over all 20 open cells: $h_M$ and $h_E$ are admissible in **all 20 cells**; but $2h_M$ is admissible in only **4 cells**:

<div dir="ltr" align="center">

 $(4,0)$, $(4,1)$, $(4,2)$ and $(4,4)$

</div>

Important observation:
1. 2hM is not admissible at most nodes (for example 16 > 10 at the start), but it is admissible at (4,0) yet inconsistent: look at the neighbor (4,1), where h(4,1) = 6 and 8 > 1 + 6. So admissibility and consistency are two independent conditions.

### 4.4 Step-by-step check of consistency

<div dir="ltr">

**Manhattan on edge $(3,0) \to (3,1)$:**	$h_M(3,0)=5$	and	 $h_M(3,1)=4$	and	 $c=1$	 *➔* 	$5 \le 1 + 4 = 5$ **✓**(Equal)

**Euclidean on edge $(3,0) \to (3,1)$:**	$4.12 \le 1 + 3.16 = 4.16$ **✓** (Only a little difference!)

**$2h_M$ on edge $(4,0) \to (4,1)$:**	$h(4,0)=8$	and	$h(4,1)=6$	*➔*	$8 \le 1 + 6 = 7$ ✗ (Not Consistent)

</div>

> [!TIP]
> **Shortcut:** when all costs are 1, Manhattan changes by exactly 1 unit with each step (either 1 less or 1 more). So always $h(n)\le 1+h(n')$ and Manhattan is **consistent** on this grid. For Euclidean the triangle inequality also suffices: a step has length 1 and the straight-line distance does not change by more than 1 with one step. (In this grid, both have been tested in all 20 cells and on all edges.)

### 4.5 Admissible and consistent are two "independent" but related conditions

<div dir="ltr" align="center">

```mermaid
flowchart TB
    subgraph ALL["All heuristic functions"]
        subgraph ADM["Admissible: h ≤ h*"]
            CON["Consistent: h(n) ≤ c + h(n′)"]
        end
    end
```

**Consistent** ⟹ **Admissible**.

</div>

### 4.6 A checklist for testing a heuristic

<div dir="ltr" align="center">

```mermaid
flowchart TD
    A["A function h is given"] --> B["Compute h* of all nodes with a reverse search from the goal"]
    B --> C{"Is h(n) ≤ h*(n) for all nodes?"}
    C -- no --> D["Not admissible: it overestimates"]
    C -- yes --> E["Admissible"]
    E --> F{"Is h(n) ≤ c(n, n′) + h(n′) for all edges?"}
    F -- yes --> G["It is consistent as well"]
    F -- no --> H["Admissible but inconsistent"]
```

</div>

**Why does it matter?**

- Admissibility is the condition that guarantees optimality in A\* (session 8).
- Consistency makes every node in A\* be expanded at most once.

> [!IMPORTANT]
> An overestimating heuristic is dangerous because it steers the algorithm away from good paths. In session 8 we see that with a non-admissible $h$, the optimality guarantee of A\* is lost.

### 4.7 Common mistakes
- **"A larger $h$ is always better."** No; it may lead to overestimation and a violation of consistency.
- **"If $h$ is admissible, Greedy becomes optimal."** No! See section 5.
- **Swapping row and column** ✗; always (column, row).
- **Forgetting the tie-breaking rule (the rule for choosing among nodes with equal costs)** in manual tracing; the Greedy result is sensitive to it.

---

## 5. Greedy Best-First Search

### 5.1 The idea
The idea is simple: always expand the node that has the smaller $h(n)$. The priority queue is ordered only by $h(n)$; $g(n)$ (the cost so far) plays no role in the choice.

Analogy: a traveler who **only looks at the "X km to the goal" sign** and never looks at the odometer (the cost paid so far).

### 5.2 Pseudocode and diagram

```
GREEDY(start, goal, h):
    OPEN ← Priority Queue (priority = h)
    OPEN.insert(start)
    parent[start] ← None
    while OPEN is not empty:
        n ← node with the lowest h value in OPEN
        mark n as EXPANDED
        if n == goal:
            return reconstruct_path(parent, goal)
        for each neighbor m of n:
            if m has not been visited:
                parent[m] ← n
                OPEN.insert(m, priority = h(m))
    return FAILURE
```

```mermaid
flowchart TD
    A["Start: insert start into OPEN with priority h(start)"] --> B{"Is OPEN empty?"}
    B -- yes --> F["Failure: no path exists"]
    B -- no --> C["Remove from OPEN the node n with the smallest h"]
    C --> D{"Is n the goal?"}
    D -- yes --> S["Success: reconstruct the path from parent"]
    D -- no --> E["Expand n: for each new neighbor m, record parent and h(m), and add m to OPEN"]
    E --> B
```

> [!NOTE]
> Two small but important points: (1) each node receives a parent **only the first time** it is discovered, and afterwards its parent does not change; (2) Greedy never "regrets" and never improves a previous path. This second point is visible in the examples below.

### 5.3 Step-by-step example 1: a small graph (why does $g$ matter?)
We have four nodes. The numbers on the edges are costs, and $h$ is written inside the nodes.

```mermaid
flowchart LR
    S(("S<br/>h=4")) -- "5" --> A(("A<br/>h=1"))
    S -- "2" --> B(("B<br/>h=3"))
    A -- "5" --> G(("G<br/>h=0"))
    B -- "3" --> G
```

**Is $h$ admissible?** 

<div dir="ltr" align="center">

$$h(S)=4\leq5=h^*(S),\quad h(A)=1\leq5=h^*(A),\quad h(B)=3\leq3=h^*(B)\Rightarrow \text{Admissible}$$

</div>

✓ It is admissible (and also consistent).

**Running Greedy:**

<div dir="ltr">

| Step | Expanded | New neighbors (h) | OPEN |
|---|---|---|---|
| 1 | $S$ | $A(1)$, $B(3)$ | $A:1$ , $B:3$ |
| 2 | $A$ (the smallest $h$) | $G(0)$ | $G:0$ , $B:3$ |
| 3 | $G$ | goal! | — |

</div>

Greedy path: $G \to A \to S$ with cost $5+5=10$.
Optimal path: $G \to B \to S$ with cost $2+3=5$.

**Lesson:** Greedy only saw the small number $h(A)=1$ and ignored the heavy cost of the edge $A\to S$ (5 units). The heuristic was **admissible and consistent** and the result was still not optimal.

### 5.4 Step-by-step example 2: Greedy with Manhattan on the hospital grid
Rules: neighbor order down, up, right, left; tie rule: FIFO.

<div dir="ltr">

| Step | Expanded node | $h_M$ | New neighbors | OPEN after the step (sorted by $h$) |
|:-:|:-:|:-:|:--|:--|
| 1 | $(0,0)$ | 8 | $(1,0)=7$ | $(1,0){:}7$ |
| 2 | $(1,0)$ | 7 | $(2,0)=6$ | $(2,0){:}6$ |
| 3 | $(2,0)$ | 6 | $(3,0)=5$ | $(3,0){:}5$ |
| 4 | $(3,0)$ | 5 | $(4,0)=4$ , $(3,1)=4$ | $(4,0){:}4$ , $(3,1){:}4$ ← **tie!** |
| 5 | $(4,0)$ | 4 | $(4,1)=3$ | $(4,1){:}3$ , $(3,1){:}4$ |
| 6 | $(4,1)$ | 3 | $(4,2)=2$ | $(4,2){:}2$ , $(3,1){:}4$ |
| 7 | $(4,2)$ | 2 | $(3,2)=3$ | $(3,2){:}3$ , $(3,1){:}4$ |
| 8 | $(3,2)$ | 3 | $(2,2)=4$ | $(3,1){:}4$ , $(2,2){:}4$ |
| 9 | $(3,1)$ | 4 | — (all seen or closed) | $(2,2){:}4$ |
| 10 | $(2,2)$ | 4 | $(1,2)=5$ , $(2,3)=3$ | $(2,3){:}3$ , $(1,2){:}5$ |
| 11 | $(2,3)$ | 3 | $(1,3)=4$ , $(2,4)=2$ | $(2,4){:}2$ , $(1,3){:}4$ , $(1,2){:}5$ |
| 12 | $(2,4)$ | 2 | $(3,4)=1$ , $(1,4)=3$ | $(3,4){:}1$ , $(1,4){:}3$ , $(1,3){:}4$ , $(1,2){:}5$ |
| 13 | $(3,4)$ | 1 | $(4,4)=0$ | $(4,4){:}0$ , … |
| 14 | $(4,4)$ | 0 | — | **goal!** |

</div>

<div dir="ltr" align="center">


<table style="border-collapse:collapse;margin:auto"><tr><th></th><th style="font-size:12px;color:#666">c0</th><th style="font-size:12px;color:#666">c1</th><th style="font-size:12px;color:#666">c2</th><th style="font-size:12px;color:#666">c3</th><th style="font-size:12px;color:#666">c4</th></tr><tr><th style="font-size:12px;color:#666">r0</th><td style="background:#7cc4ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>1</b><br><small style="opacity:.75">h=8</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#fff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"></td><td style="background:#fff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"></td><td style="background:#fff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"></td></tr><tr><th style="font-size:12px;color:#666">r1</th><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>2</b><br><small style="opacity:.75">h=7</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#e6e6e6;color:#555;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">?<br><small style="opacity:.75">h=5</small></td><td style="background:#e6e6e6;color:#555;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">?<br><small style="opacity:.75">h=4</small></td><td style="background:#e6e6e6;color:#555;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">?<br><small style="opacity:.75">h=3</small></td></tr><tr><th style="font-size:12px;color:#666">r2</th><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>3</b><br><small style="opacity:.75">h=6</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>10</b><br><small style="opacity:.75">h=4</small></td><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>11</b><br><small style="opacity:.75">h=3</small></td><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>12</b><br><small style="opacity:.75">h=2</small></td></tr><tr><th style="font-size:12px;color:#666">r3</th><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4</b><br><small style="opacity:.75">h=5</small></td><td style="background:#f4a3a3;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>9</b><br><small style="opacity:.75">h=4<br>dead end</small></td><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>8</b><br><small style="opacity:.75">h=3</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>13</b><br><small style="opacity:.75">h=1</small></td></tr><tr><th style="font-size:12px;color:#666">r4</th><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>5</b><br><small style="opacity:.75">h=4</small></td><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>6</b><br><small style="opacity:.75">h=3</small></td><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>7</b><br><small style="opacity:.75">h=2</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#8be28b;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>14</b><br><small style="opacity:.75">h=0</small></td></tr></table>
</div>

<div dir="ltr" align="center">
<p align="center"><i>Greedy with Manhattan: the large number = expansion order. 🟨 final path (cost 12), 🟥 expanded but outside the path, gray = left in OPEN</i></p>
</div>

**Analysis of the critical point (step 4):** two neighbors have $h = 4$; the queue uses insertion order, and $(0,4)$ is chosen.

```mermaid
flowchart TD
    N["(3,0) being expanded, h=5"] --> A["(4,0): h=4"]
    N --> B["(3,1): h=4"]
    A -- "entered OPEN earlier → is chosen" --> X["the lower route: (4,1), (4,2), (3,2) ← 12-move path"]
    B -- "a direct shortcut to (3,2) ← 10-move path" --> Y["seen later"]
```

Then, greedily, it is forced to come back up again from $(2,4)$ and find a 12-move path, while the shortcut $(1,3)$ would have given a 10-move path. In step 9 the node $(1,3)$ is finally expanded, but $(2,3)$ has already been discovered from $(2,4)$ and its parent does not change. That is why the shortcut is never used.

### 5.5 Step-by-step example 3: Greedy with Euclidean

<div dir="ltr">

| Step | Expanded node | $h_E$ | New neighbors | OPEN after the step |
|:-:|:-:|:-:|---|---|
| 1 | $(0,0)$ | 5.66 | $(1,0)=5.00$ | $(1,0){:}5.00$ |
| 2 | $(1,0)$ | 5.00 | $(2,0)=4.47$ | $(2,0){:}4.47$ |
| 3 | $(2,0)$ | 4.47 | $(3,0)=4.12$ | $(3,0){:}4.12$ |
| 4 | $(3,0)$ | 4.12 | $(4,0)=4.00$ , $(3,1)=3.16$ | $(3,1){:}3.16$ , $(4,0){:}4.00$ ← **no tie** |
| 5 | $(3,1)$ | 3.16 | $(4,1)=3.00$ , $(3,2)=2.24$ | $(3,2){:}2.24$ , $(4,1){:}3.00$ , $(4,0){:}4.00$ |
| 6 | $(3,2)$ | 2.24 | $(4,2)=2.00$ , $(2,2)=2.83$ | $(4,2){:}2.00$ , $(2,2){:}2.83$ , … |
| 7 | $(4,2)$ | 2.00 | — (dead end) | $(2,2){:}2.83$ , $(4,1){:}3.00$ , $(4,0){:}4.00$ |
| 8 | $(2,2)$ | 2.83 | $(1,2)=3.61$ , $(2,3)=2.24$ | $(2,3){:}2.24$ , $(4,1){:}3.00$ , … |
| 9 | $(2,3)$ | 2.24 | $(1,3)=3.16$ , $(2,4)=2.00$ | $(2,4){:}2.00$ , $(4,1){:}3.00$ , … |
| 10 | $(2,4)$ | 2.00 | $(3,4)=1.00$ , $(1,4)=3.00$ | $(3,4){:}1.00$ , $(4,1){:}3.00$ , … |
| 11 | $(3,4)$ | 1.00 | $(4,4)=0$ | $(4,4){:}0$ , … |
| 12 | $(4,4)$ | 0 | — | **goal!** |

</div>

<div dir="ltr" align="center">


<table style="border-collapse:collapse;margin:auto"><tr><th></th><th style="font-size:12px;color:#666">c0</th><th style="font-size:12px;color:#666">c1</th><th style="font-size:12px;color:#666">c2</th><th style="font-size:12px;color:#666">c3</th><th style="font-size:12px;color:#666">c4</th></tr><tr><th style="font-size:12px;color:#666">r0</th><td style="background:#7cc4ff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>1</b><br><small style="opacity:.75">h=5.66</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#fff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"></td><td style="background:#fff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"></td><td style="background:#fff;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"></td></tr><tr><th style="font-size:12px;color:#666">r1</th><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>2</b><br><small style="opacity:.75">h=5</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#e6e6e6;color:#555;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">?<br><small style="opacity:.75">h=3.61</small></td><td style="background:#e6e6e6;color:#555;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">?<br><small style="opacity:.75">h=3.16</small></td><td style="background:#e6e6e6;color:#555;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">?<br><small style="opacity:.75">h=3</small></td></tr><tr><th style="font-size:12px;color:#666">r2</th><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>3</b><br><small style="opacity:.75">h=4.47</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>8</b><br><small style="opacity:.75">h=2.83</small></td><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>9</b><br><small style="opacity:.75">h=2.24</small></td><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>10</b><br><small style="opacity:.75">h=2</small></td></tr><tr><th style="font-size:12px;color:#666">r3</th><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>4</b><br><small style="opacity:.75">h=4.12</small></td><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>5</b><br><small style="opacity:.75">h=3.16</small></td><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>6</b><br><small style="opacity:.75">h=2.24</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#ffd166;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>11</b><br><small style="opacity:.75">h=1</small></td></tr><tr><th style="font-size:12px;color:#666">r4</th><td style="background:#e6e6e6;color:#555;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">?<br><small style="opacity:.75">h=4</small></td><td style="background:#e6e6e6;color:#555;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">?<br><small style="opacity:.75">h=3</small></td><td style="background:#f4a3a3;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>7</b><br><small style="opacity:.75">h=2<br>dead end</small></td><td style="background:#2b2b2b;color:#777;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px">■</td><td style="background:#8be28b;color:#111;border:1px solid #999;width:62px;height:54px;text-align:center;vertical-align:middle;font-size:15px"><b>12</b><br><small style="opacity:.75">h=0</small></td></tr></table>

</div>

<div dir="ltr" align="center">
<p align="center"><i>Greedy with Euclidean: twelve expansions and a path of cost 10</i></p>

</div>

In step 4, Euclidean prefers $(1,3)$ (because 3.16 is less than 4.00), and this is what makes the optimal path of 10 be found. This is **luck**, not more intelligence; if the walls had been somewhere else, Euclidean too could have gone wrong.

### 5.6 Comparison result and sensitivity to ties
The result of running this session's code on the hospital grid:

| Heuristic | Cost of the path found | Expanded nodes | Optimal? |
|---|---|---|---|
| Manhattan | 12 | 14 | no (the optimum is 10) |
| Euclidean | 10 | 12 | yes (by chance) |
| 2×Manhattan | 12 | 14 | no |



Two important points:
1. **Greedy only sees the "order" of $h$, not its magnitude.** Multiplying $h$ by a positive number does not change Greedy; but for A\* it ruins admissibility.
2. **Sensitivity to tie-breaking.** If we set the neighbor order to "right, down, up, left" (instead of the default order), the same Manhattan finds the path of 10 (with 14 expansions). That is, whether or not Greedy becomes optimal sometimes depends on an insignificant convention; this means there is no guarantee.

**Conclusion:** Greedy is fast and goal-directed but has no optimality guarantee — even when the heuristic is admissible. The reason: it ignores $g(n)$, and an expensive already-travelled path may remain hidden. The solution to this problem is combining $g$ and $h$ in the A\* algorithm, which is the topic of session 8.

### 5.7 Properties of Greedy

| Property | Status | Explanation |
|---|---|---|
| Optimality | ❌ | we saw it in this session |
| Completeness | ✅ in finite graphs with a record of "seen" nodes | without recording the seen nodes it can fall into a loop |
| Speed | usually very fast | when $h$ is good it expands few nodes |
| Worst case | like uninformed search (exponential) | when $h$ is misleading |
| Memory | high | it keeps the whole OPEN |

---

## 6. Preview of session 8: what happens when we add $g$?
If we change the queue key from $h(n)$ to $f(n)=g(n)+h(n)$, we have built A\*. On this same grid (with the same rules) the result is as follows:

| Algorithm | Path cost | Expanded nodes | Optimal? |
|---|---|---|---|
| UCS | 10 | 20 | yes |
| Greedy + Manhattan | 12 | 14 | no |
| Greedy + Euclidean | 10 | 12 | yes (by chance) |
| A\* + Manhattan | 10 | 14 | **yes (guaranteed)** |
| A\* + Euclidean | 10 | 14 | **yes (guaranteed)** |

```
expanded nodes (smaller = faster)          cost
UCS          ████████████████████ 20         10  optimal
A* + M       ██████████████       14         10  optimal
Greedy + M   ██████████████       14         12  NOT optimal
Greedy + E   ████████████         12         10  optimal (by luck)
```



---

## 🔬 Link to Biomedical Engineering
**Ambulance routing (a pedagogical example):** in ambulance dispatch systems, the city map is roughly grid-like, and the distance between the incident location and the hospital is a natural heuristic. A few points:
- **Euclidean distance (straight line)** is admissible on the real road network, because no real path is shorter than the straight line.
- **Manhattan distance** is admissible only when the streets really are four-directional with no diagonals; in cities with diagonal streets it can overestimate.
- Real obstacles (traffic, blocked streets, a closed hospital corridor) make $h^*$ larger than $h$; the bigger the difference, the less the search is guided (the same pattern of difference between the two distances as in section 4.3).
- If the cost criterion is **time** instead of distance, a distance-based heuristic is no longer necessarily a correct estimate of the cost. One admissible way: the straight-line distance divided by the **maximum possible speed** in the network.

**Another example:** service robots that carry medicine or laboratory samples through hospital corridors solve exactly this problem: the grid of corridors, the cost of movement, and a goal such as a ward or a laboratory.

> [!WARNING]
> This example is only for teaching the concept of a heuristic. A real ambulance dispatch system depends on up-to-date maps, permits, and emergency protocols.

---

## ✍️ Class Activity

### Activity 1: Discussion
In a hospital, which heuristic is more suitable: Manhattan or Euclidean? Relate your answer to "the type of movement allowed in the corridors".

<details>
<summary>Answer key for activity 1</summary>

If movement is possible only along mutually perpendicular corridors (grid-like), Manhattan is a truer estimate of the minimum movement; Euclidean distance assumes a diagonal route that does not exist in the corridor and gives a weaker (but still admissible) estimate. In open space (a hospital courtyard or wheelchair movement in the open) Euclidean is more meaningful.

</details>

### Activity 2: Greedy on the small graph
In the graph of section 5.3, assume $h(A)=4$ (instead of 1) and let the other values stay fixed. (a) Is $h$ still admissible? (b) What path does Greedy find? (c) What do you conclude from this result?

<details>
<summary>Answer key for activity 2</summary>

(a) $h^*(A)=5$ and $4 \le 5$, so it is admissible. (b) After expanding $S$, comparing $h(A)=4$ and $h(B)=3$ shows that $B$ is chosen; the path $G\to B\to S$ with cost 5, which is optimal. (c) Whether Greedy becomes optimal depends on the **luck of the $h$ values**, not on admissibility; there is no guarantee.

</details>

---

## 💻 Teaching Code
The file `code/session_07_informed_heuristics.py` (standard Python library only):

```bash
python3 code/session_07_informed_heuristics.py
```

This script:
1. Builds the 5×5 grid of hospital corridors with several closed corridors.
2. Defines three heuristics: `manhattan`, `euclidean`, and `manhattan_x2`.
3. Computes the true value $h^*(n)$ of every node with Dijkstra and prints the "admissibility/consistency" table for every node.
4. Runs greedy search with all three heuristics and compares the path cost and the number of expanded nodes.
5. Prints the order of node expansion in Greedy (for comparison with the trace tables of sections 5.4 and 5.5), and in "table 3" runs UCS and A\* as a preview of session 8 (the same numbers as section 6).

---

## 🧾 One-Page Summary

<div dir="ltr">

| Concept | One line |
|---|---|
| $h(n)$ | estimate of the remaining cost to the goal |
| $h^*(n)$ | the true remaining cost; with Dijkstra or a reverse level-order from the goal |
| Admissible | $h \le h^*$  never overestimate; |
| Consistent | $h(n) \le c + h(n')$ the triangle condition; consistent ⟹ admissible ;|
| Manhattan / Euclidean | for 4-directional / free movement $h_E \le h_M \le h^*$ |
| Greedy | queue key only $h$; fast but **non-optimal** |

</div>
---

## 📘 Glossary

<div dir="ltr">

| Term | Meaning |
|---|---|
| Informed Search | informed search |
| Heuristic Function | heuristic function |
| Admissible | admissible; $h(n) \le h^*(n)$ |
| Consistent | consistent; the triangle condition holds on every edge |
| Greedy Best-First Search | greedy best-first search |
| Manhattan / Euclidean Distance | Manhattan / Euclidean distance |
| Frontier / OPEN | the search frontier; discovered but unexpanded nodes |
| Expand | expanding a node |
| Tie-breaking | breaking a tie; choosing among nodes of equal priority |
| Relaxation | simplifying the problem to build a heuristic |
| Overestimate | overestimate; $h > h^*$ |
</div>

## ❓ Self-Test Questions
1. What is the main difference between informed and uninformed search? What role does $h(n)$ play, and is it a true cost?
2. Write the definition of admissibility. Why is an overestimating heuristic dangerous?
3. With the help of the table in section 5.6, explain why Greedy may give a non-optimal path even with an admissible heuristic.
4. How can a heuristic be admissible at a node but inconsistent?
5. Why does Greedy with $h_M$ and with twice that give exactly the same result?
6. In the graph of section 5.3, write the Greedy path and its cost and explain the reason for its non-optimality.
7. Construct an example of an admissible but inconsistent heuristic (global).

## 📝 Assignment
1. Run the code `code/session_07_informed_heuristics.py` and report the comparison table of the three heuristics (path cost and number of expansions).
2. Change the `BLOCKED` value (add two new closed cells; coordinates in the form (row, column), and be careful that the way to the goal does not become completely closed) and run again. Does the Greedy result with Manhattan become optimal or worse? Analyze the result in three or four sentences.
3. *(optional)* Change the order of the directions in the loop of the `neighbors` function and report whether the Greedy result with Manhattan changes or not.

## 📚 Suggested Reading
- Russell & Norvig (2016), Chapter 3: the section on informed search and heuristic functions
- Source 11 (instructor's material): the slides and notes of this session
