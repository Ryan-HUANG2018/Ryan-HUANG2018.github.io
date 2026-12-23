---
layout: simulation
title: 3D flow in the communicating arteries of the brain
description: Steady 3D simulations of eight communicating arteries from five patients, used to correct the pressure loss in a 1D model of the circle of Willis.
importance: -0.01
badge: INTERACTIVE # card badge; the project page has the 3D viewer
category: Cardiovascular
tags: ["3D", "Haemodynamics", "Image-based"]
stack: ["FEM", "GPU", "svOneDSolver", "C++", "Python"]
summary: >
  One-dimensional models of the brain's arteries use a simple friction formula for the short communicating arteries that
  carry the detour when a carotid artery is blocked. In eight of these arteries, at the flow rate of the 1D model, 3D
  simulations gave a pressure loss between 0.44 and 3.4 times that formula. A general correction rule failed its test.
img: assets/img/communicating-arteries-3d/card.jpg
params:
  - { label: Geometry, value: "8 arteries, 5 patients (public CT angiography data)" }
  - { label: Flow, value: "Steady, Newtonian, rigid walls" }
  - { label: Cases, value: "24 · three flow rates per artery" }
  - { label: "3D pressure loss / 1D formula, at the 1D flow rate", value: "0.44 to 3.4" }
---

## Problem

When one of the main arteries of the neck is blocked, the communicating arteries of the [circle of Willis]({{ '/projects/circle-of-willis/' | relative_url }}) carry the detour. A one-dimensional (1D) model gives them the friction of a straight tube. Real communicating arteries are short, curved and uneven, and join larger vessels at sharp angles. How far off is the 1D pressure loss, and can one rule correct it?

## Setup

The geometries come from the CT angiography surfaces of five patients in a public dataset, chosen to cover five variants of the circle. The surfaces were smoothed, and a small region around each communicating artery was cut out: four right posterior communicating arteries (RPCoA) and four anterior communicating arteries (ACoA). The flow rates are those of a 1D model of the same patient with the right internal carotid artery blocked, multiplied by 0.5, 1 and 1.5.

The steady 3D flow was computed with my finite element solver on the GPUs of the NCI Gadi supercomputer.

<div class="rh-figs is-single is-dark">
  <figure>
    <img src="{{ '/assets/img/communicating-arteries-3d/overview_dark.png' | relative_url }}" alt="Two circles of Willis seen from above with the region cut out for the 3D simulation in red, and the computed streamlines inside each region coloured by speed" loading="lazy">
    <figcaption>(a, c) The circle of Willis of patients 007 and 009, seen from above, with the region cut out for the 3D simulation in red; the cross marks the blocked right internal carotid artery, and the darker piece is the rest of that artery. (b, d) Computed streamlines in those regions, coloured by speed, at the flow rate of the 1D model; panel (d) is seen from a different angle than (c). R, L: right and left. ACA, MCA, PCA: anterior, middle and posterior cerebral arteries; ICA: internal carotid artery; BA: basilar artery; PCoA, ACoA: posterior and anterior communicating arteries; A1, A2, P1, P2: first and second segments of the ACA and PCA.</figcaption>
  </figure>
</div>

## Interactive 3D view

All eight arteries at the three flow rates: streamlines coloured by speed, or the pressure on the wall.

<div class="rh-figs is-single">
  <iframe src="{{ '/assets/html/communicating-arteries/index.html' | relative_url }}" title="Interactive 3D view of the flow in eight communicating arteries" loading="lazy" style="width: 100%; height: 760px; border: 0; background: transparent;"></iframe>
</div>

## Results

**No fixed factor.** At the flow rate of the 1D model, the 3D pressure loss is between 0.44 and 3.4 times the 1D formula. The ratio grows with the flow rate, because losses in bends and at sudden expansions increase faster than friction does.

<div class="rh-figs is-single is-dark">
  <figure>
    <img src="{{ '/assets/img/communicating-arteries-3d/pressure_loss_dark.png' | relative_url }}" alt="Left: ratio of the 3D pressure loss to the 1D formula for eight communicating arteries at three flow rates. Right: ratio of the correction rule to the 3D loss, close to one for the four arteries used to choose the rule and far from one for the four test arteries" loading="lazy">
    <figcaption>(a) Pressure loss in 3D divided by the 1D formula, (b) the correction rule divided by the 3D loss. The numbers are patient numbers in the dataset. The loss is measured from 2.5 mm upstream of the communicating artery to 2–4 mm behind it. The 1D formula covers the first 2.5 mm and the artery itself, as in the network model.</figcaption>
  </figure>
</div>

**A general rule failed.** I looked for a rule that needs only the vessel geometry and the 1D flow, so that new patients would not need a 3D simulation. It was chosen on four arteries, where it came within 18%. Its predictions for the other four were stored before their 3D runs, and they were wrong by −68% to +184%. The rule is therefore not used.

**Small effect on the brain's main arteries, large effect in one detour.** Each artery can still be corrected with its own 3D result. Putting that result back into the pulsatile 1D model changes the mean flows in the six cerebral arteries by at most 5%. Six of the eight communicating arteries also change by 5% or less, but the flow in one RPCoA drops by 14% and in another rises by 52%. The 52% is an estimate: the corrected flow is 2.5% above the highest flow rate computed in 3D for that artery, and it has not been recomputed.

<div class="rh-figs is-single is-dark">
  <figure>
    <img src="{{ '/assets/img/communicating-arteries-3d/flow_change_dark.png' | relative_url }}" alt="Change of mean flow in each corrected communicating artery and in the right middle cerebral artery; all changes are within ten percent except plus 52 percent in the RPCoA of patient 039 and minus 14 percent in the RPCoA of patient 028" loading="lazy">
    <figcaption>Change of mean flow when the 3D pressure loss replaces the 1D formula in one communicating artery at a time, with the right internal carotid artery blocked. MCA: middle cerebral artery. The band marks ±10%.</figcaption>
  </figure>
</div>

**Checks.** The flow rates into and out of each region agree within 0.2%. A finer mesh, 552,000 nodes instead of 173,000, changed the pressure loss of the one artery tested by 1.1%. One case, the ACoA of patient 028 at the highest flow rate, did not become steady, so its value, which gives the +184% above, is the least certain. Without it the largest overestimate is +172%.

## Limits

There are only eight arteries, and one patient for each variant of the circle. The flow is steady; pulsatile flow has not been computed. In the 1D model only the circle itself has the patient's geometry; the inflow from the heart, the neck arteries and the outlet resistances are literature values, so the flow rates are not those of the patients. For the short ACoA the ratio also depends on where the loss is measured. There are no pressure or flow measurements to compare with.

Research results that illustrate the method, not for clinical use or diagnosis.

## Data and licence

The vessel surfaces and centrelines are from Musio et al., _Circle of Willis Centerline Graphs: A Dataset and Baseline Algorithm_ (2025), [arXiv:2510.13720](https://arxiv.org/abs/2510.13720), [doi:10.5281/zenodo.17358162](https://doi.org/10.5281/zenodo.17358162), released under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). They are derived from the TopCoW dataset: Yang et al., _The TopCoW Challenge: Topology-Aware Circle of Willis Segmentation for CT and MR Angiography_, [arXiv:2312.17670](https://arxiv.org/abs/2312.17670). Changes made here: smoothing, remeshing, cutting out regions and extending their ends. The interactive view, the first figure and the preview image of this page are shared under the same licence.
