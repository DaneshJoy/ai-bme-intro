# Course Introduction and AI Basics

> **Sources for this session:** Source 1 (Russell & Norvig, 2016), Source 2 (Erickson, 2021), Source 9 (Peng et al., 2010), Source 11 (instructor's content)

---

## Session Objectives
By the end of this session, the student will be able to:
1. Define artificial intelligence (Artificial Intelligence) and name several important milestones in its history.
2. Explain the difference between artificial intelligence (AI), machine learning (Machine Learning), and deep learning (Deep Learning).
3. For a medical application, specify the input, the output, and the objective of the system.
4. Become familiar with the structure of the course, the project, and the grading scheme.

---

## 1. What Is Artificial Intelligence?
Artificial intelligence is a branch of computer science whose goal is to build systems that perform tasks that normally require human intelligence, such as learning, reasoning, decision-making, and understanding language or images.

Russell & Norvig's book introduces four approaches: **thinking / acting** **humanly / rationally**. In this course, the main focus is on the **rational agent**, that is, a system that, given its information and its goal, chooses an action that is expected to produce the best outcome (not necessarily the correct one every time).

## 2. A Short History

<div dir="ltr">

| Period | Event |
|:--|:--|
| 1950 | Turing Test |
| 1956 | Dartmouth Workshop and the spread of the name "artificial intelligence" |
| 1970s | The first "AI Winter"; declining expectations and funding. The MYCIN medical expert system was also built in this decade |
| 1980s | Growth and peak of commercial expert systems |
| Late 1980s to early 1990s | The second "AI Winter" |
| 2000s | Growth of data-driven machine learning |
| 2012 | The major breakthrough of deep learning in computer vision (AlexNet) |
| 2017 to today | The Transformer architecture and the emergence of large language models (LLM) |

</div>

The same events as a timeline:

```mermaid
timeline
    title Key milestones in the history of artificial intelligence
    1950 : Turing Test
    1956 : Dartmouth Workshop and the spread of the name artificial intelligence
    1970s : The first AI Winter; development of the MYCIN expert system
    1980s : Growth and peak of commercial expert systems
    1990s : The second AI Winter
    2000s : Growth of data-driven machine learning
    2012 : The major breakthrough of deep learning in computer vision (AlexNet)
    2017 onward : The Transformer architecture and large language models (LLM)
```

**Why did the "AI Winter" happen?** Overly ambitious promises, a shortage of computing power and data, and the high cost of building and maintaining rule-based systems meant that expectations were not met and budgets were cut.

## 3. AI, ML, and DL

```
Artificial Intelligence (AI)
 └── Machine Learning (ML)  ← learning patterns from data
      └── Deep Learning (DL)  ← multi-layer neural networks
```

<div dir="ltr">

| Concept | Core idea | Example |
|:--|:--|:--|
| **AI** | Any method that makes a system "intelligent" | Search, logical rules, learning |
| **ML** | Learning patterns from data instead of writing manual rules | Predicting disease from a blood test |
| **DL** | Deep neural network; automatic feature extraction | Detecting a lesion in an MRI image |

</div>

> [!NOTE]
> Not every AI system necessarily includes machine learning (for example, a rule-based system), and not every ML model is necessarily deep learning.

## 4. Examples of Medical Applications
- **Imaging:** diabetic retinopathy screening from retinal images, assistance with diagnosis in radiology
- **Biosignals:** arrhythmia detection from ECG, EEG analysis
- **Structural biology:** protein structure prediction (AlphaFold)
- **Clinical systems:** decision support, patient risk prediction
- **Rehabilitation:** robots and intelligent prostheses

> [!WARNING]
> The existence of one successful paper or example does not mean clinical readiness. This issue is examined many times throughout the course.

---

## 🔬 Link to Biomedical Engineering
One reference example for the entire course: **a system to assist in the review of arrhythmia from an electrocardiogram (ECG)**.

- **Input:** a patient's digitized ECG signal
- **Output:** a label or probability score for physician review (not a final diagnosis)
- **Objective:** saving time in reviewing a high volume of ECG strips
- **Limitation:** signal noise, imbalanced data, differences among patients

All medical examples in this course are **educational and non-diagnostic (Non-diagnostic)** and do not replace a physician's judgment.

---

## ✍️ Class Activity
Choose a medical artificial intelligence system and fill in the table below. If students have limited familiarity, choose a shared example (for example, arrhythmia detection from ECG) for the whole class:

<div dir="ltr">

| Item | Answer |
|:--|:--|
| System name / application | |
| Input (what data does it receive?) | |
| Output (what does it produce?) | |
| Objective (what problem does it solve?) | |
| AI, ML, or DL? Why? | |
| One possible risk or limitation | |

</div>

## 📘 Glossary

<div dir="ltr">

| Term | Meaning |
|:--|:--|
| Artificial Intelligence (AI) | Artificial intelligence |
| Machine Learning (ML) | Machine learning |
| Deep Learning (DL) | Deep learning |
| Rational Agent | Rational agent |
| Turing Test | Turing Test |
| LLM (Large Language Model) | Large language model |

</div>

## ❓ Self-Test Questions
1. Explain the difference between AI and ML with an example.
2. Why did the "AI Winter" happen?
3. For an arrhythmia detection system, what are the input and the output?

## 📝 Assignment
Open the Python self-study notebook (`python_selfstudy.ipynb`) in Google Colab and run the cells in order. The required time is about 45 to 60 minutes. Full mastery is not required; the goal is familiarity with running cells, variables, conditionals, lists, and functions.

## 📚 Suggested Reading
- Russell & Norvig, Chapter 1 (Introduction)
- Erickson (2021), introductory sections: the place of AI in medicine (optional; for an overview)
