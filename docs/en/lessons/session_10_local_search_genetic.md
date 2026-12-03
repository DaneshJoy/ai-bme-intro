# Local Search and Genetic Algorithms

> **Sources for this session:** Source 1 (Russell & Norvig, 2016), Source 3 (Pham et al., 2021), Source 11 (instructor's content)

---

## 🎯 Session Objectives
By the end of this session the student will be able to:
1. Explain the difference between local search and the path search of the previous sessions.
2. Demonstrate hill climbing and the local optimum problem on a hand-worked example and on the actual output of the code.
3. Explain the role of temperature in simulated annealing and the relationship between the acceptance probability and ΔF and T.
4. Describe the components of a genetic algorithm (fitness, selection, crossover, mutation, elitism) on the "sensor placement" problem.
5. Compare and report the behavior of the three methods by changing the seed and the mutation rate.

> [!NOTE]
> In sessions 5 to 8 what mattered was the **path** from the start to the goal. Here the path does not matter; we only want "a good final state". This same idea is the basis of many parameter-tuning methods in machine learning in the following sessions.

---

## 1. Local Search: Why and How?

### 1.1 Where Does the Problem Come From?
Suppose you have to place **three sensors** along a 20-cell route (for example, a patient mattress). The total number of arrangements is about 20 × 20 × 20 = 8000; this number is small. But if we had 100 sensors and 1000 cells, the number of states would be larger than the number of atoms in the universe. In such problems we can neither examine all the states nor (as in UCS) keep them all in memory.

### 1.2 The Solution: Look Only "Right Here"
Local search has three simple features:

- It keeps only the **current state** and its neighbors (very little memory).
- It does not store the path; it only moves toward a better state.
- Each state has a score called **fitness**; the higher, the better.

### 1.3 The Search Landscape
Imagine you are standing on a foggy mountain range and you can see only your own feet and a little of the surroundings. Every point has an elevation (that is the fitness). The goal is to reach the **highest peak** (the global maximum).

Problem: you may reach a peak that is higher than everything around it but is not the highest peak of the mountain range. This is a **local optimum**.

To learn the algorithms, we build a **toy mountain range**: one sensor over 10 cells (numbered 0 to 9) and the fitness of each cell according to the table below. The neighbors of each cell are the cell to its left and the cell to its right.

| Cell | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|---|
| Fitness | 4 | 6 | **9** | 7 | 5 | 8 | 12 | **14** | 10 | 6 |

<div dir="ltr" style="font-family:Tahoma,sans-serif;max-width:560px;margin:12px auto;">
  <div style="display:flex;align-items:flex-end;gap:6px;height:190px;border-bottom:2px solid #555;padding:0 6px;">
    <div style="flex:1;text-align:center;"><small>4</small><div style="height:56px;background:#90a4ae;"></div></div>
    <div style="flex:1;text-align:center;"><small>6</small><div style="height:84px;background:#90a4ae;"></div></div>
    <div style="flex:1;text-align:center;"><small><b>9</b></small><div style="height:126px;background:#ff9800;"></div></div>
    <div style="flex:1;text-align:center;"><small>7</small><div style="height:98px;background:#90a4ae;"></div></div>
    <div style="flex:1;text-align:center;"><small>5</small><div style="height:70px;background:#90a4ae;"></div></div>
    <div style="flex:1;text-align:center;"><small>8</small><div style="height:112px;background:#90a4ae;"></div></div>
    <div style="flex:1;text-align:center;"><small>12</small><div style="height:168px;background:#90a4ae;"></div></div>
    <div style="flex:1;text-align:center;"><small><b>14</b></small><div style="height:196px;background:#43a047;"></div></div>
    <div style="flex:1;text-align:center;"><small>10</small><div style="height:140px;background:#90a4ae;"></div></div>
    <div style="flex:1;text-align:center;"><small>6</small><div style="height:84px;background:#90a4ae;"></div></div>
  </div>
  <div style="display:flex;gap:6px;padding:0 6px;text-align:center;">
    <div style="flex:1;">0</div><div style="flex:1;">1</div><div style="flex:1;">2</div><div style="flex:1;">3</div><div style="flex:1;">4</div>
    <div style="flex:1;">5</div><div style="flex:1;">6</div><div style="flex:1;">7</div><div style="flex:1;">8</div><div style="flex:1;">9</div>
  </div>
    </div>
    <div dir="ltr" >
          <div style="text-align:center;margin-top:6px;font-size:13px;">🟠 Local optimum (cell 2, fitness 9) &nbsp;|&nbsp; 🟢 Global optimum (cell 7, fitness 14)</div>
    </div>




> [!TIP]
> This table is only for teaching. In the real class problem we have three sensors and the search surface is three-dimensional; but the behavior of the algorithms is exactly the same.

```mermaid
flowchart LR
    A["Random initial state"] --> B["Evaluate the neighbors"]
    B --> C{"Is there a better neighbor?"}
    C -- "Yes" --> D["Move to the best neighbor"]
    D --> B
    C -- "No" --> E["Stop at a local optimum"]
```

---

## 2. Hill Climbing

**Rule:** at each step, look at the neighbors; if one exists that is better than the current state, go to the best of them; if not, stop.

It is simple, fast, and memory-light, but it **only goes up** and never comes down to cross a valley.

### Step-by-Step Example 1: Starting from Cell 0

| Step | Current cell (fitness) | Neighbors (fitness) | Decision |
|---|---|---|---|
| 1 | 0 (4) | 1 (6) | It is better; go to 1 |
| 2 | 1 (6) | 0 (4), 2 (9) | Go to 2 |
| 3 | 2 (9) | 1 (6), 3 (7) | None is better; **stop** |

Result: fitness 9 at cell 2. This is a **local optimum**; we never saw the main peak (14), because reaching it required first coming down to cells 3 and 4 (fitness 7 and 5).

### Step-by-Step Example 2: Starting from Cell 4

| Step | Current cell | Neighbors | Decision |
|---|---|---|---|
| 1 | 4 (5) | 3 (7), 5 (8) | The best neighbor is 5 |
| 2 | 5 (8) | 4 (5), 6 (12) | Go to 6 |
| 3 | 6 (12) | 5 (8), 7 (14) | Go to 7 |
| 4 | 7 (14) | 6 (12), 8 (10) | **Stop** at the global optimum |

> [!IMPORTANT]
> The result of hill climbing depends on the **starting point**: starting from 0 took us to 9, starting from 4 to 14.

**Common remedy: random restarts.** We start several times from random points and keep the best result. In the example above, with two starts (from 0 and from 4) the best result is 14.

---

## 3. Simulated Annealing

### 3.1 The Idea
In metalworking, the metal is first heated so that the atoms can move freely, then slowly cooled so that they settle into a stable structure. The algorithm is the same: **at the beginning it accepts bad moves with high probability, and it gradually becomes stricter.**

### 3.2 The Rule
Pick a random neighbor and compute ΔF (the new fitness minus the current fitness):

- If ΔF ≥ 0 (better or equal): **always** accept.
- If ΔF < 0 (worse): accept with probability p:

$$p = e^{\Delta F / T}$$

In this formula T is the "temperature". After each step, the temperature cools:

$$T \leftarrow \alpha \cdot T \qquad (\alpha = 0.95)$$

### 3.3 Numerical Intuition: The Acceptance Probability of a Bad Move
Suppose we have a move with ΔF = −2 (for example, going from fitness 9 to 7):

<div dir="ltr">

| Temperature T | Computation of p | Acceptance probability |
|---|---|---|
| 4 (hot) | $e^{-2/4} = e^{-0.5}$ | ≈ 0.61 |
| 2 | $e^{-1}$ | ≈ 0.37 |
| 1 | $e^{-2}$ | ≈ 0.14 |
| 0.5 (cold) | $e^{-4}$ | ≈ 0.02 |

</div>

So at high temperature almost "any move" is accepted (free exploration), and at low temperature the algorithm behaves like hill climbing (exploitation).

### 3.4 Step-by-Step Example: Escaping the Local Optimum
The same toy mountain range; starting from cell 2 (fitness 9, the same trap as hill climbing). Initial temperature T = 4 and α = 0.95.

At each step a random neighbor is chosen and a random number u between 0 and 1 is drawn; if u is smaller than p, the bad move is accepted. (The u values in this example are assumed for teaching purposes.)

| Step | T | From cell | Chosen neighbor | ΔF | p | u | Result |
|---|---|---|---|---|---|---|---|
| 1 | 4.00 | 2 (9) | 3 (7) | −2 | 0.61 | 0.40 | ✅ Accepted (u < p) |
| 2 | 3.80 | 3 (7) | 4 (5) | −2 | 0.59 | 0.30 | ✅ Accepted |
| 3 | 3.61 | 4 (5) | 5 (8) | +3 | 1 | — | ✅ It is better |
| 4 | 3.43 | 5 (8) | 6 (12) | +4 | 1 | — | ✅ It is better |
| 5 | 3.26 | 6 (12) | 7 (14) | +2 | 1 | — | ✅ It is better |
| 6 | 3.10 | 7 (14) | 8 (10) | −4 | 0.27 | 0.80 | ❌ Rejected (u > p) |

The first two bad moves (which hill climbing would never make) carried us across the valley between the two peaks and brought us to the main peak. At step 6 a bad move was also rejected and we stayed at the global optimum.

> [!WARNING]
> **The choice of α matters.** If α is too small (fast cooling), the algorithm becomes conservative early and gets stuck in the first local optimum. If α is too close to 1 or the initial temperature is too high, it becomes almost a random search and a great deal of time is wasted.

>  [!NOTE]
>  **The neighbor is random and the algorithm does not remember the path.** At each step the chosen neighbor may be the very cell we came from in the previous step. For example, at step 2, if cell 2 (fitness 9) had been chosen, ΔF = +2 and it would have been accepted unconditionally and we would have returned to the local peak. The table above is only one sample run in which the neighbors were chosen forward. For this reason, annealing needs enough steps and its success is not guaranteed.

---

## 4. The Sensor Problem with Hill Climbing and Annealing

So far we have seen hill climbing and annealing on the toy mountain range. Now we see the same two methods on the main problem of the class (3 sensors along the 20-cell route).

**Problem representation:** each state is a triple of sensor locations, such as (2, 6, 17). A **neighbor** means moving one of the three sensors one cell to the left or right; so each state has at most 6 neighbors.



### 4.1 Fitness in the Sensor Placement Problem

Each cell of the route receives "coverage" from the nearest sensor; the closer the sensor, the greater the coverage. If x is the cell number, s_i the location of sensor i, and r the coverage radius:

$$c(x, s) = \max\Big(0,\ \max_{i}\big(r - |x - s_i| + 1\big)\Big)$$

The total fitness is the weighted coverage of all 20 cells minus the co-location penalty:

$$F(s) = \sum_{x=0}^{19} w(x)\, c(x, s) \;-\; \lambda \big( 3 - |\{s_1, s_2, s_3\}| \big)$$

The meaning of the components in plain language:

- w(x): the weight of the cell; it is 2 for the cells of the "important region" and 1 for the rest (coverage of the important region is worth twice as much).

- |{s1, s2, s3}|: the number of **distinct** locations. If two sensors go onto one cell, one sensor is wasted and we are penalized.

- λ = 10: the amount of the penalty for each extra sensor.

  

#### 4.2 Hill Climbing on the Sensor Problem

1. Start from a random arrangement.
2. Compute the fitness of all the neighbors.
3. If the best neighbor is **strictly** better than the current state, go to it and return to step 2; otherwise stop.
4. Repeat the whole process 5 times from different random starts and keep the best result.

**Real example (run with seed 42):** the state (2, 6, 17) has fitness 33. Its neighbors:

| Neighbor | Fitness |
|---|---|
| (1, 6, 17) | 33 |
| (3, 6, 17) | 32 |
| (2, 5, 17) | 31 |
| (2, 7, 17) | 33 |
| (2, 6, 16) | 33 |
| (2, 6, 18) | 32 |

No neighbor is **strictly better** than 33 (several neighbors are equal), so hill climbing stops. The global optimum is (6, 11, 16) with fitness 34. To reach it, the first sensor must travel from cell 2 to about cell 11 or 12, and its path passes through worse arrangements; something hill climbing does not do.



#### 4.3 Simulated Annealing on the Sensor Problem

1. Start from a random arrangement; initial temperature 10 and number of steps 200.
2. At each step, choose a sensor and a direction (left or right) at random and compute ΔF.
3. If ΔF ≥ 0 accept; otherwise accept with the probability below. Then cool the temperature:

$$p = e^{\Delta F / T} \qquad , \qquad T \leftarrow 0.95 \cdot T$$

4. Keep the best arrangement seen along the way separately.

**Example:** moving from (2, 6, 17) with fitness 33 to (3, 6, 17) with fitness 32 means ΔF = −1:

| Temperature T | Acceptance probability |
|---|---|
| 10 | ≈ 0.90 |
| 1 | ≈ 0.37 |
| 0.3 | ≈ 0.04 |

At the beginning the sensors move freely and can cross the valley. Around step 45 the temperature falls below 1 and the algorithm behaves practically like hill climbing. A move that brings two sensors onto one cell carries a penalty of 10 and at low temperature is almost never accepted.

---

## 5. Genetic Algorithm

### 5.1 The Idea
Instead of one "climber", we have a **population** of climbers. The best ones "reproduce" and their children enter the population in their place; like evolution in nature. Each solution is a **chromosome** and each of its components is a **gene**. In our problem:

- chromosome = three numbers (the locations of sensors 1, 2 and 3), for example (3, 10, 17)
- gene = the location of one sensor

```mermaid
flowchart TD
    A["Random initial population"] --> B["Compute the fitness of all chromosomes"]
    B --> C{"Is the termination criterion met?"}
    C -- "Yes" --> D["Best chromosome = answer"]
    C -- "No" --> E["Selection of the parents"]
    E --> F["Crossover"]
    F --> G["Mutation"]
    G --> H["Replacement of the generation with elitism"]
    H --> B
```

### 5.2 Components of the Cycle of Each Generation

**Selection:** choosing parents, with a higher chance for the stronger chromosomes. Two methods:

1) **Roulette Wheel:** the chance of each chromosome is proportional to its fitness:

$$P(i) = \frac{F_i}{\sum_{j=1}^{N} F_j}$$

2) **Tournament:** we pick k random members and the best of them becomes the parent (for example k = 3); because it has no problem with negative fitness either and has a simple implementation.

**Crossover:** single-point; cutting at one point and combining part of each parent.

**Mutation:** each gene with probability p_m = 0.2 goes to a random cell. Mutation is the main source of "new diversity".

**Elitism:** the two superior chromosomes go to the next generation unchanged so that the best find is never lost.

### 5.3 Step-by-Step Example: One Complete Generation
Consider a small initial population (4 chromosomes). The fitness values are **hypothetical** for simplicity (not the exact output of the code) and B has two co-located sensors.

| Chromosome | Genes (s1, s2, s3) | Fitness |
|---|---|---|
| A | (2, 9, 15) | 22 |
| B | (5, 5, 12) | 15 (coverage 25 minus penalty 10) |
| C | (3, 10, 17) | 28 |
| D | (1, 8, 18) | 19 |

**Step 1 – Selection.** With the roulette wheel: the sum of the fitness values is 84.

| Chromosome | Computation | Chance of selection |
|---|---|---|
| C | 28/84 | ≈ 33% |
| A | 22/84 | ≈ 26% |
| D | 19/84 | ≈ 23% |
| B | 15/84 | ≈ 18% |

Suppose C and A were chosen as parents. (The tournament method would do the same: take several random members and keep the best.)

**Step 2 – Crossover.** Cutting after the first gene:

```text
Parent C :  (3 | 10, 17)          Child 1 :  (3, 9, 15)
Parent A :  (2 |  9, 15)    ==>   Child 2 :  (2, 10, 17)
```

Each child combines the "prefix" of one parent with the "suffix" of the other parent.

**Step 3 – Mutation.** With probability 0.2 for each gene; suppose only the third gene of child 1 mutated (15 ← 6):

```text
Child 1 :  (3, 9, 15)   ==>   (3, 9, 6)
```

**Step 4 – Elitism and formation of the next generation.** The two best of the previous generation (C and A) are carried over unchanged and the children replace the rest:

| New generation | Genes | Origin |
|---|---|---|
| 1 | (3, 10, 17) | Elite (C) |
| 2 | (2, 9, 15) | Elite (A) |
| 3 | (3, 9, 6) | Child 1 after mutation |
| 4 | (2, 10, 17) | Child 2 |

Then the fitness of the new generation is computed and the cycle is repeated, until the specified number of generations is reached.

### 5.4 Why Is Mutation Necessary?
Look at the population above: the first gene of all the members is only 1, 2, 3 or 5. Crossover only **shuffles the genes that exist** and does not create a new gene. If the superior chromosome needs the value 12 in the first gene to reach the optimum, without mutation we never get there. The result is **premature convergence**: the population becomes similar and remains at a local optimum.

> [!WARNING]
> It is also visible in the code: with seed 42 even a mutation rate of 0 reaches 34, but this is accidental; over 100 seeds the success rate of GA without mutation is about 22% and with mutation 0.2 about 96%. Very high rates in general bring the search close to a random search; in this small problem and because of elitism, 0.5 also works well, but in larger problems a lower rate is usually appropriate.

---

## 6. Comparison of the Three Methods



#### Comparison Result over 100 seeds

| Method | Rate of reaching the global optimum (fitness 34) |
| ------------------------ | ------------------------------------ |
| Hill climbing with 1 start | ≈ 25% |
| Hill climbing with 5 starts | ≈ 77% |
| Hill climbing with 10 starts | ≈ 91% |
| Simulated annealing | ≈ 56% |
| Genetic algorithm (mutation 0.2) | ≈ 96% |

> [!NOTE]
> The success rate of annealing depends on the initial temperature, α, and the number of steps. In this code, with temperature 10 and 200 steps, the temperature falls very early and a large part of the steps are performed at almost zero temperature. Changing these parameters can be tried in the workshop.

<div dir="ltr" style="max-width:640px;margin:10px auto;">

| Feature | Hill climbing | Simulated annealing | Genetic algorithm |
|---|---|---|---|
| Number of simultaneous solutions | One | One | Population |
| Acceptance of bad moves | Never | With decreasing probability | With mutation and crossover |
| Risk of getting stuck | High | Low | Low |
| Memory | Very low | Very low | Moderate (population) |
| Tuning parameters | Random restarts | Initial temperature and α | Population size, mutation rate, crossover |
| Computational cost | Low | Moderate | Higher |

</div>

> [!IMPORTANT]
> None of these three methods **guarantees** finding the global optimum. The reference method (exhaustive search) is feasible only because the problem space of the class is small and is used to evaluate these very three methods.
>
---

## 🔬 Link to Biomedical Engineering
The workshop problem is a simplified version of a real engineering decision: **sensor placement**. Kindred examples (all educational):

- Placement of pressure sensors on the mattress of an inpatient hospital bed to monitor the pressure distribution and, educationally, to help prevent pressure ulcers.
- Selection of the location of accelerometer sensors on the patient's body in gait assessment in a rehabilitation clinic.
- Placement of the electrodes of a wearable sensor set for recording signals in session 25.

In all of these, "covering the important regions with the fewest sensors and without useless overlap" is the same fitness function as in the session

Important reminder: the output of these algorithms in this course is educational only and is not to be used for clinical decisions or treatment recommendations.

---

## ✍️ Class Activity / Workshop
1. Run the script: `python code/session_10_local_search_genetic.py` and report both output tables: the first table (one run with seed 42) and the second table (success rate over 100 seeds).
2. Manually move one of the sensors of the reference optimal arrangement and compute the new fitness with the `fitness` function; explain the change.
3. Change the seed to 7 and 99 (the `DEFAULT_SEED` constant in the script) and run it: which methods reached the global optimum (fitness 34)? Tabulate the result.
4. Set the `MUTATION_RATE` constant to 0 and then to 0.5 (or look at the GA rows in the second table) and explain the behavior of the population.
5. Change the `HC_RESTARTS` constant to 1 and 10 and see its effect in the second table.
6. Why is the result of one seed not enough to compare the methods? Answer with the success-rate table.

### End-of-Session Checklist
- [ ] I reported the comparison table of the three methods from an actual run.
- [ ] I can say why hill climbing stopped at the local optimum.
- [ ] I can compute the acceptance rule in annealing on a numerical example.
- [ ] I demonstrated the effect of the mutation rate, restarts and the random seed with an experiment.

## 💻 Educational Code
`code/session_10_local_search_genetic.py` is written with only the standard Python library (including `random`). Each of the three randomized methods initializes itself at the start of its own run with the default seed 42 (the `DEFAULT_SEED` constant or the `seed` parameter of each function); therefore the result of each method is always the same and reproducible, whether you run all the methods together or only one of them. The file contains: the sensor placement fitness function, the exhaustive reference search (Brute Force), hill climbing with random restarts (`HC_RESTARTS`), simulated annealing, and a genetic algorithm with tournament selection, single-point crossover, mutation (`MUTATION_RATE`) and elitism. The output is two tables: 1) the best fitness of each method with a fixed seed, 2) the rate of reaching the global optimum over 100 seeds.

With seed 42 the result of the first table is as follows: Brute Force and GA fitness 34, and Hill Climbing and SA fitness 33. This is only one sample; the basis for comparison must be the second table (approximately: Hill Climbing with 1 start 25% and with 10 starts 91%, SA about 56%, GA without mutation 22% and with mutation 0.2 about 96%).

## 📘 Glossary

| Term | Meaning |
|---|---|
| Local Search | Local search; moving between complete states while keeping only the current state |
| Fitness | Fitness; the quality score of a candidate solution |
| Landscape | Search landscape; the picture of fitness over the space of states |
| Local / Global Optimum | Local / global optimum; the best in the neighborhood / the best in the whole space |
| Random Restart | Random restart; repeating hill climbing from different points |
| Temperature | Temperature; the parameter that determines how boldly a bad move is accepted |
| Cooling Schedule | Cooling schedule; the rule for reducing the temperature in simulated annealing |
| Population | Population; the set of simultaneous solutions in a genetic algorithm |
| Chromosome / Gene | Chromosome / gene; the representation of a solution / one of its components |
| Crossover / Mutation | Crossover / mutation; combining two parents / randomly changing one gene |
| Elitism | Elitism; carrying the best individuals to the next generation unchanged |
| Premature Convergence | Premature convergence; the population becoming identical before reaching the optimum |

## ❓ Self-Test Questions
1. Why is there no need in local search to keep the "path" that led to the solution, and what saving does this create?
2. In the toy mountain range example, where does hill climbing end up if it starts from cell 8? And from cell 3?
3. In annealing, with ΔF = −3 and T = 1, what is the probability of accepting the move? (e^(−3) ≈ 0.05). What if T = 6? (e^(−0.5) ≈ 0.61)
4. In the workshop output, hill climbing got fitness 33 and the genetic algorithm got fitness 34. Considering the arrangements, explain what the problem with the solution 33 is.
5. If we set the mutation rate to zero in the genetic algorithm, what is lost and how does this lead to premature convergence?

---

## 📝 Homework
Run the script output for the seeds 42, 7 and 99 and report it in a table (the fitness and arrangement of each method). Then, using the success-rate table, explain in a few sentences the effect of the mutation rate (0, 0.2, 0.5) and the number of random restarts. Finally, write one paragraph: for the real problem of sensor placement on a hospital bed, which method would you choose and why (refer to the computational cost and the guarantees of each method).

## 📚 Suggested Reading
- Russell & Norvig (2016), the local search section in chapter 4: hill climbing, simulated annealing and genetic algorithms
- Pham et al. (2021) (Source 3): chapters related to optimization and the application of evolutionary algorithms in health data
- Instructor's content: explanations and supplementary examples for this session
