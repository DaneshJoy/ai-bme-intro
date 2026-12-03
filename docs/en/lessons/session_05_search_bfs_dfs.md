# Problem Formulation for Search; BFS and DFS

> **Sources for this session:** Source 1 (Russell & Norvig, 2016), Source 11 (Instructor content)

---

## Session Objectives
By the end of this session, the student will be able to:
1. Describe a problem with the four components of search formulation (state, action, goal test, path cost) together with the initial state.
2. Explain the concepts of state space, search node, frontier, visited list, and expansion.
3. Execute the BFS and DFS algorithms by hand on a small graph and, at each step, write the contents of the **visited** list and the **frontier** (queue or stack).
4. Compare the path found, the number of expanded nodes, and the path cost of the two algorithms.
5. Explain why the order of neighbors can drastically change the result of DFS.
6. Interpret the output of the session's teaching code and reconcile it with their own theoretical analysis.

---

## 1. Problem Formulation for Search

When traversing a graph or a tree, an intelligent agent must decide among alternatives in order to reach the goal. Search means the systematic examination of possible states to find a suitable sequence of actions. A computer does not "understand" a problem the way we hold it in our minds; we have to convert it into a precise and processable structure. This conversion is called **problem formulation**. Every search problem is formulated with four components:

<div dir="ltr">

| Component | Definition | In the "patient transfer" example |
|:--|:--|:--|
| State | A snapshot of the world | The patient's current ward |
| Action and transition model | Changing state along an edge | Transferring the patient to a neighboring ward |
| Goal Test | Is the current state the goal itself? | Have we reached the destination ward? |
| Path Cost | The sum of the costs of the steps | The sum of the transfer times (minutes) |

</div>

> [!NOTE]
> In addition to these four components, the **initial state** must also be specified; in our example, `ER`. Some sources count the initial state as a fifth component.

**Case example:** a patient is in the emergency room (ER) and must be transferred to inpatient ward B. The transfer map between wards is a **weighted graph**: the nodes are the wards, and the weight of each edge is the transfer time in minutes (fictitious data for the exercise):

<div dir="ltr">

| Edge | Time (minutes) | Edge | Time (minutes) |
|:--|:--|:--|:--|
| ER ↔ RAD | 4 | LAB ↔ OR | 2 |
| ER ↔ LAB | 2 | OR ↔ ICU | 1 |
| ER ↔ PHARM | 1 | RAD ↔ ICU | 5 |
| RAD ↔ LAB | 3 | ICU ↔ WARD_B | 2 |

</div>

**Full formulation of this example:**
- **Initial state:** `ER`
- **States:** the seven wards `ER`, `RAD`, `LAB`, `PHARM`, `OR`, `ICU`, `WARD_B`
- **Actions:** going from one ward to a neighboring ward (each edge is an action)
- **Goal test:** the current state equals `WARD_B`
- **Path cost:** the sum of the weights of the edges on the path (minutes)

## 2. State Space and Search Tree

- **State Space:** the set of all possible states of the problem; in this example, the hospital wards that can be reached.
- **Search Node:** a structure that holds a state together with information about the path that reached it, such as the parent node. Therefore, two search nodes may have the same state but have been reached along different paths. (For example, reaching `LAB` in two different ways.)
- **Search Frontier:** the set of nodes that have been discovered but not yet expanded. The kind of data structure used to manage this set determines the order in which nodes are examined: a queue in BFS and a stack in DFS.
- **Visited:** the set of states that have already been discovered and are recorded to prevent examining them again. In the usual implementation of BFS and DFS on a graph, each state is recorded in this set when it is discovered, so that it is not added to the frontier again.
- **Expand:** examining the current node and generating its child nodes according to the permitted actions or moves; in graph search, usually only states that have not already been discovered are added to the frontier. (The unseen neighbors.)
- **Completeness:** an algorithm is complete if, whenever a path to the goal exists, it is guaranteed to find that path.

A view of the graph of this session's example (the same graph that the teaching code uses):

```mermaid
flowchart LR
    ER["ER"] -- "4" --- RAD["RAD"]
    ER -- "2" --- LAB["LAB"]
    ER -- "1" --- PHARM["PHARM"]
    RAD -- "5" --- ICU["ICU"]
    RAD -- "3" --- LAB
    LAB -- "2" --- OR["OR"]
    OR -- "1" --- ICU
    ICU -- "2" --- WB["WARD_B"]
```

The graph is undirected; that is, every transfer is also possible in the reverse direction.

Goal: `ER → WARD_B`.

**Neighbor list**:

<div dir="ltr">

| Node | Neighbors (in order of examination) |
|:--|:--|
| `ER` | `RAD`, `LAB`, `PHARM` |
| `RAD` | `ER`, `ICU`, `LAB` |
| `LAB` | `ER`, `RAD`, `OR` |
| `PHARM` | `ER` |
| `OR` | `LAB`, `ICU` |
| `ICU` | `RAD`, `OR`, `WARD_B` |
| `WARD_B` | `ICU` |

</div>

### Why do we need the visited list?
Our graph has a cycle: `ER → RAD → LAB → ER` is a triangle. If the algorithm does not remember the nodes it has already seen, it can loop around this triangle forever (especially DFS). The visited list does two things: it prevents looping around cycles and it prevents doing the same work on a state twice.

### The general search pattern
BFS and DFS are **exactly the same algorithm** and differ only in the two operations `REMOVE` and `ADD` on the frontier:

```text
GRAPH-SEARCH(graph, start, goal):
    frontier <- [start]               # BFS: queue (FIFO)   |  DFS: stack (LIFO)
    visited  <- {start}
    parent   <- { start: None }

    while frontier is not empty:
        node <- REMOVE(frontier)      # BFS: from the front |  DFS: from the top
        if node == goal:              # goal test happens when node leaves the frontier
            return PATH(parent, node)
        for each neighbor in graph[node]:      # in the listed order
            if neighbor not in visited:
                visited.add(neighbor)          # mark when it ENTERS the frontier
                parent[neighbor] <- node
                ADD(frontier, neighbor)        # BFS: at the rear    |  DFS: on the top
    return failure
```

### Conventions of this handout
1. The goal test is performed when a node **leaves** the frontier, not when it is generated.
2. A node is marked as "visited" when it **enters** the frontier; therefore no node enters the frontier twice.
3. Neighbors are examined in the order of the table above.
4. "**Number of expanded nodes**" means the number of nodes removed from the frontier, **including the goal node** (in accordance with the Activity 1 key). The actual number of expansions (excluding the goal) is one less, and is given separately in the tables.

## 3. Breadth-First Search (BFS)

Breadth-First Search manages the frontier as a **FIFO queue** (first in, first out): level-1 nodes, then level 2, and so on to the end. In this way we move outward from the start node, layer by layer, like a wave that expands in circles after a stone falls into water. A node that was discovered earlier is expanded earlier.

The level of each node (the minimum number of edges from `ER`):

<div dir="ltr">

| Level | Nodes |
|:-:|:-:|
| 0 | `ER` |
| 1 | `RAD`, `LAB`, `PHARM` |
| 2 | `ICU`, `OR` |
| 3 | `WARD_B` |

</div>

### Step-by-step execution of BFS on the example graph

Table guide: in the "Queue" column, the **left side = the front of the queue** (removal happens here) and the **right side = the rear of the queue** (insertion happens here). In the "Visited" column, the **bold** nodes are exactly those newly discovered at this step.

<div dir="ltr">

| Step | Removed from queue | New children | Visited (in order of discovery) | Queue (left = front of queue) |
|:-:|:-:|:-:|:-:|:-:|
| 0 | — | — | <span dir="ltr">`ER`</span> | <span dir="ltr">`[ER]`</span> |
| 1 | `ER` | `RAD`, `LAB`, `PHARM` | <span dir="ltr">`ER,` **`RAD, LAB, PHARM`**</span> | <span dir="ltr">`[RAD, LAB, PHARM]`</span> |
| 2 | `RAD` | `ICU` | <span dir="ltr">`ER, RAD, LAB, PHARM,` **`ICU`**</span> | <span dir="ltr">`[LAB, PHARM, ICU]`</span> |
| 3 | `LAB` | `OR` | <span dir="ltr">`ER, RAD, LAB, PHARM, ICU,` **`OR`**</span> | <span dir="ltr">`[PHARM, ICU, OR]`</span> |
| 4 | `PHARM` | — | <span dir="ltr">`ER, RAD, LAB, PHARM, ICU, OR`</span> | <span dir="ltr">`[ICU, OR]`</span> |
| 5 | `ICU` | `WARD_B` | <span dir="ltr">`ER, RAD, LAB, PHARM, ICU, OR,` **`WARD_B`**</span> | <span dir="ltr">`[OR, WARD_B]`</span> |
| 6 | `OR` | — | <span dir="ltr">`ER, RAD, LAB, PHARM, ICU, OR, WARD_B`</span> | <span dir="ltr">`[WARD_B]`</span> |
| 7 | `WARD_B` ✅ goal | — | <span dir="ltr">`ER, RAD, LAB, PHARM, ICU, OR, WARD_B`</span> | <span dir="ltr">`[ ]`</span> |

</div>

**Explanation of the steps:**
1. `ER` leaves the queue and is expanded; its three neighbors are new and go to the rear of the queue in order, and are marked as visited.
2. `RAD` leaves. Its neighbors `ER` and `LAB` have already been visited (they are duplicates) and only `ICU` is new.
3. `LAB` leaves; `ER` and `RAD` are duplicates and only `OR` is new.
4. `PHARM` leaves; its only neighbor is `ER`, which has already been visited; so nothing is added to the queue.
5. `ICU` leaves; `RAD` and `OR` are duplicates and `WARD_B` is new. Note that the goal was **discovered** right here, but according to our convention the goal test has not yet been performed on it.
6. `OR` leaves; both of its neighbors (`LAB`, `ICU`) have already been visited.
7. `WARD_B` leaves the queue and the goal test succeeds. The queue became empty and the search ends.

### Reconstructing the path from the parents
The output of the queue is not the path! The removal order (`ER, RAD, LAB, PHARM, ICU, OR, WARD_B`) is only the expansion order. We build the path by following the parents from the goal back to the start:

<div dir="ltr">

| Node | `RAD` | `LAB` | `PHARM` | `ICU` | `OR` | `WARD_B` |
|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Parent | `ER` | `ER` | `ER` | `RAD` | `LAB` | `ICU` |

</div>

`WARD_B ← ICU ← RAD ← ER`, that is, the path `ER → RAD → ICU → WARD_B` with 3 steps and cost 4+5+2 = 11 minutes.

**Execution statistics:** 7 nodes were removed from the queue (6 expansions + 1 goal test), all 7 nodes were visited, and the maximum queue size was 3.

### Search tree and final path

The BFS search tree up to reaching the goal (dotted gray nodes are duplicate neighbors that the algorithm sets aside):

```mermaid
flowchart TD
    ER["ER - level 0"] --> RAD["RAD - level 1"]
    ER --> LAB["LAB - level 1"]
    ER --> PHARM["PHARM - level 1"]
    RAD --> ICU["ICU - level 2"]
    RAD --> LAB2["LAB - duplicate"]
    LAB --> OR["OR - level 2"]
    ICU --> WB["WARD_B - goal - level 3"]
    ICU --> OR2["OR - duplicate"]
    classDef dup fill:#f3f4f6,stroke:#9ca3af,stroke-dasharray:4 3
    classDef goal fill:#d1fae5,stroke:#059669,stroke-width:2px
    class LAB2,OR2 dup
    class WB goal
```

The path found, on the original graph (green: on the path; purple: expanded but not on the path):

```mermaid
flowchart LR
    ER["ER"] -- "4" --- RAD["RAD"]
    ER -- "2" --- LAB["LAB"]
    ER -- "1" --- PHARM["PHARM"]
    RAD -- "5" --- ICU["ICU"]
    RAD -- "3" --- LAB
    LAB -- "2" --- OR["OR"]
    OR -- "1" --- ICU
    ICU -- "2" --- WB["WARD_B"]
    classDef onPath fill:#d1fae5,stroke:#059669,stroke-width:2px
    classDef expanded fill:#dbeafe,stroke:#2563eb
    class ER,RAD,ICU,WB onPath
    class LAB,PHARM,OR expanded
    linkStyle 0,3,7 stroke:#059669,stroke-width:4px
```

### Why does BFS find the path with the fewest edges?
Because the queue expands nodes in level order: all level-1 nodes are expanded before any level-2 node, and so on to the end. So the first time we reach the goal, no shorter path (in terms of number of edges) exists.

> [!TIP]
> BFS on a tree finds the path with the **fewest edges**. If all edges have equal cost, this is the same as the optimal path; in a weighted graph this guarantee does not hold. Example from this session: the BFS path has cost 11, whereas the path `ER → LAB → OR → ICU → WARD_B` has cost 7.

## 4. Depth-First Search (DFS)

Depth-First Search manages the frontier as a **LIFO stack** (last in, first out): the most recently discovered node is expanded first; that is, it goes down one branch to the deepest point, and if it reaches a dead end, it backtracks. Like exploring a maze: you go forward as far as you can, and only when the way is blocked do you return to the nearest intersection that still has an untraveled path. In the stack, that intersection is the node that has been waiting underneath the newer nodes.

### Step-by-step execution of DFS on the example graph (with the neighbor order of the Section 2 table)

Table guide: the "Stack" column is written **vertically**; the **top (bold) = the top of the stack** and is the node that will be removed in the next step. The bottom line of each stack is its bottom. New children are pushed in the same order as the neighbor list; therefore the **last neighbor is placed above all the others**.

<div dir="ltr">

| Step | Removed from stack | New children (push order) | Visited (in order of discovery) | Stack (top = top of stack) |
|:-:|:-:|:-:|:-:|:-:|
| 0 | — | — | <span dir="ltr">`ER`</span> | **`ER`**<br>━━━━ |
| 1 | `ER` | `RAD`, `LAB`, `PHARM` | <span dir="ltr">`ER,` **`RAD, LAB, PHARM`**</span> | **`PHARM`**<br>`LAB`<br>`RAD`<br>━━━━ |
| 2 | `PHARM` | — (dead end) | <span dir="ltr">`ER, RAD, LAB, PHARM`</span> | **`LAB`**<br>`RAD`<br>━━━━ |
| 3 | `LAB` | `OR` | <span dir="ltr">`ER, RAD, LAB, PHARM,` **`OR`**</span> | **`OR`**<br>`RAD`<br>━━━━ |
| 4 | `OR` | `ICU` | <span dir="ltr">`ER, RAD, LAB, PHARM, OR,` **`ICU`**</span> | **`ICU`**<br>`RAD`<br>━━━━ |
| 5 | `ICU` | `WARD_B` | <span dir="ltr">`ER, RAD, LAB, PHARM, OR, ICU,` **`WARD_B`**</span> | **`WARD_B`**<br>`RAD`<br>━━━━ |
| 6 | `WARD_B` ✅ goal | — | <span dir="ltr">`ER, RAD, LAB, PHARM, OR, ICU, WARD_B`</span> | **`RAD`**<br>━━━━ |

</div>

**Explanation of the steps:**
1. `ER` is expanded and its three children are placed on the stack in the order `RAD`, `LAB`, `PHARM`. `PHARM` entered last, so it is on top of the stack.
2. `PHARM` (the top of the stack) leaves. Its only neighbor, `ER`, has already been visited; so this branch is a **dead end** and the stack shrinks without anything being added. This is where backtracking happens: in the next step we return to the lower node (`LAB`).
3. `LAB` leaves. `ER` and `RAD` have already been visited (`RAD` is still waiting in the stack and is not added again); only `OR` is new.
4. `OR` leaves; `LAB` is a duplicate and `ICU` is new.
5. `ICU` leaves; `RAD` and `OR` are duplicates and `WARD_B` is new.
6. `WARD_B` leaves and the goal test succeeds. `RAD` remains at the bottom of the stack; that is, it was **visited but never expanded**.

### Reconstructing the path from the parents

<div dir="ltr">

| Node | `RAD` | `LAB` | `PHARM` | `OR` | `ICU` | `WARD_B` |
|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Parent | `ER` | `ER` | `ER` | `LAB` | `OR` | `ICU` |

</div>

`WARD_B ← ICU ← OR ← LAB ← ER`, that is, the path `ER → LAB → OR → ICU → WARD_B` with 4 steps and cost 2+2+1+2 = 7 minutes.

**Execution statistics:** 6 nodes were removed from the stack (5 expansions + 1 goal test), all 7 nodes were visited, `RAD` was not expanded, and the maximum stack size was 3.

### Search tree and final path

```mermaid
flowchart TD
    ER["ER"] --> RAD["RAD - in stack, not expanded"]
    ER --> LAB["LAB"]
    ER --> PHARM["PHARM - dead end"]
    LAB --> OR["OR"]
    OR --> ICU["ICU"]
    ICU --> WB["WARD_B - goal"]
    classDef pending fill:#f3f4f6,stroke:#9ca3af,stroke-dasharray:4 3
    classDef goal fill:#d1fae5,stroke:#059669,stroke-width:2px
    class RAD pending
    class WB goal
```

The path found, on the original graph (green: on the path; purple: expanded but not on the path; dotted: visited but not expanded):

```mermaid
flowchart LR
    ER["ER"] -- "4" --- RAD["RAD"]
    ER -- "2" --- LAB["LAB"]
    ER -- "1" --- PHARM["PHARM"]
    RAD -- "5" --- ICU["ICU"]
    RAD -- "3" --- LAB
    LAB -- "2" --- OR["OR"]
    OR -- "1" --- ICU
    ICU -- "2" --- WB["WARD_B"]
    classDef onPath fill:#d1fae5,stroke:#059669,stroke-width:2px
    classDef expanded fill:#dbeafe,stroke:#2563eb
    classDef pending fill:#f3f4f6,stroke:#9ca3af,stroke-dasharray:4 3
    class ER,LAB,OR,ICU,WB onPath
    class PHARM expanded
    class RAD pending
    linkStyle 1,5,6,7 stroke:#059669,stroke-width:4px
```

### The role of neighbor order
`PHARM` was the last neighbor of `ER` in the list, yet in stack-based DFS it is the **first** node to be expanded, because it is LIFO. For this reason, the "actual" exploration order of stack-based DFS is the reverse of the neighbor-list order.

An important point: in this execution, DFS did not expand the node `RAD` at all. So the order of the neighbors can completely change the result; here DFS happened to find the cheaper path (in fact, cost 7 is the minimum cost in the whole graph), but this is a **coincidence**, not a guarantee. To see this, reverse the order of the neighbors of `ER` (`PHARM`, `LAB`, `RAD`) and keep everything else fixed:

<div dir="ltr">

| Step | Removed from stack | New children (push order) | Visited (in order of discovery) | Stack (top = top of stack) |
|:-:|:-:|:-:|:-:|:-:|
| 0 | — | — | <span dir="ltr">`ER`</span> | **`ER`**<br>━━━━ |
| 1 | `ER` | `PHARM`, `LAB`, `RAD` | <span dir="ltr">`ER,` **`PHARM, LAB, RAD`**</span> | **`RAD`**<br>`LAB`<br>`PHARM`<br>━━━━ |
| 2 | `RAD` | `ICU` | <span dir="ltr">`ER, PHARM, LAB, RAD,` **`ICU`**</span> | **`ICU`**<br>`LAB`<br>`PHARM`<br>━━━━ |
| 3 | `ICU` | `OR`, `WARD_B` | <span dir="ltr">`ER, PHARM, LAB, RAD, ICU,` **`OR, WARD_B`**</span> | **`WARD_B`**<br>`OR`<br>`LAB`<br>`PHARM`<br>━━━━ |
| 4 | `WARD_B` ✅ goal | — | <span dir="ltr">`ER, PHARM, LAB, RAD, ICU, OR, WARD_B`</span> | **`OR`**<br>`LAB`<br>`PHARM`<br>━━━━ |

</div>

This time DFS found the path `ER → RAD → ICU → WARD_B` with cost **11**; that is, with a simple change in the order of the neighbors, the cost went from 7 to 11.

> [!NOTE]
> **Recursive or stack-based DFS?** DFS can also be written with recursion. In the recursive version, the neighbors are actually explored in list order (first `RAD`), and nodes are marked when they enter the function, not when they are pushed. The result and the number of expansions may differ from the stack-based version. The handout and the code of this session use the stack-based version.

## 5. Comparison of BFS and DFS and Complexity

### Comparison on this session's example

<div dir="ltr">

| Criterion | BFS | DFS |
|:--|:-:|:-:|
| Path found | `ER → RAD → ICU → WARD_B` | `ER → LAB → OR → ICU → WARD_B` |
| Number of steps (edges) | 3 | 4 |
| Path cost (minutes) | 11 | 7 |
| Nodes removed from the frontier (including goal) | 7 | 6 |
| Expanded nodes (excluding goal) | 6 | 5 |
| Visited nodes | 7 | 7 |
| Maximum frontier size | 3 | 3 |
| Remaining in the frontier at termination | None | `RAD` |

</div>

Conclusion: BFS found the path with the fewest edges but was more expensive in transfer time; DFS found a longer but cheaper path. Neither of them looked at the weights. In this small graph, the frontier size is the same in both; the memory difference only shows up in large graphs.

### Theoretical comparison

Notation: the branching factor $b$ is the average number of children per node, the goal depth is $d$, and the maximum tree depth is $m$.

<div dir="ltr">

| Property | BFS | DFS |
|:--|:--|:--|
| Frontier structure | Queue (FIFO) | Stack (LIFO) |
| Completeness | Yes (in a finite graph) | Yes, in a finite state space with cycle prevention; no in a tree of infinite depth |
| Optimality | Only with equal-cost edges | No |
| Time | $O(b^d)$ | $O(b^m)$ |
| Memory | $O(b^d)$ — the main bottleneck of BFS | $O(bm)$ |

</div>

$$
T_{\text{BFS}} = O(b^d) \qquad M_{\text{BFS}} = O(b^d)  \qquad | \qquad T_{\text{DFS}} = O(b^m) \qquad M_{\text{DFS}} = O(bm)
$$

**Intuition:** BFS must keep an entire level (about $b^d$ nodes) in the queue at the same time. DFS keeps only one path from the root to the current node, together with the untraveled neighbors of every node on that path; that is, about $b$ nodes at each of the $m$ levels.

Order of magnitude for b = 10 (assuming m = d):

<div dir="ltr">

| Depth $d$ | Total tree nodes up to depth $d$ (time) | BFS memory ≈ $b^d$ | DFS memory ≈ $b \cdot m$ |
|:-:|:-:|:-:|:-:|
| 2 | 111 | 100 | 20 |
| 4 | 11,111 | 10,000 | 40 |
| 6 | 1,111,111 | 1,000,000 | 60 |
| 8 | 111,111,111 | 100,000,000 | 80 |

</div>

Since $m$ can be much larger than $d$, DFS may be worse in time but consume much less memory. In our small graph (7 nodes) both algorithms visited all the nodes; the real difference appears in large graphs.

### Which one to use when?
- **BFS:** when the cost of all steps is equal and we want the fewest steps, or when the goal is probably shallow and memory is not a problem.
- **DFS:** when memory is limited, the search space is deep, or any acceptable answer (not necessarily optimal) will do.
- **Neither:** when the weights of the edges matter; we need cost-aware methods (next session).

> [!WARNING]
> BFS and DFS in search only look at the "existence of an edge" and ignore the weights. The costs reported in the code's output are the path cost of the path that was found, not a criterion for choosing the algorithm. The next session introduces the solution to this problem (UCS).

## 6. Common Mistakes in Manual Execution

1. **Marking too late:** if you mark a node as "visited" only when it leaves, the same node can enter the frontier several times (for example, `LAB` enters the queue once from `ER` and once from `RAD`). Under the convention of this handout, marking happens when the node enters the frontier.
2. **Confusing the top of the stack:** in DFS the last node inserted leaves first, not the first. That is why `PHARM` was expanded before `LAB`.
3. **Confusing "visited" with "expanded":** `RAD` was visited in DFS but was not expanded.
4. **Reading the path from the removal order:** the path must be built from the parents, not from the order in which the nodes leave.
5. **Moving the time of the goal test:** if the goal test is performed when a child is generated (rather than when it leaves), BFS stops at the same step 5, and the number of expansions goes from 6 to 5. Both approaches are correct, provided that you specify which one you used.
6. **Paying attention to the weights:** the weights of the edges are needed only to compute the final cost of the path, not to choose the next node.

---

## 🔬 Connection to Biomedical Engineering

The inter-ward patient transfer scenario: the transfer nurse must choose a route from the emergency room to the destination ward that passes through corridors and intermediate wards. If the criterion is "the fewest transfers between wards", BFS answers it; if some routes are more congested and each passage takes a different time, the problem becomes weighted and we will need cost-aware methods (Sessions 6 and 8). The same formulation is used at a larger scale for ambulance routing in the network of roads between hospitals.

Other examples that are formulated within the same framework:
- **Routing of stretchers or mobile equipment** on the floors of a hospital (each corridor is an edge, each intersection is a state).
- **Tool path planning** in robotic surgery or needle guidance (state: the position of the tool tip; action: one movement step; goal: reaching the target point while avoiding forbidden regions).
- **Patient referral between treatment centers** with a network of centers and referral routes.

---

## ✍️ Class Activity

### Activity 1: A hospital maze on paper
A simple map of a hospital (3×3); `S` admission, `G` operating room, `X` closed corridor:

<div dir="ltr">

| | Column 1 | Column 2 | Column 3 |
|:--|:--|:--|:--|
| Row 1 | S | open | X |
| Row 2 | open | X | open |
| Row 3 | open | open | G |

</div>

Movement is only in four directions and only between open cells. Neighbor examination order: right, down, left, up. Name each cell by (row, column); so `S` is `(1,1)`. Execute on paper and draw the **step-by-step table** (visited and queue/stack) for both algorithms, then fill in the result table:

<div dir="ltr">

| | BFS | DFS |
|:--|:--|:--|
| Path found | | |
| Number of steps | | |
| Number of expanded nodes (including goal) | | |

</div>

<details>
<summary>Activity 1 answer key</summary>

<div dir="ltr">

| | BFS | DFS |
|:--|:--|:--|
| Path found | `(1,1)→(2,1)→(3,1)→(3,2)→(3,3)` | the same path |
| Number of steps | 4 | 4 |
| Number of expanded nodes (including goal) | 6 | 5 (the cell `(1,2)` was never expanded) |

</div>

**BFS step-by-step table** (left side of the queue = front of the queue):

<div dir="ltr">

| Step | Removed from queue | New children | Visited | Queue (left = front of queue) |
|:-:|:-:|:-:|:-:|:-:|
| 0 | — | — | <span dir="ltr">`(1,1)`</span> | <span dir="ltr">`[(1,1)]`</span> |
| 1 | `(1,1)` | `(1,2)`, `(2,1)` | <span dir="ltr">`(1,1),` **`(1,2), (2,1)`**</span> | <span dir="ltr">`[(1,2), (2,1)]`</span> |
| 2 | `(1,2)` | — (dead end) | <span dir="ltr">`(1,1), (1,2), (2,1)`</span> | <span dir="ltr">`[(2,1)]`</span> |
| 3 | `(2,1)` | `(3,1)` | <span dir="ltr">`(1,1), (1,2), (2,1),` **`(3,1)`**</span> | <span dir="ltr">`[(3,1)]`</span> |
| 4 | `(3,1)` | `(3,2)` | <span dir="ltr">`(1,1), (1,2), (2,1), (3,1),` **`(3,2)`**</span> | <span dir="ltr">`[(3,2)]`</span> |
| 5 | `(3,2)` | `(3,3)` | <span dir="ltr">`(1,1), (1,2), (2,1), (3,1), (3,2),` **`(3,3)`**</span> | <span dir="ltr">`[(3,3)]`</span> |
| 6 | `(3,3)` ✅ goal | — | <span dir="ltr">`(1,1), (1,2), (2,1), (3,1), (3,2), (3,3)`</span> | <span dir="ltr">`[ ]`</span> |

</div>

**DFS step-by-step table** (topmost = top of the stack):

<div dir="ltr">

| Step | Removed from stack | New children (push order) | Visited | Stack (top = top of stack) |
|:-:|:-:|:-:|:-:|:-:|
| 0 | — | — | <span dir="ltr">`(1,1)`</span> | **`(1,1)`**<br>━━━━ |
| 1 | `(1,1)` | `(1,2)`, `(2,1)` | <span dir="ltr">`(1,1),` **`(1,2), (2,1)`**</span> | **`(2,1)`**<br>`(1,2)`<br>━━━━ |
| 2 | `(2,1)` | `(3,1)` | <span dir="ltr">`(1,1), (1,2), (2,1),` **`(3,1)`**</span> | **`(3,1)`**<br>`(1,2)`<br>━━━━ |
| 3 | `(3,1)` | `(3,2)` | <span dir="ltr">`(1,1), (1,2), (2,1), (3,1),` **`(3,2)`**</span> | **`(3,2)`**<br>`(1,2)`<br>━━━━ |
| 4 | `(3,2)` | `(3,3)` | <span dir="ltr">`(1,1), (1,2), (2,1), (3,1), (3,2),` **`(3,3)`**</span> | **`(3,3)`**<br>`(1,2)`<br>━━━━ |
| 5 | `(3,3)` ✅ goal | — | <span dir="ltr">`(1,1), (1,2), (2,1), (3,1), (3,2), (3,3)`</span> | **`(1,2)`**<br>━━━━ |

</div>

Because this maze has only one path, both algorithms found the same path; the difference is in the order and the number of expansions. In DFS, `(2,1)` (down) was pushed after `(1,2)` (right) and therefore left earlier; so DFS first went down and `(1,2)` remained at the bottom of the stack. The count of 5 for DFS is for **stack-based (LIFO)** DFS, the way it is implemented in the code of this session; in the recursive version of DFS with the same neighbor order, `(1,2)` is explored first and the number of expansions becomes 6. If a student changes the order of the neighbors, the DFS answer changes — a good teaching point.

</details>

### Activity 2: Analyzing the code output
Run the code `code/session_05_bfs_dfs.py` and answer:
1. Why did the DFS path turn out cheaper than BFS here, when we have said that DFS has no optimality guarantee?
2. Which node in DFS was never expanded?
3. If you change the order of the neighbor list of `ER` in the code, how does the output change?
4. Run the program with the `--trace` option and compare the output with the tables of Sections 3 and 4.

> [!NOTE]
> The order of the neighbor list in `GRAPH` is the same as the order in the Section 2 table, and the `expansions` counter also counts the goal node; so the numbers in the code (7 for BFS and 6 for DFS) are identical to the tables of the handout.

<details>
<summary>Activity 2 answer key</summary>

1. It is a coincidence: the stack order caused DFS to enter the path `LAB → OR → ICU` earlier, which has a lower cost. With another order of the neighbors, DFS could have found a more expensive or much longer path; there is no guarantee. (For example, with the order `PHARM, LAB, RAD` for `ER`, the cost becomes 11; see Section 4.)
2. The node `RAD`; this node was visited and remained at the bottom of the stack, but since DFS reached the goal after expanding `ICU`, it never got to the `RAD` branch.
3. The DFS path (and sometimes the number of expansions) changes. In BFS, the length of the path and its cost do not change in this graph, because the 3-edge path `ER → RAD → ICU → WARD_B` is the only shortest path; however, the expansion order of the nodes within each level can change, and in graphs with several shortest paths the chosen path may differ as well.
4. The `--trace` output must be identical to the tables of the handout; for example, in DFS step 2, the stack contains only `LAB` and `RAD`.

</details>

### Activity 3 (optional): Dead ends and backtracking
Remove the edge `OR ↔ ICU` from the graph and run both algorithms again. How many times does DFS backtrack? Do the paths change?

<details>
<summary>Activity 3 answer key</summary>

The neighbor list after removing the edge: `OR` has only the neighbor `LAB`, and `ICU` has the neighbors `RAD` and `WARD_B`.

**DFS:**

<div dir="ltr">

| Step | Removed from stack | New children (push order) | Visited | Stack (top = top of stack) |
|:-:|:-:|:-:|:-:|:-:|
| 0 | — | — | <span dir="ltr">`ER`</span> | **`ER`**<br>━━━━ |
| 1 | `ER` | `RAD`, `LAB`, `PHARM` | <span dir="ltr">`ER,` **`RAD, LAB, PHARM`**</span> | **`PHARM`**<br>`LAB`<br>`RAD`<br>━━━━ |
| 2 | `PHARM` | — (dead end 1) | <span dir="ltr">`ER, RAD, LAB, PHARM`</span> | **`LAB`**<br>`RAD`<br>━━━━ |
| 3 | `LAB` | `OR` | <span dir="ltr">`ER, RAD, LAB, PHARM,` **`OR`**</span> | **`OR`**<br>`RAD`<br>━━━━ |
| 4 | `OR` | — (dead end 2) | <span dir="ltr">`ER, RAD, LAB, PHARM, OR`</span> | **`RAD`**<br>━━━━ |
| 5 | `RAD` | `ICU` | <span dir="ltr">`ER, RAD, LAB, PHARM, OR,` **`ICU`**</span> | **`ICU`**<br>━━━━ |
| 6 | `ICU` | `WARD_B` | <span dir="ltr">`ER, RAD, LAB, PHARM, OR, ICU,` **`WARD_B`**</span> | **`WARD_B`**<br>━━━━ |
| 7 | `WARD_B` ✅ goal | — | <span dir="ltr">`ER, RAD, LAB, PHARM, OR, ICU, WARD_B`</span> | ━━━━ (empty) |

</div>

DFS reached a dead end twice (`PHARM` and `OR`) and backtracked; this time `RAD` was also expanded. The DFS path: `ER → RAD → ICU → WARD_B` with cost 11. BFS finds the same path (7 nodes removed); because now `ER → LAB → OR → ICU → WARD_B` does not exist, and the only path that contains the goal passes through `RAD`.

</details>

## 💻 Teaching Code

The file `code/session_05_bfs_dfs.py` (Python standard library only):
- The function `bfs(graph, start, goal)` with `collections.deque` as the queue.
- The function `dfs(graph, start, goal)` with a list as the stack.
- The graph `GRAPH` is the patient transfer network of Section 2; the weights are used only in computing the path cost.
- The program's output for each algorithm: the path, the number of steps, the path cost, and the number of expanded nodes (including the goal).
- With the option `trace--`, both functions print the visited list and the frontier after each step (the output can be compared directly with the tables of the handout).

Running the program in the terminal:

```bash
python code/session_05_bfs_dfs.py
```

Additional options:

<div dir="ltr">

| Option | What it does |
|:--|:--|
| `--trace` | Print the step-by-step table: visited and queue (horizontal), visited and stack (vertical) |
| `--reverse-er` | Reverse the order of the neighbors of `ER` (supplementary example of Section 4; DFS finds cost 11) |
| `--maze` | Run the maze of Activity 1 (order: right, down, left, up) |
| `--drop-or-icu` | Remove the edge `OR ↔ ICU` for Activity 3 |

</div>

Options can be combined, for example `python code/session_05_bfs_dfs.py --maze --trace`.

The notebook version of the same code is provided in `code/session_05_bfs_dfs.ipynb`: the same graph and the same BFS and DFS functions, cell by cell, with right-to-left step-by-step tables instead of the textual `print` output, experiments and exercises with automatic checking. Open this notebook in Google Colab (**File > Upload notebook**) or locally with Jupyter and run it in order (**Run All**).



## 📘 Glossary

<div dir="ltr">

| Term | Meaning |
|:--|:--|
| State / State Space | State / state space |
| Initial State | Initial state |
| Action | Action |
| Goal Test | Goal test |
| Path Cost | Path cost |
| Search Node | Search node |
| Parent | Parent |
| Branching Factor | Branching factor |
| Frontier | Search frontier |
| Visited / Reached | Visited (nodes that have entered the frontier) |
| Expansion | Expanding a node |
| Queue / FIFO | Queue / first in, first out |
| Stack / LIFO | Stack / last in, first out |
| Backtracking | Backtracking |
| Dead End | Dead end |
| Cycle | Cycle |
| BFS (Breadth-First Search) | Breadth-first search |
| DFS (Depth-First Search) | Depth-first search |
| Completeness / Optimality | Completeness / optimality |

</div>

## ❓ Self-Test Questions
1. Name the four components of search problem formulation and, for the problem "finding the ambulance's route from the station to the accident scene", specify each component.
2. Why is BFS optimal only when all edges have equal cost?
3. What is the difference between a queue and a stack in the role of the search frontier, and which algorithm's behavior does each one produce?
4. If the search tree has branching factor $b=3$ and goal depth $d=4$, what is the number of expanded nodes for BFS in the worst case?
5. In the DFS execution of this session, why was `PHARM` expanded before `LAB`, even though it comes after it in the neighbor list of `ER`?
6. If in BFS we mark nodes as "visited" when they leave the queue (rather than when they enter), what problem arises?

The answer key is provided in the "Instructor Guide" section at the end of the file.

## 📝 Assignment
1. Write a complete formulation (the four components together with the initial state) for one of these two problems: "transferring a test specimen from the laboratory to the microbiology ward" or "routing a stretcher from the hospital entrance to the MRI".
2. Run the session code's output and report, in a table, the path, cost, and number of expansions of BFS and DFS, and analyze the difference in two sentences.
3. Write the DFS step-by-step table yourself, without looking at the handout, for the case where the order of the neighbors of `ER` is reversed (`PHARM`, `LAB`, `RAD`), and compare it with the code.

## 📚 Suggested Reading
- Russell & Norvig (2016), Artificial Intelligence: A Modern Approach, Chapter 3: the problem formulation sections and uninformed search (up to, before the discussion of informed algorithms).

---
