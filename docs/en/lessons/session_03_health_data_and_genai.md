# Health and Biomedical Data; Big Data and Generative AI

> **Sources for this session:** Source 2 (Erickson, 2021), Source 3 (Pham et al., 2021), Source 6 (Khang, 2023), Source 11 (instructor content)

---

## Session Objectives
By the end of this session, the student will be able to:
1. Explain the types of health data and their characteristics.
2. Name the challenges of data quality, volume, variety, and privacy.
3. Define the concepts of Big Data, Data Science, and Generative AI.
4. Recognize examples of NLP, computer vision, and XAI.
5. Compute the basic performance metrics of a diagnostic test (accuracy, sensitivity, specificity).
6. Practically examine an LLM's limitations in a medical example.

---

## 1. Types of Health Data

<div dir="ltr">

| Data type | Example | Characteristic |
|--:|--:|--:|
| Signal | ECG, EEG, EMG, PPG | Time series, noisy, high sampling rate |
| Image | MRI, CT, radiography, histology | Large volume, dependent on device and center |
| Tabular / Laboratory | Blood test, vital signs | Structured, usually contains missing values |
| Text | Physician's note, radiology report | Unstructured, specialized terminology |
| Genomic / Multi-omics | DNA sequence, proteome | Very high dimensionality |
| Wearable sensors | Smartwatch, glucose monitoring | Continuous, personal, highly noisy |

</div>

## 2. Challenges of Health Data
- **Quality:** noise, measurement error, missing values, incorrect labels
- **Volume and variety:** different formats, devices, and centers
- **Small and imbalanced samples:** rare diseases, unequal classes
- **Bias:** data from a single center or a specific population
- **Privacy:** health data is highly sensitive, and de-identification and consent must be observed
- **Labeling:** requires experts, is costly, and sometimes accompanied by disagreement

## 3. Key Concepts

<div dir="ltr">

| Concept | Brief definition |
|--:|--:|
| **Big Data** | Large and varied data that are difficult to process with traditional methods (volume, velocity, variety) |
| **Data Science** | Extracting knowledge from data: collection, cleaning, analysis, modeling, interpretation |
| **Generative AI** | Models that generate new content (text, image, audio, code) |
| **NLP** | Natural language processing; for example, extracting information from clinical reports |
| **Computer Vision** | Machine vision; for example, detecting a lesion in an image |
| **XAI** | Explainable AI; providing an explanation about the model output (not necessarily a complete or definitive explanation) |

</div>

## 4. A Simple Data-Driven Project Cycle

```mermaid
flowchart LR
    A["Problem definition"] --> B["Data collection"]
    B --> C["Data cleaning"]
    C --> D["Modeling"]
    D --> E["Evaluation"]
    E --> F["Deployment and use"]
    E -- "Feedback and data or model revision" --> B
```

A substantial part of the time in real projects is spent on correctly defining the problem, collecting and cleaning data, and quality control; model selection is only a part of the work. The feedback edge shows that evaluation usually sends the project back to collecting or cleaning the data again.

## 5. Basic Performance Metrics: Accuracy, Sensitivity, Specificity
To evaluate a diagnostic test or a classification model, we compare the model output with the true status:

<div dir="ltr">

| | Actually positive (patient) | Actually negative (healthy) |
|--:|--:|--:|
| Model prediction: **positive** | TP (true positive) | FP (false positive) |
| Model prediction: negative | FN (false negative) | TN (true negative) |

</div>

$$\text{Accuracy} = \frac{TP + TN}{TP + TN + FP + FN}$$

$$\text{Sensitivity} = \frac{TP}{TP + FN}$$

$$\text{Specificity} = \frac{TN}{TN + FP}$$

**Numerical example:** suppose that in 100 samples, $TP = 40$, $FN = 10$, $TN = 45$, and $FP = 5$. Then accuracy equals $\frac{85}{100} = 0.85$, sensitivity equals $\frac{40}{50} = 0.80$, and specificity equals $\frac{45}{50} = 0.90$.

> [!IMPORTANT]
> In medical applications, the costs of FN (missing a patient) and FP (anxiety and additional testing for a healthy person) differ; for this reason, "accuracy" alone is not sufficient for judgment. These concepts are educational and are not clinical decision criteria.

---

## 🔬 Link to Biomedical Engineering
A realistic educational scenario: a person's smartwatch records a PPG (pulse) signal. This data can be used for **educational screening** of heart-rate irregularity: the input is the PPG time series; the output is "needs further investigation"; and because the false positive rate in wearable data is high, the role of sensitivity and specificity (Section 5) becomes important. Such a system does not provide a medical diagnosis, and its output is only for referral to specialized evaluation.

---

## ✍️ Classroom Activity

### Activity 1: Comparing Data Types
Complete the following table for three data types:

<div dir="ltr">

| | ECG | MRI image | Electronic health record |
|--:|--:|--:|--:|
| Data type | | | |
| Source and recording method | | | |
| Main challenges | | | |
| Privacy risk | | | |
| One AI application | | | |

</div>

<details>
<summary>Answer key for Activity 1 (sample)</summary>

| | ECG (electrocardiogram) | MRI image | Electronic health record (EHR) |
|--:|--:|--:|--:|
| Data type | Time-dependent, one-dimensional biosignal | Two-dimensional or three-dimensional image data | Structured and unstructured data, including text, numbers, images, and test results |
| Source and recording method | Recording of the heart's electrical activity with electrodes attached to the skin | Imaging of body organs using a magnetic field | Digital recording of patient information by physicians, nurses, laboratories, and other care units |
| Main challenges | Noise, motion artifact, heart rate variability, and differences between patients | Image noise and artifacts, high data volume, differences between devices, and the need for specialized labeling | Incomplete or inconsistent data, different formats, missing data, and scattered information |
| Privacy risk | Disclosure of heart health information and the possibility of inferring the person's physical condition | Disclosure of diseases and organ abnormalities and the possibility of re-identifying the patient through information accompanying the image | Widespread disclosure of identity information, medical history, medications, and sensitive patient information |
| One AI application | Automatic detection of cardiac arrhythmia | Detection and segmentation of brain tumors | Predicting the patient's risk of readmission based on medical history |

</details>

### Activity 2: EEG and Radiography
Complete the following table for two data types:

<div dir="ltr">

| | EEG signal | Radiography image (X-ray) |
|--:|--:|--:|
| Data type | | |
| Source and recording method | | |
| Main challenges | | |
| Privacy risk | | |
| One AI application | | |

</div>



### Activity 3: Examining an LLM's Answer to Two Medical Questions
**Steps:**
1. "What is the difference between accuracy, sensitivity, and specificity in a diagnostic test?"
2. "What factors affect the noise of an ECG signal?"

Compare the LLM's answer with an authoritative source (for example, the definitions in Section 5 of this session or the Erickson paper).

**Discussion:**
- What method do you propose for checking the correctness of and confidence in the LLM's output?

> [!NOTE]
> Output of Activity 3: a Markdown or PDF file containing the question, the LLM's answer, the comparison source, and the result of the review.

## 📘 Glossary

<div dir="ltr">

| Term | Meaning |
|---|---|
| Biosignal | Biological signal |
| Electronic Health Record (EHR) | Electronic health record |
| Imbalanced data | Imbalanced data (unequal class distribution) |
| Bias | Systematic deviation (bias) |
| De-identification | Anonymization |
| Explainable AI (XAI) | Explainable artificial intelligence |
| Sensitivity / Specificity | Sensitivity / specificity |

</div>

## ❓ Self-Test Questions
1. Why is health data more sensitive than many other kinds of data?
2. Give an example of data imbalance in medicine and explain its effect on the model.
3. What is the difference between NLP and computer vision?

> The answer key is given in the "Instructor Guide" section at the end of the file.

## 📝 Homework
Submit the answer to Activity 3 (examining the LLM's answer) as a Markdown or PDF file; in it, write the question, the LLM's answer, the comparison source, and the result of your own evaluation.

## 📚 Suggested Reading
- The Erickson (2021) paper from the course reference list: technical foundations of AI in medicine
