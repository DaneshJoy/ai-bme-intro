# Course Code: Introduction to AI and Its Application in Biomedical Engineering

This folder contains the runnable teaching code for the course sessions. Each file matches one session and is referenced from that session's page.

> [!NOTE]
> Sessions 1 through 4 have no separate code files; the code for session 4 lives inside the session text. The runnable files for sessions 5 through 10 are in this folder.

## Dependencies

```bash
pip install -r code/requirements.txt
```

Contents of `requirements.txt`: `numpy`, `pandas`, `matplotlib`, `scikit-learn` (no TensorFlow/PyTorch).

All code runs **offline**: it only uses the datasets bundled with scikit-learn or synthetic/generated data, so no internet download is required.

## How to Run

- Scripts:

```bash
python code/session_05_bfs_dfs.py
```

- Notebooks (`ipynb`): open them in Google Colab (**File > Upload notebook**) or run them locally with Jupyter.

> [!TIP]
> In Google Colab these libraries are preinstalled, so no `pip install` is needed.

## Session Code Map

| Session | File | Topic |
|:-:|---|--:|
| 5 | `session_05_bfs_dfs.ipynb` and `session_05_bfs_dfs.py` | BFS and DFS on a hospital network/maze graph |
| 6 | `session_06_uninformed_search_ucs_ids.py` | UCS and IDDFS; comparing cost and node counts |
| 7 | `session_07_informed_heuristics.py` | Informed search; admissible heuristics and comparing h functions |
| 8 | `session_08_a_star.py` | A* on a network; checking heuristic admissibility and optimality |
| 9 | `session_09_search_workshop.ipynb` and `session_09_search_workshop.py` | Workshop: comparing BFS, DFS, UCS, and A* |
| 10 | `session_10_local_search_genetic.py` | Local search: hill climbing, simulated annealing, and genetic algorithms |

The self-study notebook `python_selfstudy.ipynb` (the recommended prerequisite for sessions 1 and 4) is also in this folder.

## Safety Reminder

All code and datasets in this folder are **educational and non-diagnostic**. No output from this code should be used to make decisions about a real patient.
