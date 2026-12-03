---
layout: simulation
title: Faster and more accurate numerics for my blood-flow solver
description: Residual-based stopping, conjugate gradients with algebraic multigrid, BiCGStab and an incremental pressure correction for the C++ port of my master's finite element code, checked against exact solutions and timed on an aneurysm.
importance: -0.04 # SIM-08, after the aneurysm page; placement not yet confirmed by Ryan
category: Cardiovascular
tags: ["3D", "FEM", "Linear solvers", "Verification"]
stack: ["FEM", "OpenMP", "C++"]
summary: >
  The C++ port of my master's blood-flow solver reproduces the original bit for bit, including its weaknesses: every
  linear system is solved by SOR and stopped after a fixed small update, and the projection scheme has an error
  proportional to the time step. I replaced the stopping test and the solvers, and added an incremental pressure
  correction. In pulsatile pipe flow on the finest mesh, the wall shear stress error fell from 36% to 0.28%; on a 127,000-node aneurysm,
  three cardiac cycles take hours instead of days.
img: assets/img/solver-numerics/card.jpg
params:
  - { label: Pressure solver, value: CG + algebraic multigrid }
  - { label: Pressure iterations per step, value: "330–1200 → 13" }
  - { label: "WSS error, pulsatile pipe (finest mesh)", value: "36% → 0.28%" }
  - { label: "Three cycles, 127k nodes, 4 cores", value: "2–4 days → 3.7 h" }
---

## Starting point

The [C++ port of my master's code]({{ '/projects/legacy-solver-port/' | relative_url }}) is a fractional-step finite element solver with linear tetrahedra for both velocity and pressure. With its default settings it still reproduces the gfortran build of the original 90° bend program bit for bit; everything on this page is a new option in the input file, and a regression test checks that the defaults are unchanged. As with the port, an AI coding assistant wrote the code; I set the requirements and the tests, and checked each result against its reference.

Each time step solves 16 sparse linear systems (three more with the incremental pressure correction described below):

| Step                         | Systems | Matrix                                                                      |
| ---------------------------- | ------- | --------------------------------------------------------------------------- |
| Velocity-gradient projection | 9       | mass matrix _M_: symmetric positive definite, well conditioned              |
| Momentum prediction          | 3       | _K_ (below): non-symmetric (convection), rebuilt every step                 |
| Pressure Poisson equation    | 1       | stiffness matrix _D_: symmetric positive definite, condition number ~ *h*⁻² |
| Velocity correction          | 3       | mass matrix _M_                                                             |

$$
K = M + \Delta t\, A(\mathbf{u}) + \frac{\Delta t}{\mathrm{Re}}\, \operatorname{diag}(\mu)\, D
$$

The original code solves all 16 by SOR and stops when the largest change of any unknown in one sweep falls below a fixed threshold. For the pressure equation, whose condition number grows as the mesh is refined, this test is far too weak: a sweep changes the solution very little, so the test is met long before the equation is solved. In the pulsatile pipe flow below, the pressure solve stopped after a single sweep in about three quarters of the logged time steps. On a 127,000-node aneurysm mesh, the outflow through the three outlets differed from the inflow by 3.4–6.4%.

## Stopping on the residual

The first change was the stopping test. A system stops when its residual has fallen by a fixed factor, measured only over the free rows:

$$
\lVert \mathbf{b}_f - A\mathbf{x} \rVert \le \varepsilon \, \lVert \mathbf{b}_f - A_{fc}\,\mathbf{x}_c \rVert ,
$$

where the subscript _c_ marks the rows with a prescribed value (walls, inlet and, for the pressure, the outlets) and _f_ the free rows. The original code imposes prescribed values with a penalty factor of 10²⁰ on the diagonal, so the residual of those rows says nothing about convergence and is left out. The sums are accumulated in double precision. A tolerance of 10⁻⁶ needs a double-precision build: in single precision the residual stalls near 10⁻⁴. With this test the aneurysm's outflow matched its inflow to within 0.2%, but SOR became far too slow: on a bifurcation mesh, the first pressure solve alone took 5,786 sweeps.

## Pressure: conjugate gradients with algebraic multigrid

The pressure matrix is symmetric positive definite, so conjugate gradients (CG) apply. The penalty rows are removed from the iteration (their values are known), and the result is confirmed with a true residual in double precision before the solver stops. With a plain diagonal (Jacobi) preconditioner, CG still needed 330–1200 iterations per step on the aneurysm mesh.

The remedy is multigrid: a few smoothing sweeps remove the oscillatory part of the error, and a correction on a coarser level removes the smooth part, so that the number of iterations hardly grows with the mesh. With no hierarchy of geometric meshes available, the coarse levels are built from the matrix itself, by smoothed aggregation (Vaněk, Mandel and Brezina, 1996):

1. Neighbouring unknowns are grouped into small aggregates; each aggregate becomes one coarse unknown.
2. A tentative prolongation _T_ spreads each coarse value over the fine unknowns of its aggregate, as a normalised constant (the constant vector is the near-null space of the Poisson operator).
3. One weighted Jacobi step smooths the prolongation, where _D_<sub>A</sub> is the diagonal of _A_ and _ρ_ the spectral radius of _D_<sub>A</sub>⁻¹*A*, estimated by power iteration:

   $$
   P = \left(I - \frac{4/3}{\rho}\, D_A^{-1} A\right) T, \qquad A_c = P^{\mathsf T} A P .
   $$

4. This is repeated on _A_<sub>c</sub> until at most 500 unknowns remain, which are solved directly by a dense Cholesky factorisation.
5. Each CG iteration applies one V-cycle with two weighted Jacobi sweeps before and two after the coarse-level correction. The cycle is symmetric and positive definite, so it is a valid preconditioner for CG.

On the aneurysm mesh this gives three levels of 126,943, 7,786 and 95 unknowns, and an operator complexity of 1.20: all coarse levels together add only 20% to the non-zeros of the fine matrix. Because the pressure matrix does not change from step to step, the hierarchy is built once, in 0.3 s. Before implementing it, I compared preconditioners offline on a pressure system exported from the solver at step 400 (tolerance 10⁻⁶, started from the previous step's pressure):

| Preconditioner                                        | CG iterations |
| ----------------------------------------------------- | ------------- |
| Jacobi                                                | 419           |
| Classical (Ruge–Stüben) AMG                           | 46            |
| Smoothed aggregation, Jacobi smoothing 2 + 2 (chosen) | 8             |
| Smoothed aggregation, symmetric Gauss–Seidel 1 + 1    | 7             |

Gauss–Seidel smoothing saves one iteration, but it is sequential row by row: in parallel it is either slow or gives results that depend on the number of threads. Jacobi smoothing treats each row independently. These offline counts are only good for comparing the rows: a second script with nominally the same Jacobi 2 + 2 setting gave 13 iterations, and the cause of the difference was not found. In the solver, the pressure equation now takes 13 iterations per step instead of 330–1200, and its share of 100 time steps dropped from 53.5 s to 10.4 s.

## Mass-matrix systems: one pass over the matrix for many right-hand sides

The nine velocity-gradient projections and the three velocity corrections all use the mass matrix, which is well conditioned: Jacobi-preconditioned CG converges in about seven iterations per step, where SOR needed 14–16 sweeps plus a residual check. A sparse matrix–vector product spends most of its time reading the matrix from memory (about 19 MB for the aneurysm mesh), so the solver advances all systems that share a matrix together and multiplies each matrix entry by every search direction in one pass. The vectors are stored interleaved, so that the values belonging to one column sit on the same cache line, and the number of systems is a compile-time template parameter, so that the inner loop is unrolled. Each system's iterates stay bit-identical to solving it alone. Replacing SOR by CG in this form halved the time of these steps: from 24.1 s to 11.9 s for the projections, and from 9.3 s to 5.0 s for the corrections, per 100 time steps.

## Momentum: BiCGStab where SOR diverges

To save more time, the time step had to grow: the first aneurysm runs used 60,000 steps per cardiac cycle. With fewer steps, the momentum SOR itself diverged, not the flow. At 10,000 steps per cycle, the Gauss–Seidel iteration matrix of an exported momentum system has a spectral radius of about 1.105, and 34,556 of its 50,978 free rows are not diagonally dominant: the larger the time step, the larger the convection term _Δt A_ relative to the mass matrix.

The momentum matrix is non-symmetric, so the solver now uses BiCGStab (van der Vorst, 1992) with a Jacobi preconditioner, again with the three velocity components advanced together, penalty rows removed and a true-residual check before stopping. At 10,000 steps per cycle it needs 8–11 iterations per component. At 5,000 steps per cycle it failed to converge at peak systole of the second cycle, so this preconditioner sets the limit for now.

## Results independent of the number of threads

Every new solver follows one rule: each row is summed by one thread in a fixed order, and inner products are summed in fixed blocks of 4,096 rows, then over the blocks in order, without OpenMP's own reductions. Runs on one or four threads therefore give bit-identical results, which a unit test checks. A change of parallel settings cannot change an answer, and any problem can be reproduced.

## Incremental pressure correction

With accurate linear solvers, a second error became visible. In the original (non-incremental) projection, the corrected velocity satisfies the discrete continuity equation only up to a term of the size of the time step:

$$
Q\mathbf{u} - \mathbf{g} \approx \Delta t\, S\, \mathbf{p}, \qquad S = D - Q M^{-1} F ,
$$

where _F_ is the discrete gradient, _Q_ = _F_<sup>T</sup> the discrete divergence, **g** the inlet-flux term and _S_ the difference between the Laplacian and the divergence of the mass-projected gradient. _S_ vanishes for a linear pressure and suppresses the spurious pressure modes of equal-order elements: it is the stabilisation that lets the scheme use linear elements for both velocity and pressure. But its size is _Δt_, so even a steady solution depends on the time step: in steady pipe flow, a 16 times larger time step changed the wall shear stress by 5.6%.

The new option keeps the stabilisation but fixes its size with a constant _τ_ instead of _Δt_. The pressure gradient of the previous step enters the momentum prediction (the incremental form of Goda, 1979; see the review of Guermond, Minev and Shen, 2006), and the pressure step solves for an increment _φ_:

$$
(\Delta t + \tau)\, D \boldsymbol{\phi} = Q\tilde{\mathbf{u}} - \mathbf{g} - \tau\, S \mathbf{p}^n, \qquad \mathbf{p}^{n+1} = \mathbf{p}^n + \boldsymbol{\phi} .
$$

In a steady state _φ_ = 0, so the converged solution satisfies _Q_**u** − **g** = _τ_ _S_**p**, whatever the time step. Two simpler choices failed: without the stabilisation (_τ_ = 0) the pressure next to the inlet kept growing and never reached a steady state, and the classical _τ D_**p**<sup>n</sup> term removed flow at the inlet (5.2% at the largest _τ_ tried, in an earlier version of the code), because _D_**p** is not zero there even for a linear pressure. In steady pipe flow with the new scheme, a 16 times larger time step changes the pressure gradient by 0.007% and leaves the wall shear stress the same to four significant figures, and a 64 times larger _τ_ changes the wall shear stress by 0.5%.

## Results

**Pulsatile pipe flow (Womersley).** A sinusoidal inflow at Womersley number 4 and Re = 100, on three meshes, compared with the exact solution. With the new settings the errors fall as the mesh is refined; with the original settings they grow, probably because one SOR sweep removes less of the pressure error on a finer mesh. Changing one setting at a time shows where the error came from: the pressure solver first, then the projection scheme. Single precision is not the cause.

<div class="rh-figs is-single is-dark">
  <figure>
    <img src="{{ '/assets/img/solver-numerics/womersley_dark.png' | relative_url }}" alt="(a) Root-mean-square errors of wall shear stress and pressure gradient against the number of mesh nodes, with the original and the new settings; (b) errors on the coarsest mesh as the settings are changed one at a time from the original to the new" loading="lazy">
    <figcaption>Womersley flow, sinusoidal inflow, Womersley number 4, Re = 100. (a) Root-mean-square errors over the last cycle against the number of mesh nodes, 2,000 steps per cycle; solid lines and filled symbols: new settings; dashed lines and open symbols: original settings. (b) Coarsest mesh, 1,000 steps per cycle, changing one setting at a time from the original settings (top) to the new settings (bottom). Treating the outermost outlet nodes as wall nodes, also part of the new settings, made no difference. The runs with the original settings cover two cycles (three in (b)) and had not become periodic.</figcaption>
  </figure>
</div>

**Cost on an aneurysm.** Three cardiac cycles of flow through the [intracranial aneurysm]({{ '/projects/intracranial-aneurysm/' | relative_url }}) on its 127,000-node coarse mesh, on four cores of a cloud virtual machine. The original settings were fast but not accurate enough: the outflow differed from the inflow by several per cent. Solving every system to a relative residual of 10⁻⁶ fixed that but took days; the multigrid preconditioner, the many-right-hand-side CG and the larger time step made by BiCGStab possible brought it back to hours.

<div class="rh-figs is-single is-dark">
  <figure>
    <img src="{{ '/assets/img/solver-numerics/cost_dark.png' | relative_url }}" alt="Wall time for three cardiac cycles on the aneurysm mesh, falling from two to four days with diagonally preconditioned conjugate gradients to 3.7 hours with the new solvers and a six times larger time step" loading="lazy">
    <figcaption>Estimated wall time for three cardiac cycles (127,000 nodes, four cores), from the time per step measured over 100 steps (the last row from rest, the others continuing from step 400). Each row adds one change to the row above; all except the first solve every system to a relative residual of 10⁻⁶ in double precision. The last row still uses the original projection: at its time step, the peak wall shear stress is about 11% higher than at four times smaller steps (figure below).</figcaption>
  </figure>
</div>

**Time step and peak wall shear stress.** On the aneurysm, the area-averaged wall shear stress hardly depends on the time step, but its 99th percentile at peak systole fell by 5.0–5.6% with every halving of the time step under the original projection, with no sign of converging. With the incremental pressure correction (_τ_ equal to the time step at 40,000 steps per cycle), it changes by 2.2% from 10,000 to 20,000 steps per cycle and by 0.1% from 20,000 to 40,000. This is convergence in the time step on one mesh only: on finer meshes the wall shear stress of this case is still higher (see the [aneurysm page]({{ '/projects/intracranial-aneurysm/' | relative_url }})).

<div class="rh-figs is-single is-dark is-narrow">
  <figure>
    <img src="{{ '/assets/img/solver-numerics/dt_dark.png' | relative_url }}" alt="99th percentile of wall shear stress at peak systole on the aneurysm against the number of time steps per cardiac cycle: it keeps falling with the original projection and levels off at about 73.5 Pa with the incremental pressure correction, on this mesh" loading="lazy">
    <figcaption>99th percentile of the wall shear stress over the vessel wall at peak systole (<em>t</em>/<em>T</em> = 0.15 of the first cycle, started from rest), against the number of time steps per cardiac cycle. Open squares: original projection; filled circles: incremental pressure correction.</figcaption>
  </figure>
</div>

With the incremental pressure correction at 20,000 steps per cycle, three cycles on the same coarse mesh took 4.5 hours on eight cores of a supercomputer node; the outflow matched the inflow to 0.12% on average over each cycle (at most 0.27% at any saved instant).

## What comes next

The momentum preconditioner limits the time step to about 10,000 steps per cycle; a stronger one that keeps the results independent of the number of threads is the next step. The velocity-gradient projections are now about 30% of each step and could be removed with a lumped mass matrix, but that changes the discretisation and would need its own validation. Further speed-ups, including GPUs, will be added here once they are measured.

The algorithms on this page follow H. A. van der Vorst, _SIAM J. Sci. Stat. Comput._ 13, 631–644 (1992); P. Vaněk, J. Mandel and M. Brezina, _Computing_ 56, 179–196 (1996); K. Goda, _J. Comput. Phys._ 30, 76–95 (1979); and J. L. Guermond, P. Minev and J. Shen, _Comput. Methods Appl. Mech. Engrg._ 195, 6011–6045 (2006).
