---
title: Privacy Waves
date: 2026-12-19
---

Which of these started out as a checkerboard?

[![Two histograms with r = −0.16. Laplace per cell shows a checkerboard, Private moments a smooth gradient.](/assets/waves.png)](/assets/waves.png)

Both. Same 250,000 points, same privacy budget (ε = 1), same random seed (42).

On [waves.xmit.dev](https://waves.xmit.dev/) you can paint a joint probability distribution, draw a sample from it, then try a few ways of generating synthetic data with differential privacy. The smaller ε, the less influence any one point can have on the odds of getting a particular result.

I cheated and picked _Checkerboard_ from the dropdown.

On the left, we add Laplace noise to the count in each of the 256 cells. On the right, we add it to just 5 numbers, the averages of X, Y, X², Y² and XY, then fit a distribution to those.

Those 5 averages are all you need to work out Pearson's correlation coefficient, which rounds to −0.16 in both plots. To get the checkerboard back, though, you'd have to move 1.5% of the probability mass on the left and 42.4% on the right.

My favourite bit? Run _Private moments_ on its own and scroll down to _Where the grid changed_. There's your checkerboard.
