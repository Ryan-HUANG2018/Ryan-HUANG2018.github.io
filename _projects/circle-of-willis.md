---
layout: simulation
title: Blood flow in the circle of Willis with a blocked carotid artery
description: A 1D–0D model of the arteries that supply the brain, showing how flow is rerouted when the right internal carotid artery is blocked, checked against published results.
importance: -0.02 # SIM-09 (Ryan, 2026-12-22)
badge: INTERACTIVE # card badge; the project page has the interactive map
category: Cardiovascular
tags: ["1D–0D", "Haemodynamics", "Verification"]
stack: ["svOneDSolver", "Windkessel outlets", "Python"]
summary: >
  A one-dimensional model of 33 arterial segments from the heart to the brain. When the right internal carotid artery is
  blocked, the communicating arteries of the circle of Willis reroute blood to that side. Mean flows in the six
  cerebral arteries agree with the published model within 2.1%.
img: assets/img/circle-of-willis/card.jpg
params:
  - { label: Network, value: "33 segments, 11 outlets" }
  - { label: Model, value: "1D elastic arteries + 0D (RCR) outlets" }
  - { label: Cases, value: "Normal · right ICA blocked" }
  - { label: "Mean cerebral flows vs published model", value: "within 2.1%" }
---

## Problem

The circle of Willis is a ring of arteries at the base of the brain. When the ring is complete and every supplying artery is open, its communicating arteries carry very little net flow, but when one of the main supplying arteries is blocked they become the detour that keeps the brain supplied. How well that detour works depends on the anatomy, so it has to be computed for the whole network, from the heart to the brain, rather than for one vessel.

## Setup

The network is that of Alastruey et al. (2007): 33 elastic arterial segments, from the ascending aorta to the anterior, middle and posterior cerebral arteries, with a resistance–compliance–resistance (RCR) model at each of the 11 outlets. Geometry, wall stiffness and outlet parameters are taken from the paper unchanged; nothing was tuned to match its results. The flow is pulsatile, with a prescribed ejection from the heart once per second.

I solved it with svOneDSolver, the open-source one-dimensional solver of SimVascular, and checked it with a separate finite-volume code written directly from the equations in the paper.

## Interactive map

Switch between the normal case and the blocked right internal carotid artery (ICA), and click an artery to see its flow over one heartbeat.

<div class="rh-figs is-single">
  <iframe src="{{ '/assets/html/circle-of-willis/index.html' | relative_url }}" title="Interactive map of the flow in the circle of Willis, normal and with the right internal carotid artery blocked" loading="lazy" style="width: 100%; height: 620px; border: 0; background: transparent;"></iframe>
</div>

The mean flows are those of the svOneDSolver model below. The mean flows of the two codes agree within 0.002 ml/s; at single instants they differ by up to 0.3 ml/s in the left ICA and 0.15 ml/s in the communicating arteries, so the waveforms are less certain than the means.

## Results

**Where the blood goes.** With the right internal carotid artery (ICA) blocked, the flow in the anterior communicating artery changes direction and rises from 0.05 to 1.69 ml/s, which also reverses the flow in the first segment of the right anterior cerebral artery. The right posterior communicating artery supplies another 0.78 ml/s from the back of the brain. The left ICA carries 54% more than before. Despite the detour, the right middle cerebral artery still loses 15% of its flow, the most of the six.

<div class="rh-figs is-single is-dark">
  <figure>
    <img src="{{ '/assets/img/circle-of-willis/flow_map_dark.png' | relative_url }}" alt="Sketch of the circle of Willis with the mean flow in each artery, (a) normal and (b) with the right internal carotid artery blocked; in (b) flow crosses the anterior communicating artery from the left side of the body to the right and enters the right side through the right posterior communicating artery" loading="lazy">
    <figcaption>Mean flow rates in ml/s, (a) normal and (b) with the right ICA blocked at its mid point. Line width follows the flow rate; the right side of the body is on the left. Red: arteries whose flow rose by more than 20% or changed direction. Sketch, not to scale. ACA, MCA, PCA: anterior, middle and posterior cerebral arteries; ACoA, PCoA: anterior and posterior communicating arteries; BA: basilar artery; VA: vertebral artery.</figcaption>
  </figure>
</div>

**Comparison with the published model.** In both cases the mean flows in the six cerebral arteries are within 2.1% of the published values; for the blocked case, these are the published normal flows reduced by the percentages printed in the paper. With the ICA blocked, the anterior and right posterior communicating arteries differ by 0.9% and 2.8% from values read off a published plot. In the normal case the two posterior communicating arteries carry so little flow, about 0.01 ml/s, that the published two-decimal values allow no meaningful percentage; the differences are at most about 0.005 ml/s.

<div class="rh-figs is-single is-dark">
  <figure>
    <img src="{{ '/assets/img/circle-of-willis/mean_flows_dark.png' | relative_url }}" alt="Mean flow rates in the six cerebral arteries and the three communicating arteries, normal and with the right internal carotid artery blocked, compared with Alastruey et al. (2007)" loading="lazy">
    <figcaption>Mean flow rates: (a) cerebral arteries, (b) communicating arteries. Filled symbols: present model; open circles: Alastruey et al. (2007). R and L: right and left. The paper gives no mean value for the left PCoA with the ICA blocked.</figcaption>
  </figure>
</div>

**Checks.** Halving the time step, doubling the element size in the longer vessels or refining the short vessels changes the mean flows in these nine arteries by less than 0.001 ml/s, and the two codes agree within 0.002 ml/s.

## Limits

The outlet resistances are fixed, so the model leaves out autoregulation, the widening of small arteries that would normally recover part of the lost flow. The comparison is with another model, not with measurements.

## Reference

Alastruey, J., Parker, K. H., Peiró, J., Byrd, S. M. and Sherwin, S. J. (2007). Modelling the circle of Willis to assess the effects of anatomical variations and occlusions on cerebral flows. _Journal of Biomechanics_ 40(8), 1794–1805. [doi:10.1016/j.jbiomech.2006.07.008](https://doi.org/10.1016/j.jbiomech.2006.07.008)
