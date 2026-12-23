---
layout: simulation
title: Porting the blood-flow solver from my master's research to modern C++
description: An AI-assisted port of a legacy Fortran finite element solver, checked to reproduce the original bit for bit.
importance: -0.6 # SIM-02, right of the retinal card (Ryan, 2026-11-29)
category: Cardiovascular
tags: ["3D", "FEM", "Haemodynamics", "Verification"]
stack: ["FEM", "OpenMP", "AI coding assistant", "C++"]
summary: >
  During my master's research (2013–2016) I simulated pulsatile, non-Newtonian blood flow with a Fortran finite
  element code. With an AI coding assistant, I have ported it routine by routine to C++17. Built with the same
  compiler toolchain, the port reproduces the original exactly: the same internal arrays, bit for bit, and the same
  output files, byte for byte.
thumbnail: assets/video/legacy-solver-port/preview.webm
thumbnail_poster: assets/video/legacy-solver-port/preview.jpg
variants:
  - {
      name: Flow through a 90° bend over three cardiac cycles,
      src: assets/video/legacy-solver-port/bend-peak-systole.webm,
      mp4: assets/video/legacy-solver-port/bend-peak-systole.mp4,
      poster: assets/video/legacy-solver-port/bend-peak-systole.jpg,
    }
media_aspect: 16 / 9
params:
  - { label: Agreement with the original, value: Bit-for-bit }
  - { label: Mesh, value: "77,385 nodes" }
  - { label: Speed-up, value: "3.3× (4 threads)" }
  - { label: Language, value: Fortran → C++17 }
links: { paper: "https://doi.org/10.1177/0954406220911397" }
---

## Why port a working code

For my master's research at Nanjing University of Aeronautics and Astronautics, I learned and adapted a Fortran finite element code for three-dimensional pulsatile blood flow, obtained from another research group. It is a fractional-step solver on tetrahedral meshes, with Carreau–Yasuda shear-thinning blood and Womersley inlet profiles. Versions of this code produced the results of our paper on inlet waveform shape in an artery bifurcation (Proc IMechE Part C, 2021; see below).

The code still runs, but its case parameters are compiled into the program, it reads one family of structured meshes, and it runs on one core. Before extending it to imported, patient-specific meshes, I wanted a modern, tested version that I could trust to be the same solver. The version ported first is the 90° bend: its solver is the one used for the paper's validation case against the experiments of Gijsen et al.

## How the port was done

An AI coding assistant wrote the code. I wrote the requirements and the acceptance test, reviewed the work and checked the results against the reference:

- **Regression first.** Before any C++ was written, the original Fortran source was compiled with gfortran, with a stand-in for the one IMSL library routine it calls (a complex Bessel function). An instrumented build writes out the internal arrays (matrices, velocity gradients, viscosity, inlet flux) after each main routine of a time step. These dumps are the reference.
- **Routine by routine.** Each ported routine was compared with its reference arrays: the 58 arrays of the initialisation, then the 16 arrays of each of the first time steps.
- **The strictest test.** The internal arrays must agree bit for bit, not within a tolerance, and every file the original program writes must be byte-identical over long runs.
- **A second review.** Each batch of changes was reviewed a second time, in a separate session, before it was merged.

The C++ code uses only the standard library, plus OpenMP for the parallel build. Bit-for-bit agreement holds when the C++ is compiled with g++ from the same GCC version as the Fortran reference, and needs two compiler settings: no fused multiply–add (`-ffp-contract=off`), and Fortran's rule for complex division (`-fcx-fortran-rules`). Without the second, the Womersley inlet velocities differ by up to 60 units in the last place.

## Results

**Identical results.** Starting from rest, the Fortran and the C++ port were each run for 3,750 time steps through the 90° bend, up to the peak systole of the inlet waveform. All 75 saved flow fields (velocity and pressure at all 77,385 nodes) are byte-identical, and so are the restart files and the convergence histories. Earlier checks found the same for restarts, and for the OpenMP build on 1, 2, 3 or 4 threads. A few branches that a normal run never reaches were ported from the source and are covered by unit tests only.

<div class="rh-figs is-single">
  <figure>
    <img src="{{ '/assets/img/legacy-solver-port/fortran-vs-cpp.png' | relative_url }}" alt="Velocity magnitude on the symmetry plane of the 90° bend at peak systole computed by the C++ port, with velocity profiles across the bend from the Fortran (lines) and the C++ port (symbols), which coincide" loading="lazy">
    <figcaption>Top: velocity magnitude on the symmetry plane at peak systole (C++ port). Bottom: profiles across the tube at the two dashed lines, Fortran (lines) and C++ port (symbols). The saved fields of the two codes are identical at every node.</figcaption>
  </figure>
</div>

**Faster.** The time per step fell from 0.62 s for the Fortran (one core) to 0.39 s for the serial C++, mainly because the element geometry of the convection matrix is now computed once instead of every step. Parallelising, with OpenMP, only the parts whose result does not depend on the number of threads (element-by-element assembly, matrix–vector products and the independent linear systems of each step) brings it to 0.19 s on four threads, with identical results. Further speed-ups, including GPUs, will be added here once they are measured.

<div class="rh-figs is-single">
  <figure>
    <img src="{{ '/assets/img/legacy-solver-port/speedup.png' | relative_url }}" alt="Wall time per time step of the Fortran and of the C++ port in serial and with 2, 3 and 4 OpenMP threads" loading="lazy">
    <figcaption>Wall time per time step after the start-up transient (steps 101–200; 77,385 nodes; single runs on a 4-core cloud virtual machine, Intel Xeon at 2.1 GHz). All C++ runs give results identical to the Fortran.</figcaption>
  </figure>
</div>

**What the port taught me about the old code.** Bit-for-bit matching makes small effects visible. In one test, a round-off-level change in the inlet flux (about 2 × 10⁻⁷ relative) grew to a pressure difference of about 1.5% after 100 steps. A plausible cause is the stopping test of the iterative (SOR) solvers: they stop when the largest single update falls below a fixed threshold, so one sweep more or less can depend on round-off. This is not yet confirmed; the Womersley test below shows that this stopping test loses accuracy as the mesh is refined. Similarly, the same source compiled with two gfortran versions on two operating systems differs in the fourth significant figure at a monitored node after 100 steps. Any future change to the numerics will therefore be judged against tolerances of this size; only the faithful port is held to bitwise identity.

## After the port: new meshes, faster solvers, validation

Since the faithful port was finished, I have been extending it. Each new method is an option in the input file. With the default settings the code still reproduces the gfortran build of the original 90° bend program bit for bit, which a regression test checks.

- **Imported meshes.** The solver now reads unstructured tetrahedral meshes from Gmsh (and, in a first version, Fluent mesh files), with any number of outlets, and writes the flow field and the wall shear stress for ParaView. Its first imported case is an [intracranial aneurysm from a public database]({{ '/projects/intracranial-aneurysm/' | relative_url }}).
- **Linear solvers.** The original code solves every linear system by SOR and stops when the largest single update falls below a fixed threshold. The new options solve every system to a relative residual instead, in double precision, with Krylov solvers and an algebraic multigrid preconditioner for the pressure equation. On the 127,000-node aneurysm mesh, three cardiac cycles solved to this accuracy would take 2–4 days on four cores with a plain diagonal preconditioner; with these solvers, which also allow a six times larger time step, they take an estimated four hours. The methods and measurements are described on [a page of their own]({{ '/projects/solver-numerics/' | relative_url }}).
- **Incremental pressure correction.** The original projection scheme has a splitting error proportional to the time step, so even a steady solution depends on the time step: in the stenosis case below, the peak wall shear stress fell from 34.8 to 33.0 times the upstream Poiseuille value when the step was halved. An incremental pressure correction with a consistent stabilisation term removes this: the steady result no longer depends on the time step and agrees with the original scheme extrapolated to zero time step within 0.1%.
- **Thread-independent results.** Every parallel sum is done in a fixed order, so the new solvers give bit-identical results whatever the number of threads.

**Validation.** Each case is run twice, with the original settings and with the new ones, against a reference:

- _Steady pipe flow (Poiseuille)._ With the original settings, on the finest of three meshes, the velocity error is 0.2% of the peak velocity and the wall shear stress is 2.1% low; with the new settings and a quadratic fit of the velocity near the wall, the wall shear stress is 0.75% high. Both errors decrease as the mesh is refined.
- _Pulsatile pipe flow (Womersley)._ With the new settings the wall shear stress agrees with the exact solution to 0.28% (rms) for a sinusoidal inflow and to 0.50% for waveform A of the 2021 paper below, on the finest mesh. With the original settings the error is 11–36% for the sinusoidal inflow (3.6–6.2% for waveform A), and in both cases it grows as the mesh is refined, because on finer meshes the original stopping test ends the pressure solve after very few iterations. On the coarsest mesh, replacing only the pressure solver brings the pressure-gradient error from 29% down to 0.44%.
- _Steady flow through a 75% stenosis at Re = 500._ Against the direct numerical simulation of Varghese et al. (2007), the recirculation zone ends 11.0 diameters downstream of the throat (DNS: about 11). This case is also my cross-check of OpenFOAM and Fluent, shown on the [retinal network page]({{ '/projects/retinal-arterial/' | relative_url }}).

<div class="rh-figs is-single">
  <figure>
    <img src="{{ '/assets/img/legacy-solver-port/womersley-wave-a.png' | relative_url }}" alt="Womersley flow driven by waveform A: velocity profiles at four instants, pressure gradient, wall shear stress and centreline velocity over a cycle, from the solver with the original and the new settings, compared with the exact solution" loading="lazy">
    <figcaption>Pulsatile pipe flow driven by waveform A (Womersley number 7, Re = 893). (a) Velocity profiles at four instants; (b) pressure gradient, (c) wall shear stress and (d) centreline velocity over the last cycle. Circles: exact solution; (a) new settings only; (b–d) red: new settings (finest mesh), blue dashed: original settings (middle mesh). fem3d is the name of the C++ code.</figcaption>
  </figure>
</div>

When I first validated the code against experiments, the agreement was only fair. The Womersley results suggest, though they do not prove, that part of the reason may have been the original pressure solver rather than the physical model. The 90° bend validation against the experiments of Gijsen et al. will be repeated with the new settings.

## The 2021 paper: does the inlet waveform shape matter?

With a bifurcation version of the same code (not yet ported), we simulated pulsatile non-Newtonian flow in an idealised artery bifurcation with a non-planar daughter branch (254,448 elements). Three inlet waveforms with the same mean velocity drove the flow: a simplified waveform A, and two characteristic waveforms B and C, which peak later in the cycle and fluctuate during diastole.

<div class="rh-figs">
  <figure>
    <img src="{{ '/assets/img/legacy-solver-port/jmes-waveforms.png' | relative_url }}" alt="Mean inlet velocity over one cardiac cycle for waveforms A, B and C" loading="lazy">
    <figcaption>The three inlet waveforms (digitised; the simulations used Fourier fits of them), with pulsatility indices PI = 1.13, 1.35 and 1.48.</figcaption>
  </figure>
  <figure>
    <img src="{{ '/assets/img/legacy-solver-port/jmes-wss-cycle.png' | relative_url }}" alt="Wall shear stress over one cardiac cycle at the minimum- and maximum-WSS points of the planar daughter branch for the three waveforms" loading="lazy">
    <figcaption>Wall shear stress over a cycle at the minimum-WSS point (outer wall) and the maximum-WSS point (inner wall) of the planar branch, normalised by the inlet value.</figcaption>
  </figure>
  <figure>
    <img src="{{ '/assets/img/legacy-solver-port/jmes-osi-pi.png' | relative_url }}" alt="Maximum and mean oscillatory shear index of the planar and non-planar branches against the pulsatility index of the inlet waveform" loading="lazy">
    <figcaption>Maximum and mean oscillatory shear index (OSI) of each daughter branch against the pulsatility index of the waveform; lines are least-squares fits.</figcaption>
  </figure>
</div>

The viewer below shows the wall shear stress and the OSI along eight lines on the walls of the two branches, and how the wall shear stress follows the inlet velocity over a heartbeat.

<div class="rh-figs is-single">
  <iframe src="{{ '/assets/html/inlet-waveforms/index.html' | relative_url }}" title="Interactive charts of wall shear stress and oscillatory shear index for three inlet waveforms" loading="lazy" style="width: 100%; height: 740px; border: 0; background: transparent;"></iframe>
</div>

Flow separation, the position and magnitude of the peak wall shear stress at peak systole, and the maximum time-averaged wall shear stress were remarkably similar for all three waveforms. The clearest difference is in the oscillatory shear index (OSI), whose maximum and mean values grow with the pulsatility index of the waveform. Along the planar branch, the peak OSI for waveform C was 6% higher than for waveform B and 10% higher than for waveform A; on the non-planar branch, its curvature largely offset the effect of the waveform. These small differences suggest that a suitably scaled simplified waveform is a reasonable inlet condition when a patient's own waveform is not available.

Figures and viewer drawn from the original post-processing data of Q. Huang, J. Sun and C. Xu, "Effects of waveform shape of pulsatile blood flow on hemodynamics in an artery bifurcation model", _Proceedings of the Institution of Mechanical Engineers, Part C: Journal of Mechanical Engineering Science_ 235(2), 428–440 (2021), [doi:10.1177/0954406220911397](https://doi.org/10.1177/0954406220911397).
