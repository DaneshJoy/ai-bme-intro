# Introductory Python and Data Workshop

> **Sources for this session:** Source 10 (Liu, 2017), Source 11 (instructor content)

---

## Session Objectives
By the end of this session, the student will be able to:
1. Create a notebook in Colab and run a code cell.
2. Read and modify short Python code (variables, conditions, loops, functions, lists, dictionaries).
3. Load and inspect a dataset with NumPy and Pandas.
4. Identify missing values (Missing Values) and compute simple statistics.
5. Use an LLM responsibly to explain and debug code.

> [!IMPORTANT]
> The goal of this session is not to teach Python in full. The goal is to prepare students to read and modify short code in the following sessions.

**Suggested prerequisite:** Before the session, the student should have reviewed the self-study notebook `python_selfstudy.ipynb` (running cells, variables, conditions, lists, functions). If this prerequisite is not met, simplify the Python review section and present NumPy/Pandas in a demonstration-driven way.

---

## 1. Getting Started with Colab
1. Go to colab.research.google.com and sign in with your Google account.
2. Click **New notebook**.
3. In a code cell, write the following and run it with `Shift + Enter`:

```python
print("سلام، دنیای هوش مصنوعی!")
```

## 2. A Quick Review of Python

**Variables and data types:**
```python
heart_rate = 78          # عدد صحیح
temperature = 36.8       # عدد اعشاری
patient = "Ali"          # رشته
is_alarm = False         # بولی
```

**Conditions:**
```python
if heart_rate > 100:
    print("بالاتر از آستانه نمونه")
elif heart_rate < 50:
    print("پایین‌تر از آستانه نمونه")
else:
    print("در بازه نمونه")
```

**Loops and lists:**
```python
rates = [72, 80, 95, 110, 65]
for r in rates:
    print(r)
print(len(rates), max(rates), sum(rates) / len(rates))
```

**Functions:**
```python
def classify_hr(hr):
    if hr > 100:
        return "بالاتر از آستانه نمونه"
    elif hr < 50:
        return "پایین‌تر از آستانه نمونه"
    return "در بازه نمونه"

print(classify_hr(110))
```

> [!WARNING]
> The thresholds 50 and 100 are only for practicing conditions; they are not a diagnostic rule or a medical recommendation.

**Dictionaries:**
```python
patient_info = {"name": "Ali", "age": 45, "hr": 78}
print(patient_info["age"])
patient_info["hr"] = 90
```

## 3. NumPy and Pandas

```python
import numpy as np
import pandas as pd

x = np.array([72, 80, 95, 110, 65])
print(x.mean(), x.std(), x.max())
```

**Loading the breast cancer dataset** (a scikit-learn teaching dataset; no download required):

```python
from sklearn.datasets import load_breast_cancer

data = load_breast_cancer(as_frame=True)
df = data.frame
```

> [!TIP]
> Put each of the blocks below in a **separate cell**. Colab only displays the value of the last expression in each cell; to see several outputs in one cell, use `print`.

```python
df.head()          # پنج ردیف اول
```
```python
print(df.shape)    # (تعداد ردیف، تعداد ستون)
```
```python
df.info()          # نوع ستون‌ها (خودش خروجی را چاپ می‌کند)
```
```python
df.describe()      # آمار توصیفی
```

**Checking missing values and class distribution:**
```python
print(df.isna().sum().sum())      # تعداد کل مقادیر گمشده
print(df["target"].value_counts())  # توزیع کلاس‌ها
print(data.target_names)          # ['malignant' 'benign']
```

> [!WARNING]
> In this dataset `target = 0` means **malignant** and `target = 1` means **benign**. This dataset is for programming practice; its labels or the model output must not be used to make decisions about a real patient.

**Comparing the mean of one feature between the two classes:**
```python
df.groupby("target")["mean radius"].mean()
```

**Missing values exercise** (this dataset has no missing values; for the exercise we deliberately remove a few values):
```python
df_missing = df.copy()
df_missing.loc[[0, 5, 10], "mean radius"] = np.nan

print(df_missing["mean radius"].isna().sum())     # ۳

mean_val = df_missing["mean radius"].mean()
df_missing["mean radius"] = df_missing["mean radius"].fillna(mean_val)
print(df_missing["mean radius"].isna().sum())     # ۰
```

> [!NOTE]
> Replacement with the mean is only one simple method and is not always appropriate. This is discussed further in later sessions.

**Drawing a simple plot:**
```python
import matplotlib.pyplot as plt
df.boxplot(column="mean radius", by="target")
plt.show()
```

## 4. Responsible Use of LLMs in Coding

**You can:**
- Ask an LLM to explain an error or describe the code line by line.
- Get help from it to generate ideas and write a first prototype.

**You must:**
1. Read and understand the code before running it.
2. Manually check the result on a simple input.
3. Be suspicious of unexpected results.
4. Report your use of the tool transparently.

**Example of a good prompt:**
> "Explain this Python code line by line for a beginner student and say what error occurs if the target column does not exist: ..."

---

## 🔬 Link to Biomedical Engineering
The `load_breast_cancer` dataset contains features measured from tumor tissue (such as `mean radius` and `mean area`) and, in education, presents a realistic example of the "malignant/benign classification" problem. In Session 21, the same dataset is used again to teach model evaluation metrics. Important reminder: working with this dataset is a programming exercise, and none of its outputs has any diagnostic use.

## 💻 Teaching Code
All the code for this session runs in this same file, cell by cell; this session has no separate code file. The prerequisite for the session is the notebook `code/python_selfstudy.ipynb` at the course root. The list of libraries needed for the whole course is given in `code/requirements.txt` (`numpy`, `pandas`, `matplotlib`, `scikit-learn`), which are already installed in Colab and Anaconda.

---

## ✍️ Workshop Activity
Do the following in Colab and record the results:
1. Load the dataset and report its dimensions.
2. Find the number of samples in each class. Is the data balanced?
3. Compute the mean of `mean area` for both classes.
4. Write a function that returns the mean and standard deviation of a column.
5. (Optional) Ask an LLM to write a histogram for `mean radius`, review and run the code, and say what you corrected.

### End-of-Session Checklist
- [ ] I ran the notebook.
- [ ] I know the difference between a list and a dictionary.
- [ ] I can open a dataset with Pandas and run `head`, `info`, and `describe`.
- [ ] I can count missing values.

### Common Errors

<div dir="ltr">

| Error | Usual cause |
|:--|--:|
| `NameError` | The variable is not defined, or the previous cell was not run |
| `KeyError` | The column or key name is wrong |
| `IndentationError` | The code indentation is incorrect |
| `ModuleNotFoundError` | The library is not installed or not imported |

</div>

## 📘 Glossary

<div dir="ltr">

| Term | Meaning |
|--:|--:|
| Cell (notebook) | Cell; the unit of code or text execution in Colab |
| DataFrame | A data table in Pandas |
| NaN | A missing value (Not a Number) |
| Library | Library; a ready-made collection of code such as NumPy |
| Prompt | Prompt; the input text given to a language model |

</div>

## ❓ Self-Test Questions
1. What is the difference between a list and a dictionary in Python? For what kind of data is each one suitable?
2. What does the output of `df.shape` show, and why is counting missing values important?
3. Why does `target = 0` mean malignant in this dataset? How can we make sure from `data.target_names`?

> The answer key is in the "Instructor Guide" section at the end of the file.

## 📝 Assignment
Complete the notebook and submit exercises 1 to 4 with their outputs. If you used an LLM, write your prompt and your corrections in a text cell.

## 📚 Suggested Reading
- Liu (2017), Python Machine Learning by Example: the introductory Python and NumPy chapters (the preparation-related sections)
- Short NumPy and Pandas documentation for beginners (optional)
