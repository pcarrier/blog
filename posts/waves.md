---
title: Privacy Waves
date: 2026-12-19
---

How much accuracy do you give up for differential privacy? Depends what you want to measure.

[Privacy Waves](https://waves.xmit.dev/) lets you explore that trade-off in your browser. Paint a distribution on a grid, with brighter cells for more frequent combinations of X and Y. The tool draws a sample from it, adds noise to some statistics, then uses those noisy statistics to generate synthetic data.

The privacy budget ε limits how much changing a single observation can affect the odds of getting any particular result. A smaller ε gives you stronger privacy.

Here I used the _Checkerboard_ preset to compare two methods on the same sample of 250,000 points, with ε = 1 and random seed 42.

[![Both histograms have r = −0.16. Laplace per cell shows a checkerboard on the left. Private moments shows a smooth gradient on the right.](/assets/waves.png)](/assets/waves.png)

On the left, we add Laplace noise to the count in each of the 256 cells. On the right, we add it to the averages of X, Y, X², Y² and XY, then fit a distribution to those 5 numbers.

You can work out Pearson's correlation coefficient from those averages alone. It rounds to −0.16 in the original sample and in both synthetic samples.

Now ask a different question. What fraction of the points fall on the 8 light squares of the original checkerboard? I get 93.9% in the original sample, 93.9% on the left and 51.5% on the right.

Try putting _Noise method_ in columns and _Sample size_ in rows under [Compare settings](https://waves.xmit.dev/#sweep). What happens when you only have a few hundred points to spread across 256 cells?
