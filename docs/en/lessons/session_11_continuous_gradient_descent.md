# Searching in Continuous State Spaces and Gradient Descent

> **Core idea:** When problem variables can take any real value, checking every possible state one by one is impractical. If the objective function is differentiable, the gradient indicates the direction in which we should move to reduce the error.

**Primary references:** Russell & Norvig (2016), Liu (2017), course materials, and Boyd & Vandenberghe, *Convex Optimization* (2004).

---

## Learning Objectives

After studying this lesson, you should be able to:

1. Explain discrete and continuous state spaces and objective functions using examples.
2. Define and interpret derivatives, partial derivatives, and gradients.
3. Explain the gradient descent update rule and calculate several iterations.
4. Analyze how the learning rate affects convergence, oscillation, and divergence.
5. Identify stationary points and explain how the starting point affects optimization in multi-minimum functions.
6. Describe applications of gradient descent in biomedical engineering and machine learning.

## Concept Map

```mermaid
flowchart TD
    A[Optimization Problem] --> B{Type of State Space}
    B --> C[Discrete]
    B --> D[Continuous]
    C --> E[Examine States and Neighbors]
    D --> F[Define Objective Function]
    F --> G[Compute Gradient]
    G --> H[Move Against the Gradient]
    H --> I[Choose Learning Rate]
    I --> J{Algorithm Behavior}
    J --> K[Convergence]
    J --> L[Oscillation or Divergence]
    K --> M[Examine the Final Point]
    L --> I
```

---

## 1. From Discrete to Continuous State Spaces

### 1.1. What Is a State Space?

In a search or optimization problem, the **state space** is the set of all possible states or candidate solutions. The goal is usually to find a state that minimizes or maximizes a specified criterion.

In a **discrete state space**, states are separate and can be represented by distinct options or integers. Examples include:

- Selecting one of 20 possible locations for installing a component;
- Choosing one of several filters for ECG signal processing;
- Selecting whether each sensor is on or off;
- Choosing a route from a finite set of paths in a network.

In a **continuous state space**, a variable can take any real value within a range. Examples include:

- The installation angle of a sensor or prosthesis;
- The gain of an electronic circuit;
- A sensor's bias value;
- The weights of a machine learning model;
- Parameters of a mathematical model describing a biomedical signal.

### 1.2. Comparing the Two Spaces

| Feature | Discrete Space | Continuous Space |
|---|---|---|
| Values | Separate options | Real values in a range or space |
| Number of states | May be finite or countable | Uncountably infinite over a real interval |
| Example values | 0, 1, 2, 3 | 0.1, 0.11, 0.111, ... |
| Common search methods | Neighbor exploration, local search | Derivative-based methods, such as gradient descent |
| Example | Selecting a filter type | Adjusting a filter's cutoff frequency |

**Intuitive example:** Suppose we want to adjust a sensor's angle. If only 0°, 30°, and 60° are allowed, the problem is discrete. If the sensor can be installed at any angle between 0° and 60°, the problem is continuous.

In a continuous space, infinitely many values lie between any two distinct values. Therefore, checking every possible state is impractical. Instead, we need a method that uses the mathematical structure of the objective function to determine a useful direction of movement.

### 1.3. The Objective or Cost Function

To compare candidate solutions, we define a numerical criterion. This is called the **objective function** or, in many machine learning problems, the **cost/loss function**.

If the problem parameters are represented by a vector \(\theta\), the objective function is written as:

$$
J(\theta)
$$

Each value of \(\theta\) produces a corresponding objective value. In a minimization problem, we seek parameters that make the objective as small as possible:

$$
\theta^* = \arg\min_{\theta} J(\theta)
$$

where:

- \(J\): the objective or loss function;
- \(\theta\): the parameter or set of adjustable parameters;
- \(\theta^*\): the optimal parameter value;
- \(\arg\min\): the parameter value at which the function attains its minimum.

> **Note:** The minimum function value, \(J(\theta^*)\), is not the same as the optimal parameter, \(\theta^*\). The former is the minimum loss; the latter is the parameter value at which it occurs.

---

## 2. Derivatives and Gradients: How Do We Find a Direction?

### 2.1. The Derivative in One Dimension

The derivative of a function with respect to a variable describes the rate at which the function changes at a given point. For a single-variable function \(J(\theta)\), the derivative is:

$$
\frac{dJ(\theta)}{d\theta}
$$

The sign of the derivative can be interpreted as follows:

- **Positive derivative:** Increasing \(\theta\) increases the function locally.
- **Negative derivative:** Increasing \(\theta\) decreases the function locally.
- **Zero derivative:** The tangent has zero slope at that point, but the point is not necessarily a minimum.

Intuitively, imagine standing on a sloped surface. A positive derivative means the surface rises as we move to the right, so moving left locally reduces the height. If the derivative is negative, moving right reduces the function.

### 2.2. The Gradient in Multiple Dimensions

When a function has more than one parameter, we compute a partial derivative with respect to each parameter. These partial derivatives form a vector called the **gradient**.

For a function of two parameters:

$$
J(\theta_0,\theta_1)
$$

the gradient is:

$$
\nabla J(\theta_0,\theta_1)
=
\begin{bmatrix}
\frac{\partial J}{\partial \theta_0}\\[4pt]
\frac{\partial J}{\partial \theta_1}
\end{bmatrix}
$$

For \(p\) parameters:

$$
\nabla J(\boldsymbol{\theta})
=
\begin{bmatrix}
\frac{\partial J}{\partial \theta_1}\\
\frac{\partial J}{\partial \theta_2}\\
\vdots\\
\frac{\partial J}{\partial \theta_p}
\end{bmatrix}
$$

Each component indicates the local rate of change of the function with respect to its corresponding parameter.

### 2.3. What Does the Gradient Tell Us?

At a given point, the gradient points in the direction of the function's **steepest local increase**. Therefore, to reduce the function, we move in the opposite direction.

**Geometric intuition:** For a function of two parameters, the objective can be visualized as the height of a surface. At each point, the gradient points uphill along the steepest direction; gradient descent moves in the opposite, downhill direction.

> **Important:** The gradient identifies the direction of the steepest local increase. This does not mean that an arbitrarily large step in that direction—or its opposite—will be beneficial. The step size also matters.

---

## 3. Application Example: Calibrating a Temperature Sensor's Bias

In this educational example, we estimate the constant bias of a temperature sensor. We assume that the sensor consistently reports a value that is higher or lower than the reference temperature by a fixed amount.

### 3.1. Defining the Model

Let:

- \(t_i\): reference temperature for sample \(i\);
- \(y_i\): sensor reading;
- \(\theta\): constant sensor bias.

The measurement model is:

$$
y_i = t_i + \theta
$$

The residual for each sample is:

$$
e_i(\theta)=y_i-t_i-\theta
$$

To prevent positive and negative residuals from canceling each other, we minimize the mean of their squared values:

$$
J(\theta)=\frac{1}{n}\sum_{i=1}^{n}(y_i-t_i-\theta)^2
$$

This is the **Mean Squared Error (MSE)**.

### 3.2. Differentiating the Loss Function

We use the chain rule to differentiate the objective:

$$
J(\theta)=\frac{1}{n}\sum_{i=1}^{n}(y_i-t_i-\theta)^2
$$

The derivative of each term with respect to \(\theta\) is:

$$
\frac{d}{d\theta}(y_i-t_i-\theta)^2
=-2(y_i-t_i-\theta)
$$

Therefore, the derivative of the complete objective is:

$$
\frac{dJ}{d\theta}
=-\frac{2}{n}\sum_{i=1}^{n}(y_i-t_i-\theta)
$$

The sign of this derivative indicates how the loss changes when \(\theta\) increases or decreases.

### 3.3. Exact Solution

For this simple example, we can find the minimum directly by setting the derivative to zero:

$$
\frac{dJ}{d\theta}=0
$$

Thus:

$$
\sum_{i=1}^{n}(y_i-t_i-\theta)=0
$$

Rearranging:

$$
n\theta=\sum_{i=1}^{n}(y_i-t_i)
$$

Therefore:

$$
\boxed{\theta^*=\frac{1}{n}\sum_{i=1}^{n}(y_i-t_i)}
$$

The best estimate of the constant sensor bias is the mean difference between the sensor readings and the reference values.

> A **closed-form solution** is available for this simple model. In more complex problems, particularly those with many parameters or complicated objective functions, computing the optimum directly may be difficult or impossible. Iterative methods such as gradient descent are useful in these situations.

### 3.4. Worked Numerical Example

Suppose the differences between the sensor readings and reference temperatures for five samples are:

| Sample | Sensor reading minus reference \((y_i-t_i)\) |
|---:|---:|
| 1 | 2.0 |
| 2 | 2.2 |
| 3 | 1.9 |
| 4 | 2.1 |
| 5 | 2.2 |

The mean difference is:

$$
\theta^*=\frac{2.0+2.2+1.9+2.1+2.2}{5}
$$

$$
\boxed{\theta^*=2.08}
$$

Therefore, the estimated sensor bias is 2.08 temperature units. Under this simple model, we can correct the sensor reading by subtracting the estimated bias.

### 3.5. Shape of the Loss Function

As a function of the bias parameter, the loss is an upward-opening parabola. Its vertex is at \(\theta=2.08\), which is therefore the global minimum.

---

## 4. The Gradient Descent Algorithm

### 4.1. The Main Idea

Gradient descent is an iterative method for minimizing an objective function. At each iteration, we compute the gradient at the current point, update the parameters in the opposite direction, and repeat until a stopping criterion is met.

The update rule is:

$$
\boxed{\theta_{k+1}=\theta_k-\alpha\nabla J(\theta_k)}
$$

For a single parameter:

$$
\theta_{k+1}=\theta_k-\alpha\frac{dJ}{d\theta}(\theta_k)
$$

The symbols represent:

| Symbol | Meaning |
|---|---|
| \(\theta_k\) | Parameter value at the current iteration |
| \(\theta_{k+1}\) | Parameter value at the next iteration |
| \(\alpha\) | Learning rate or step size |
| \(\nabla J(\theta_k)\) | Gradient of the objective at the current point |
| \(k\) | Iteration index |

### 4.2. Stopping Criteria

Common stopping criteria include:

- The gradient norm becomes sufficiently small;
- The parameter change between consecutive iterations becomes sufficiently small;
- The change in the objective value becomes sufficiently small;
- A maximum number of iterations is reached;
- In machine learning, training is stopped based on validation performance (**early stopping**).

For example, one possible criterion is:

$$
\|\nabla J(\theta_k)\|_2 < \epsilon
$$

Another is:

$$
\|\theta_{k+1}-\theta_k\|_2 < \epsilon
$$

Here, \(\epsilon\) is a small positive threshold. A small gradient alone does not guarantee that the global minimum has been reached: the gradient may also be zero at a maximum or a saddle point.

---

## 5. Worked Example: Three Gradient Descent Steps

Consider the following simple function:

$$
J(\theta)=(\theta-2)^2
$$

Our goal is to find the value of \(\theta\) that minimizes this function. From the shape of the function, or by setting its derivative to zero, we know that:

$$
\theta^*=2
$$

The derivative is:

$$
\frac{dJ}{d\theta}=2(\theta-2)
$$

The update rule becomes:

$$
\theta_{k+1}=\theta_k-2\alpha(\theta_k-2)
$$

Assume an initial value of \(\theta_0=0\) and a learning rate of \(\alpha=0.4\).

### Step 1

First, calculate the gradient at zero:

$$
g_0=2(0-2)=-4
$$

Update the parameter:

$$
\theta_1=0-0.4(-4)=1.6
$$

Evaluate the objective at the new point:

$$
J(1.6)=(1.6-2)^2=0.16
$$

### Step 2

$$
g_1=2(1.6-2)=-0.8
$$

$$
\theta_2=1.6-0.4(-0.8)=1.92
$$

$$
J(1.92)=(1.92-2)^2=0.0064
$$

### Step 3

$$
g_2=2(1.92-2)=-0.16
$$

$$
\theta_3=1.92-0.4(-0.16)=1.984
$$

$$
J(1.984)=(1.984-2)^2=0.000256
$$

### Summary of the Calculations

| Iteration | \(\theta_k\) | Gradient | \(J(\theta_k)\) |
|---:|---:|---:|---:|
| 0 | 0 | −4 | 4 |
| 1 | 1.6 | −0.8 | 0.16 |
| 2 | 1.92 | −0.16 | 0.0064 |
| 3 | 1.984 | −0.032 | 0.000256 |

At each iteration, the parameter moves closer to 2 and the objective value decreases. This is an example of convergence.

---

## 6. Learning Rate: How Large Should the Step Be?

### 6.1. The Role of the Learning Rate

The learning rate \(\alpha\) determines how much the gradient influences each parameter update. It controls the **step size**, not the direction of movement.

Consider three typical cases:

1. **Very small learning rate:** The algorithm moves toward the minimum, but the steps are short, so convergence is slow.
2. **Appropriate learning rate:** The algorithm moves toward the minimum with controlled steps.
3. **Excessively large learning rate:** The algorithm may overshoot the minimum, oscillate, or diverge.

### 6.2. Mathematical Analysis for a Quadratic Function

To derive a stability condition, consider:

$$
J(\theta)=\frac{\lambda}{2}(\theta-\theta^*)^2
$$

where \(\lambda>0\) determines the curvature of the function. Its derivative is:

$$
\frac{dJ}{d\theta}=\lambda(\theta-\theta^*)
$$

The gradient descent update becomes:

$$
\theta_{k+1}=\theta_k-\alpha\lambda(\theta_k-\theta^*)
$$

Subtracting \(\theta^*\) from both sides gives:

$$
\theta_{k+1}-\theta^*=(1-\alpha\lambda)(\theta_k-\theta^*)
$$

Thus, the parameter error is multiplied by \((1-\alpha\lambda)\) at each step. For the error magnitude to decrease over iterations, we need:

$$
|1-\alpha\lambda|<1
$$

Therefore:

$$
\boxed{0<\alpha<\frac{2}{\lambda}}
$$

This is the convergence condition for the one-dimensional quadratic function above. For multidimensional quadratic functions, the stability bound depends on the largest eigenvalue of the Hessian matrix.

### 6.3. Three Behaviors Based on the Error Factor

| Learning-rate range | Factor \(1-\alpha\lambda\) | Behavior |
|---|---:|---|
| \(0<\alpha<1/\lambda\) | Between 0 and 1 | Approaches the minimum without overshooting |
| \(\alpha=1/\lambda\) | Zero | Reaches the minimum in one step for this simple quadratic |
| \(1/\lambda<\alpha<2/\lambda\) | Between −1 and 0 | Overshoots the minimum but converges while oscillating |
| \(\alpha=2/\lambda\) | −1 | Persistent oscillation without error reduction |
| \(\alpha>2/\lambda\) | Less than −1 | Increasing error magnitude and divergence |

### 6.4. Connection to the Sensor Calibration Example

For the MSE function in the calibration example, the second derivative is 2. We can therefore compare it with the quadratic form above using \(\lambda=2\). The convergence condition is:

$$
0<\alpha<1
$$

Consequently:

- \(\alpha=0.1\): slow convergence without overshooting;
- \(\alpha=0.5\): reaches the minimum in one step;
- \(\alpha=0.9\): overshoots the minimum and approaches it while oscillating;
- \(\alpha=1.5\): instability and divergence.

For the data in this lesson, the exact solution is \(\theta^*=2.08\). With a learning rate of 0.5, the update reaches the solution in one step because the gradient is linear and the curvature is constant.

> **Interpreting results:** The number of iterations depends on the stopping criterion, initial value, and convergence-checking procedure. Getting close to the solution is not the same as reaching it exactly.

---

## 7. Stationary Points, Minima, and Maxima

An important point in optimization is that a zero gradient does not necessarily mean that a minimum has been found.

### 7.1. Stationary Points

For a one-dimensional function, any point at which the derivative is zero is called a **stationary point**:

$$
\frac{dJ}{d\theta}=0
$$

Such a point may be:

- A local minimum;
- A local maximum;
- A stationary inflection point, or a point that may exhibit saddle-like behavior in higher dimensions.

### 7.2. Types of Points

| Type | Simple description | Behavior around the point |
|---|---|---|
| Local minimum | No nearby point has a lower value | The function forms a valley locally |
| Global minimum | No point in the domain has a lower value | The lowest value over the entire domain |
| Local maximum | No nearby point has a higher value | The function forms a peak locally |
| Saddle point | A minimum in some directions and a maximum in others | Neither a local minimum nor a local maximum |

For a twice-differentiable one-dimensional function, the second derivative can help classify a stationary point:

$$
J'(\theta^*)=0,\qquad J''(\theta^*)>0
$$

When the second condition holds, the point is a strict local minimum. If:

$$
J'(\theta^*)=0,\qquad J''(\theta^*)<0
$$

the point is a strict local maximum. If the second derivative is zero, this test alone is inconclusive.

---

## 8. The Double-Well Function and the Effect of the Initial Point

### 8.1. Defining the Function

Consider the following function:

$$
J(\theta)=(\theta^2-1)^2
$$

Its derivative is:

$$
J'(\theta)=4\theta(\theta^2-1)
$$

To find the stationary points, set the derivative to zero:

$$
4\theta(\theta^2-1)=0
$$

The three stationary points are:

$$
\theta=-1,\quad \theta=0,\quad \theta=+1
$$

The function values at these points are:

$$
J(-1)=0,\qquad J(0)=1,\qquad J(+1)=0
$$

Therefore, \(-1\) and \(+1\) are two equal global minima, while zero is a local maximum.

> **Important conceptual clarification:** Both the left and right valleys are global minima. The point at zero is not a local minimum; it is a local maximum. The term *multi-minimum function* is therefore more accurate for describing this function.

### 8.2. Why Does the Initial Point Matter?

Gradient descent uses local information. At each iteration, it considers the slope at the current point and moves accordingly. For the double-well function:

- Starting to the left of zero generally leads to the left-hand valley.
- Starting to the right of zero generally leads to the right-hand valley.
- Starting exactly at zero results in no movement because the derivative is zero, even though zero is not a minimum.

### 8.3. Basins of Attraction

A **basin of attraction** is the set of initial points from which the algorithm converges to a particular minimum. For the symmetric double-well function and a suitable learning rate, negative initial points are attracted to the left minimum, while positive initial points are attracted to the right minimum. Zero is a special case because its gradient is exactly zero.

```mermaid
flowchart TD
    A[Choose Initial Point θ₀] --> B{Sign of θ₀}
    B -->|Negative| C[Move Toward Left Valley]
    B -->|Positive| D[Move Toward Right Valley]
    B -->|Exactly Zero| E[Zero Gradient; No Movement]
    C --> F[Minimum at θ = −1]
    D --> G[Minimum at θ = +1]
    E --> H[Local Maximum at θ = 0]
```

### 8.4. Comparing Different Initial Points

| Initial point | Expected behavior | Final point in the example |
|---:|---|---:|
| \(-0.6\) | Moves toward the left valley | Approximately \(-1\) |
| \(0\) | Zero gradient; stops | \(0\) |
| \(+0.6\) | Moves toward the right valley | Approximately \(+1\) |

This table illustrates the expected behavior for a suitable learning rate. The numerical final value may depend on the number of iterations, learning rate, and stopping criterion.

### 8.5. Does Gradient Descent Always Find the Global Minimum?

No. In general, gradient descent is not guaranteed to find the global minimum of a non-convex function. The result may depend on:

- The initial point;
- The shape of the objective function;
- The learning rate;
- The presence of stationary points and flat regions;
- The gradient computation method and stopping criterion.

Common approaches for reducing sensitivity to the initial point include:

1. **Multiple random restarts:** Run the algorithm from several initial points and compare the resulting solutions.
2. **Changing the optimization method:** Methods such as Momentum or adaptive optimizers may improve optimization behavior, but they do not provide a general guarantee of finding the global minimum.
3. **Using problem knowledge:** Choose feasible parameter ranges and reasonable initial values based on physical or engineering knowledge.

---

## 9. Gradients in More Than One Dimension: Contour Plots

For a function of two parameters, its values can be represented using a three-dimensional surface or contour lines. **Contour lines** connect points that have the same function value.

In a contour plot, the gradient is perpendicular to the contour lines and points toward increasing function values. Gradient descent therefore moves in the opposite direction.

### 9.1. A Simple Two-Dimensional Example

Consider:

$$
J(\theta_0,\theta_1)=\theta_0^2+4\theta_1^2
$$

Its gradient is:

$$
\nabla J(\theta_0,\theta_1)
=
\begin{bmatrix}
2\theta_0\\
8\theta_1
\end{bmatrix}
$$

At the point \((1,1)\):

$$
\nabla J(1,1)=
\begin{bmatrix}
2\\
8
\end{bmatrix}
$$

Therefore, the direction of decrease is opposite to this vector:

$$
-\nabla J(1,1)=
\begin{bmatrix}
-2\\
-8
\end{bmatrix}
$$

With a learning rate of \(\alpha=0.1\), the parameter update is:

$$
\begin{bmatrix}
\theta_0^{(new)}\\
\theta_1^{(new)}
\end{bmatrix}
=
\begin{bmatrix}
1\\
1
\end{bmatrix}
-0.1
\begin{bmatrix}
2\\
8
\end{bmatrix}
$$

$$
\boxed{(\theta_0^{(new)},\theta_1^{(new)})=(0.8,0.2)}
$$

The function value at the initial point is:

$$
J(1,1)=1+4=5
$$

At the new point, it is:

$$
J(0.8,0.2)=0.8^2+4(0.2)^2=0.8
$$

Thus, the objective value decreases from 5 to 0.8 in this step.

---

## 10. Types of Gradient Descent in Machine Learning

In machine learning, the loss function is usually defined over a large number of samples. Different ways of using these samples to compute the gradient lead to several common variants.

Suppose the dataset contains \(N\) samples, and the loss for sample \(i\) is denoted by \(L_i(\theta)\). The objective is the mean of the sample losses:

$$
J(\theta)=\frac{1}{N}\sum_{i=1}^{N}L_i(\theta)
$$

### 10.1. Batch Gradient Descent

In this method, all training samples are used for each parameter update:

$$
\theta_{k+1}=\theta_k-\alpha\frac{1}{N}\sum_{i=1}^{N}\nabla L_i(\theta_k)
$$

**Characteristics:**

- The gradient is computed using the entire training dataset.
- Updates are generally less noisy.
- Each iteration can be computationally expensive for very large datasets.

### 10.2. Stochastic Gradient Descent (SGD)

In this method, one sample is used at each step:

$$
\theta_{k+1}=\theta_k-\alpha\nabla L_i(\theta_k)
$$

The sample \(i\) is selected at each iteration.

**Characteristics:**

- Each update is less expensive.
- The optimization path is noisier because it uses only one sample.
- The noise may sometimes help the algorithm move out of flat regions, but oscillations may persist near a minimum.

### 10.3. Mini-batch Gradient Descent

This method uses a small subset of the data at each step:

$$
\theta_{k+1}
=\theta_k-\alpha\frac{1}{B}
\sum_{i\in\mathcal{B}}\nabla L_i(\theta_k)
$$

where:

- \(B\): mini-batch size;
- \(\mathcal{B}\): the set of samples selected for the current update.

This method balances computational cost and gradient stability and is widely used to train neural networks.

### 10.4. Comparing the Three Methods

| Method | Samples per update | Advantage | Limitation |
|---|---:|---|---|
| Batch GD | Entire dataset | Less noisy gradient | High computational cost per step |
| SGD | One sample | Fast, inexpensive updates | High variance and noisy updates |
| Mini-batch GD | A subset of the data | Balance between speed and stability | Requires choosing a batch size |

---

## 11. Connections to Biomedical Engineering and Real-World Applications

### 11.1. Sensor Calibration

ECG, blood pressure, temperature, and SpO₂ sensors may produce measurement errors for various reasons. In a simple model, bias or conversion coefficients can be estimated by minimizing the difference between device outputs and reference values.

For example, consider a linear calibration model:

$$
\hat{y}=\theta_0+\theta_1x
$$

The parameters \(\theta_0\) and \(\theta_1\) can be estimated by minimizing the squared error:

$$
J(\theta_0,\theta_1)
=\frac{1}{N}\sum_{i=1}^{N}
(y_i-\theta_0-\theta_1x_i)^2
$$

### 11.2. Biomedical Signal Processing

In the design of some filters or noise-removal models, parameters such as filter coefficients can be adjusted. These parameters can be selected to minimize the difference between a reference signal and the processed output.

### 11.3. Medical Imaging

In some image reconstruction problems, model parameters or the reconstructed image itself are obtained by minimizing an objective that combines data error and regularization constraints. Gradients can be used to iteratively refine the solution.

### 11.4. Neural Network Training

In neural networks, learnable parameters include weights and biases. The loss function measures the difference between the model's predictions and the target labels or values. An optimization algorithm uses gradients to update these parameters.

If all network parameters are collected into a vector \(\theta\), the general update rule remains:

$$
\theta_{k+1}=\theta_k-\alpha\nabla J(\theta_k)
$$

In neural networks, gradients are usually computed using **backpropagation**. Backpropagation is a method for computing gradients; gradient descent or another optimization algorithm uses those gradients to update the parameters.

> **Important distinction:** Backpropagation and gradient descent are not the same. Backpropagation computes the gradients; gradient descent uses them to update the parameters.

### 11.5. Engineering and Safety Considerations

In medical systems, parameter optimization alone does not replace validation, standardized calibration, or clinical evaluation. The learning rate and stopping criteria should be selected with numerical stability, independent data, and safety requirements in mind. The examples in this lesson are educational and should not be treated as clinical calibration procedures.

---

## 12. Common Errors and Misconceptions

| Misconception | Correct explanation |
|---|---|
| The gradient points toward the minimum. | The gradient points toward the steepest local increase; its negative points toward local decrease. |
| Every point with a zero gradient is a minimum. | It may be a minimum, maximum, or saddle/stationary point. |
| A larger learning rate is always faster. | A large learning rate may cause severe oscillation or divergence. |
| Gradient descent always finds the global minimum. | For non-convex functions, the result depends on the initial point and function shape. |
| A decrease in loss in one step proves convergence. | The behavior over multiple iterations and the stopping criterion must be examined. |
| Backpropagation is the same as gradient descent. | Backpropagation computes gradients; gradient descent updates parameters. |
| The learning rate is only relevant to neural networks. | It plays a role in general gradient-based optimization methods. |

---

## 13. In-Class Activities and Workshop

### Activity 1: Moving Along a Quadratic Function

Consider:

$$
J(\theta)=(\theta-2)^2
$$

The initial value is \(\theta_0=0\), and the learning rate is \(\alpha=0.4\).

1. Calculate the derivative of the function.
2. Compute the first three steps by hand.
3. Calculate the objective value at each step.
4. Explain why the parameter approaches 2.

### Activity 2: Comparing Learning Rates

For the function in Activity 1, examine the following learning rates:

$$
\alpha\in\{0.1,\ 0.5,\ 0.9,\ 1.0,\ 1.2\}
$$

Predict the behavior of the algorithm for each learning rate, then verify your predictions by calculating several steps. For this function, the stability condition is:

$$
0<\alpha<1
$$

### Activity 3: The Double-Well Function

Consider:

$$
J(\theta)=(\theta^2-1)^2
$$

1. Calculate the derivative.
2. Find the stationary points.
3. Classify each point.
4. Compare the behavior when starting from \(-0.6\), zero, and \(+0.6\).
5. Explain why starting exactly at zero differs from starting at a value very close to zero.

### Activity 4: A Biomedical Engineering Application

Suppose a sensor has been measured at several reference points. Calculate the differences between the sensor outputs and the reference values, then estimate the constant bias using the mean of these differences. Explain why using several samples is preferable to relying on a single sample when measurement noise is present.

---

## 14. Self-Assessment Questions

### Part A: Conceptual

1. What is the main difference between discrete and continuous state spaces?
2. Why is it usually impractical to examine every state in a continuous space?
3. What information does the gradient provide about an objective function?
4. Why does the gradient descent update rule use a negative sign?
5. Does a zero gradient always mean that a minimum has been reached? Explain.
6. What is the difference between a local minimum and a global minimum?

### Part B: Analytical

7. How does a very small learning rate affect the convergence speed?
8. What behavior may occur if the learning rate exceeds the stable range?
9. Why does the initial point affect the final minimum in the double-well function?
10. Why is starting exactly at \(\theta=0\) problematic for the double-well function?
11. What are the differences between Batch GD, SGD, and Mini-batch GD?
12. What are the different roles of backpropagation and gradient descent in neural network training?

### Part C: Computational

13. Calculate the derivative of:

$$
J(\theta)=3\theta^2+2\theta-5
$$

14. For the function in Question 13, calculate the first three gradient descent steps using \(\theta_0=0\) and \(\alpha=0.2\).

15. If the objective function is:

$$
J(\theta_0,\theta_1)=\theta_0^2+4\theta_1^2
$$

write its gradient with respect to both parameters.

---

## 15. Assignments

### Assignment 1: Optimizing a Quadratic Function

Consider:

$$
J(\theta)=3\theta^2+2\theta-5
$$

1. Derive the function's derivative.
2. Find the global minimum by setting the derivative to zero.
3. Manually calculate the first three steps using \(\alpha=0.2\) and \(\theta_0=0\).
4. Report the results in a table containing the iteration number, parameter value, gradient, and objective value.

### Assignment 2: Changing the Calibration Data

Suppose the differences between sensor readings and reference values for five samples are:

$$
[12.5,\ 17.0,\ 22.3,\ 27.2,\ 32.1]
$$

1. Calculate the mean difference as an estimate of the bias.
2. Write the MSE function in terms of the bias parameter.
3. Derive the gradient of the function.
4. Explain which learning rate could approach the solution in fewer steps and why.

### Assignment 3: The Effect of the Learning Rate on the Double-Well Function

For the function:

$$
J(\theta)=(\theta^2-1)^2
$$

Increase the learning rate from 0.05 to 0.4. Compare the optimization behavior for several initial points. Determine whether increasing the learning rate necessarily improves the result.

**Submission format:** A PDF file containing calculations, tables, and a brief explanation of the results.

---

## 16. Lesson Summary

- In a continuous state space, variables can take real values, so examining every possible state is impractical.
- The objective function assigns a numerical value to the quality of each candidate solution.
- The derivative describes the rate of change in one dimension, while the gradient points toward the steepest local increase.
- Gradient descent reduces the objective by moving in the direction opposite to the gradient.
- The learning rate determines the step size; an unsuitable value can cause slow progress, oscillation, or divergence.
- A zero gradient does not necessarily indicate a minimum.
- In non-convex functions, the initial point can change the algorithm's destination.
- Gradient descent is one of the fundamental ideas behind training machine learning models and neural networks.

### One Sentence to Remember

**The gradient indicates the direction in which a function increases most rapidly; gradient descent moves in the opposite direction to reduce the objective value.**

---

## 17. Glossary

| English Term | Definition |
|---|---|
| State Space | The set of all possible states of a problem |
| Discrete Space | A space consisting of separate, distinct states |
| Continuous Space | A space whose variables can take continuous real values |
| Objective Function | A function used to evaluate a candidate solution |
| Loss Function | A function that measures a model's prediction error |
| Cost Function | A function that is typically defined for minimization |
| Derivative | The rate of change of a function with respect to one variable |
| Partial Derivative | The derivative with respect to one of several variables |
| Gradient | The vector of a function's partial derivatives |
| Gradient Descent | An iterative method that moves opposite to the gradient |
| Learning Rate | A coefficient that determines the step size |
| Convergence | The process of approaching a solution or stable region |
| Divergence | The process of moving away from a solution or experiencing uncontrolled growth in error |
| Local Minimum | A minimum relative to nearby points |
| Global Minimum | The minimum over the entire function domain |
| Local Maximum | A maximum relative to nearby points |
| Stationary Point | A point at which the derivative or gradient is zero |
| Saddle Point | A point that behaves like a minimum in some directions and a maximum in others |
| Curvature | A measure of how the slope of a function changes |
| Mean Squared Error | The mean of the squared differences between predictions and target values |
| Batch Gradient Descent | Gradient descent using the entire dataset for each update |
| Stochastic Gradient Descent | Gradient descent using one sample for each update |
| Mini-batch | A subset of data used to compute a gradient |
| Backpropagation | A method for computing gradients in neural networks |
| Early Stopping | Stopping training based on a validation criterion |

---

## 18. Suggested Reading

- Russell & Norvig (2016), the section on local search in continuous spaces.
- Liu (2017), material on the application of gradient descent in machine learning.
- Boyd & Vandenberghe (2004), *Convex Optimization*, Chapter 9, particularly the introduction to gradient methods.
- For the connection to neural networks, review backpropagation and optimization methods in deep learning references.

---

<a class="lab-cta" href="../labs/gradient-descent-lab/index.html" target="_self">Open the Gradient Descent Lab</a>
