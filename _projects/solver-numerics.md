---
layout: simulation
title: Faster and more accurate numerics for my blood-flow solver
description: New linear solvers and an incremental pressure correction for the C++ port of my master's finite element code, checked against exact solutions and timed on an aneurysm.
importance: -0.04 # SIM-08, after the aneurysm page; placement not yet confirmed by Ryan
category: Cardiovascular
tags: ["3D", "FEM", "Linear solvers", "Verification"]
stack: ["FEM", "OpenMP", "C++"]
summary: >
  I extended the C++ port of my master's blood-flow solver for finer meshes and larger time steps, with new linear
  solvers and an incremental pressure correction. In pulsatile pipe flow on the finest mesh, the wall shear stress
  error fell from 36% to 0.28%; on a 127,000-node aneurysm, three cardiac cycles take hours instead of days.
img: assets/img/solver-numerics/card.jpg
params:
  - { label: Pressure solver, value: CG + algebraic multigrid }
  - { label: Pressure iterations per step, value: "330–1200 → 13" }
  - { label: "WSS error, pulsatile pipe (finest mesh)", value: "36% → 0.28%" }
  - { label: "Three cycles, 127k nodes, 4 cores", value: "2–4 days → 3.7 h" }
---

## Problem

The [C++ port of my master's code]({{ '/projects/legacy-solver-port/' | relative_url }}) is a fractional-step finite element solver for blood flow. On the finer meshes and longer runs I need now, two parts of its original numerics limit the accuracy: the iterative solvers stop on the size of the last update rather than on the residual, and the projection scheme has an error proportional to the time step. On a 127,000-node aneurysm mesh, for example, the outflow through the three outlets differed from the inflow by 3.4–6.4%.

## Approach

I replaced the stopping test with a residual-based one, solved the linear systems with Krylov methods (with an algebraic multigrid preconditioner for the pressure equation), and added an incremental pressure correction, so that a steady solution no longer depends on the time step. On the aneurysm mesh the pressure equation now takes 13 iterations per step instead of 330–1200, and runs on one or four threads give bit-identical results. All of this is optional: with its default settings the code still reproduces the original program bit for bit, which a regression test checks.

I set the requirements, designed the verification tests and checked every result against its reference; as with the port, the code itself was written with an AI coding assistant.

## Results

**Time step in steady pipe flow.** With the original projection, a 16 times larger time step changed the wall shear stress by 5.6%; with the incremental pressure correction it leaves the wall shear stress the same to four significant figures.

**Pulsatile pipe flow (Womersley).** A sinusoidal inflow at Womersley number 4 and Re = 100, on three meshes, compared with the exact solution. With the new settings the errors fall as the mesh is refined; with the original settings they grow, probably because the original stopping test leaves more of the pressure error on a finer mesh. Changing one setting at a time shows where the error came from: the pressure solver first, then the projection scheme. Single precision is not the cause.

<div class="rh-figs is-single is-dark">
  <figure>
    <img src="{{ '/assets/img/solver-numerics/womersley_dark.png' | relative_url }}" alt="(a) Root-mean-square errors of wall shear stress and pressure gradient against the number of mesh nodes, with the original and the new settings; (b) errors on the coarsest mesh as the settings are changed one at a time from the original to the new" loading="lazy">
    <figcaption>Womersley flow, sinusoidal inflow, Womersley number 4, Re = 100. (a) Root-mean-square errors over the last cycle against the number of mesh nodes, 2,000 steps per cycle; solid lines and filled symbols: new settings; dashed lines and open symbols: original settings. (b) Coarsest mesh, 1,000 steps per cycle, changing one setting at a time from the original settings (top) to the new settings (bottom). Treating the outermost outlet nodes as wall nodes, also part of the new settings, made no difference. The runs with the original settings cover two cycles (three in (b)) and had not become periodic.</figcaption>
  </figure>
</div>

**Cost on an aneurysm.** Three cardiac cycles of flow through the [intracranial aneurysm]({{ '/projects/intracranial-aneurysm/' | relative_url }}) on its 127,000-node coarse mesh, on four cores of a cloud virtual machine. The original settings were fast but not accurate enough: the outflow differed from the inflow by several per cent. Solving every system accurately fixed that but took days; the new solvers, and the larger time step they allow, brought it back to hours.

<div class="rh-figs is-single is-dark">
  <figure>
    <img src="{{ '/assets/img/solver-numerics/cost_dark.png' | relative_url }}" alt="Wall time for three cardiac cycles on the aneurysm mesh, falling from two to four days with diagonally preconditioned conjugate gradients to 3.7 hours with the new solvers and a six times larger time step" loading="lazy">
    <figcaption>Estimated wall time for three cardiac cycles (127,000 nodes, four cores), from the time per step measured over 100 steps (the last row from rest, the others continuing from step 400). Each row adds one change to the row above; all except the first solve every system accurately, in double precision. The last row still uses the original projection: at its time step, the peak wall shear stress is about 11% higher than at four times smaller steps (figure below).</figcaption>
  </figure>
</div>

**Time step and peak wall shear stress.** On the aneurysm, the area-averaged wall shear stress hardly depends on the time step, but its 99th percentile at peak systole fell by 5.0–5.6% with every halving of the time step under the original projection, with no sign of converging. With the incremental pressure correction, it changes by 2.2% from 10,000 to 20,000 steps per cycle and by 0.1% from 20,000 to 40,000. This is convergence in the time step on one mesh only: on finer meshes the wall shear stress of this case is still higher (see the [aneurysm page]({{ '/projects/intracranial-aneurysm/' | relative_url }})).

<div class="rh-figs is-single is-dark is-narrow">
  <figure>
    <img src="{{ '/assets/img/solver-numerics/dt_dark.png' | relative_url }}" alt="99th percentile of wall shear stress at peak systole on the aneurysm against the number of time steps per cardiac cycle: it keeps falling with the original projection and levels off at about 73.5 Pa with the incremental pressure correction, on this mesh" loading="lazy">
    <figcaption>99th percentile of the wall shear stress over the vessel wall at peak systole (<em>t</em>/<em>T</em> = 0.15 of the first cycle, started from rest), against the number of time steps per cardiac cycle. Open squares: original projection; filled circles: incremental pressure correction.</figcaption>
  </figure>
</div>

With the incremental pressure correction at 20,000 steps per cycle, three cycles on the same coarse mesh took 4.5 hours on eight cores of a supercomputer node; the outflow matched the inflow to 0.12% on average over each cycle (at most 0.27% at any saved instant).

## What comes next

A stronger preconditioner for the momentum equations would allow still larger time steps. Further speed-ups, including GPUs, will be added here once they are measured.
