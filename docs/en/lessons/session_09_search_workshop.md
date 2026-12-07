# Search Algorithms Implementation Workshop

> **Sources for this session:** Source 1 (Russell & Norvig, 2016), Source 10 (Python Machine Learning by Example, 2017), Source 11 (instructor's material)

---

## Session Objectives
By the end of this session the student will be able to:
1. Run four search algorithms (BFS, DFS, UCS, and A*) on a common graph and compare their outputs side by side.
2. Interpret the comparison table (path, path cost, number of expanded nodes, and runtime).
3. Explain why BFS is optimal in the number of edges but not in cost, and why DFS offers no optimality guarantee.
4. Demonstrate through an experiment the role of an admissible heuristic in reducing the expanded nodes of A*.
5. Predict and examine the behavior of the algorithms by deliberately changing the problem parameters.

> [!IMPORTANT]
> The prerequisite for this session is sessions 5 to 8. This session introduces no new theory; it is a "run, compare, and experiment" workshop, and the main share of learning comes from the student running the code themselves.

---

## 1. A Brief Recap of the Four Algorithms
All four algorithms differ only in the "order of removal from the search frontier":

| Algorithm | Frontier structure | Removal order | Cost optimality guarantee |
|---|---|---|---|
| BFS | Queue | FIFO | Only if all edges have equal cost |
| DFS | Stack | LIFO | None |
| UCS | Priority queue ordered by $g$ | Lowest cost from the start | Yes |
| A* | Priority queue ordered by g + h | Lowest g + h | Yes, if $h$ is admissible |

In this table $g$ is the actual cost from the start to the node and $h$ is the heuristic estimate of the distance to the goal. If $h(n)$ is never greater than the true cost of reaching the goal from $n$, the heuristic is "admissible" (Admissible).

## 2. The Workshop Problem: Routing in a Hospital
The problem shared by all algorithms: finding a path from the **Main Entrance (S)** to the **Laboratory (G)** in the graph below. The weight of each edge is the approximate corridor distance in meters, and the edges are bidirectional. The two sections **Storage (H)** and **Prayer Room (I)** are dead ends and are useless for reaching the laboratory; these same two nodes play an important role in the comparison that follows.

```mermaid
flowchart LR
    S["Main Entrance"] -- "2" --> A["Admissions"]
    S -- "5" --> B["Radiology"]
    A -- "4" --> C["Pharmacy"]
    A -- "7" --> D["Blood Laboratory"]
    A -- "4" --> H["Storage (Dead End)"]
    B -- "3" --> D
    B -- "6" --> E["Intensive Care"]
    B -- "2" --> I["Prayer Room (Dead End)"]
    C -- "3" --> F["East Corridor"]
    D -- "2" --> F
    D -- "4" --> G["Laboratory"]
    E -- "7" --> G
    F -- "7" --> G
```

The heuristic used in A* is an estimate of the distance from each section to the laboratory (for example, h(D) = 4 because there is a direct 4-meter edge from D to G). These values are defined in the code as the dictionary `HEURISTIC` and are admissible and consistent (Consistent) for this graph.

## 3. Running the Script and Reading the Comparison Table
Run the workshop script:

```bash
python code/session_09_search_workshop.py
```

The output we observed in our run is as follows (the time column varies across systems; in our run all methods were in the range of a few hundredths to about 0.2 milliseconds):

| Algorithm | Path found | Number of edges | Cost (meters) | Expanded nodes |
|---|---|---:|---:|---:|
| BFS | S → A → D → G | 3 | 13 | 9 |
| DFS | S → A → C → F → G | 4 | 16 | 4 |
| UCS | S → B → D → G | 3 | 12 | 9 |
| A* | S → B → D → G | 3 | 12 | 4 |

Four key results you should see from this table:

1. **BFS** gives the shortest path in terms of number of edges (3 edges), but since it does not see the edge weights, its cost (13) is greater than that of the optimal path.
2. **DFS** reached the goal quickly with only 4 expansions, but its path (cost 16) is not optimal; speed does not mean quality.
3. **UCS** guarantees the optimal path (cost 12), but to be sure of it, it expanded almost all nodes — even the dead ends H and I.
4. **A\*** with the same graph and an admissible heuristic found **exactly the same optimal path** with half the expanded nodes of UCS (4 versus 9). A good heuristic means "smarter search."

> [!TIP]
> The "expanded nodes" column is the most important column of this workshop: the computational cost of search algorithms is determined by the number of expanded nodes, not by the length of the final path.

---

## 🔬 Link to Biomedical Engineering
Hospital corridor routing is a real hospital-operations problem: transferring a patient bed between wards, a nurse's route for vaccination, or the route of drug- and food-delivery robots in automated hospitals. The same four algorithms of this session are the core of such systems, and comparing "cost" with "number of expanded nodes" is exactly what, at the scale of a complete hospital map (tens of thousands of nodes), determines which algorithm is practical. The same framework also reappears later in more complex paths — such as motion planning for a surgical robot arm. A reminder: this example is pedagogical, and none of the outputs of this workshop has any diagnostic or clinical application.

## ✍️ Class Activity / Workshop
1. Run the script and write the output table in your report.
2. Open the notebook `code/session_09_search_workshop.ipynb` in Jupyter Lab and run the cells in order.
3. **Experiment 1 — zero heuristic:** In the notebook, run A* with a heuristic that is all zeros. Compare the output with UCS and explain why the two became identical.
4. **Experiment 2 — changing a distance:** In a copy of the script, change the weight of edge S–B from 5 to 2. Which algorithms find a new path, and why does BFS not change?
5. **Experiment 3 — shortcut edge:** Add a direct edge between the Storage and the Laboratory with weight 1. What path does UCS find? What about A* with the same previous `HEURISTIC`? (The answer key and explanation are in the instructor guide.)
6. (Optional) Review one algorithm with an LLM: ask it to explain the difference between UCS and A* on this same code and test its claim against the actual output.

### End-of-Session Checklist
- [ ] I ran the script and the notebook.
- [ ] I can say which column of the table shows "optimality" and which column shows "computational cost."
- [ ] I carried out Experiments 1 to 3 and compared the result with my initial prediction.

## 💻 Instructional Code
- `code/session_09_search_workshop.py` — the common graph, the complete implementation of BFS/DFS/UCS/A*, and printing of the comparison table; with the Python standard library only.
- `code/session_09_search_workshop.ipynb` — the same content cell by cell for interactive execution in Jupyter Lab; the first cell checks the import of the standard libraries and the final cell has the zero-heuristic experiment ready.

Both files run offline and require no additional library installation.

## 📘 Glossary

| Term | Meaning |
|---|---|
| Frontier | The search frontier; the set of nodes that have been discovered but not yet expanded |
| Expanded | An expanded node; a node whose neighbors have been generated |
| Path Cost | Path cost; the sum of edge weights from the start to the goal |
| Admissible Heuristic | An admissible heuristic; an estimate that is never greater than the true cost |
| Consistent | A heuristic for which the difference in h between two nodes is no greater than the cost of the edge between them |
| Tie-breaking | The rule of selection in a priority queue when priorities are equal |

## ❓ Self-Assessment Questions
1. Why is the BFS path different from the UCS path in the session table, even though both have 3 edges?
2. A* and UCS both found the optimal path; in which column of the table is their main difference visible, and why?
3. If a heuristic is not admissible (for example, if h of a node is greater than its true distance), which property of A* is lost?

---

## 📝 Assignment
Report the comparison table from an actual run of the code; for each of Experiments 1 to 3, write the output you observed and your own two- or three-sentence explanation. In closing, write one paragraph about which of the four algorithms you would choose for the map of a large hospital and why.

## 📚 Suggested Reading
- Russell & Norvig (2016), Chapter 3: breadth-first, depth-first, uniform-cost search, and A* (the review parts of sessions 5 to 8)
- Liu (2017), Python Machine Learning by Example: the introductory Python sections, for reading the workshop code comfortably
- Instructor's material: the slides and notes of sessions 5 to 8 as the theoretical reference for this workshop

---

<a class="lab-cta" href="../labs/search_lab.html" target="_self">Open the Grid Search Lab</a>
