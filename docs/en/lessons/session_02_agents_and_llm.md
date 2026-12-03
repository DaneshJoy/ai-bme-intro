# Intelligent Agents and Environments; A Preliminary Introduction to LLM

> **Sources for this session:** Source 1 (Russell & Norvig, 2016), Source 11 (instructor content)

---

## Session Objectives
By the end of this session, the student will be able to:
1. Explain the concept of agent, sensor, actuator, and environment.
2. Write a PEAS description for a system.
3. Analyze the properties of an environment.
4. Become familiar with large language models (LLMs) and the basic principles of writing a prompt.

---

## 1. Intelligent Agent
An **agent** is anything that perceives its environment with **sensors** and acts on it with **actuators**.

The perception–action loop:

```mermaid
flowchart LR
    ENV["Environment"] -- "Sensors" --> AG["Agent"]
    AG -- "Actuators" --> ENV
```

**Rational agent:** an agent that, given its percepts, knowledge, and performance measure, selects an action that is expected to produce the best result. "Rational" does not mean being omniscient or always right; the agent's decision depends on its information and its limitations.

<div dir="ltr">

| Example | Sensor | Actuator |
|--:|--:|--:|
| Patient monitoring system | ECG, SpO₂, pressure sensor | Alarm, message to the nurse |
| Smart insulin pump | Glucose sensor | Insulin injection |
| Rehabilitation robot | Force and joint-angle sensor | Joint motor |

</div>

## 2. PEAS Description
Four components for defining an agent problem:
- **P**erformance: performance measure
- **E**nvironment: the environment
- **A**ctuators: actuators
- **S**ensors: sensors

**Example: patient monitoring in the ICU**

<div dir="ltr">

| Component | Description |
|--:|--:|
| Performance | Rapid detection of critical status, fewest false alarms |
| Environment | Patient, nurse, equipment, signal noise |
| Actuators | Alarm, display, alert message |
| Sensors | ECG, pulse oximeter, blood pressure |

</div>

## 3. Environment Properties

<div dir="ltr">

| Property | First option | Second option |
|--:|--:|--:|
| Observability | Fully observable | Partially observable |
| Determinism | Deterministic | Stochastic |
| Step dependence | Episodic | Sequential |
| Environment change | Static | Dynamic |
| States | Discrete | Continuous |
| Number of agents | Single-agent | Multi-agent |

</div>

**Example:** Chess is a fully observable and discrete environment. Patient monitoring is partially observable, stochastic, dynamic, and continuous. That is why designing an agent for medicine is more difficult.

## 4. Types of Agents (Brief Review)
1. **Simple reflex:** acts on the basis of the current percept (for example, if the heart rate > threshold, alarm)
2. **Model-based:** has a memory or a model of the state of the environment
3. **Goal-based:** selects the action on the basis of reaching the goal
4. **Utility-based:** chooses the best trade-off among several goals
5. **Learning:** improves with experience

## 5. A Brief Introduction to LLM and Prompt Writing
A **large language model (LLM)** is a model trained on a large volume of text that produces a response by predicting the continuation of the text. These models are useful, but they may give an incorrect yet convincing answer (hallucination).

**A simple template for a good prompt:**
1. **Role:** "You are a biomedical engineering instructor."
2. **Context:** state the audience and the purpose.
3. **Task:** write precisely what you want.
4. **Output format:** table, list, length of the response.
5. **Constraint:** for example, "If you are not sure, say so."

**Example:** "For an undergraduate biomedical engineering student, explain the concept of a rational agent in 5 sentences and with one example from patient monitoring."

> [!WARNING]
> Do not enter real, identifiable, or confidential patient information into public artificial intelligence tools. Use synthetic data or a public example for the exercise.

> [!IMPORTANT]
> The examples of this session (such as the insulin pump and the patient alarm) are only for the conceptual analysis of an agent. They must not be used to derive a therapeutic rule or a clinical decision threshold.

---

## 🔬 Link to Biomedical Engineering
The same three medical examples of this session can be compared with a single template; this template is the basis of this session's PEAS activity:

<div dir="ltr">

| System | Key sensor | Key actuator | Why is it difficult? |
|--:|--:|--:|--:|
| ICU patient monitoring | ECG, SpO₂ | Alarm | Stochastic and dynamic environment |
| Insulin pump | Glucose sensor | Injection | An error has a direct effect on the patient |
| Hand rehabilitation robot | Force/joint angle | Joint motor | Physical interaction with a human |

</div>

All of these cases are **educational and non-diagnostic**; the goal is to practise analysis, not to design treatment.

---

## ✍️ Class Activity
1. **PEAS:** Write a PEAS table for a patient monitoring system (or an insulin pump).
2. **Environment:** Determine each environment property for that system and write your reasoning.
3. **LLM (short demonstration):** The instructor runs a weak prompt and a better prompt on an LLM, and the class examines the difference.

## 📘 Glossary

<div dir="ltr">

| Term | Meaning |
|--:|--:|
| Agent | Agent |
| Sensor / Actuator | Sensor / Actuator |
| PEAS | Performance measure, environment, actuator, sensor |
| Rational | Rational |
| Prompt | Prompt, the input text to the model |
| Hallucination | Producing an incorrect yet convincing answer |

</div>

## ❓ Self-Test Questions
1. Write the PEAS of a smart insulin pump.
2. Why is the "patient monitoring" environment dynamic and stochastic, but the "chess" environment is not?
3. Write a weak prompt for "explaining the rational agent" and then improve it with the five-part template of the session.

> The answer key is provided in the "Instructor's Guide" section at the end of the file.

## 📝 Assignment
Write the PEAS and the environment properties for a **hand rehabilitation robot** (maximum one page).

## 📚 Suggested Reading
- Russell & Norvig, Chapter 2 (Intelligent Agents)
