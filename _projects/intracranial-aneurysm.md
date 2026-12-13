---
layout: simulation
title: Pulsatile flow in an intracranial aneurysm from a public database
description: Wall shear stress and oscillatory shear in a saccular aneurysm of the internal carotid artery, computed with my finite element solver on a mesh with wall layers.
importance: -0.05 # SIM-07, after the heart valve; placement not yet confirmed by Ryan
category: Cardiovascular
tags: ["3D", "FEM", "Haemodynamics", "Image-based"]
stack: ["FEM", "OpenMP", "GPU", "C++"]
summary: >
  Pulsatile blood flow through a saccular aneurysm at the top of the internal carotid siphon, a geometry from the
  open AneuX morphology database. The case was run with the C++ finite element solver ported from my master's
  research, on a tetrahedral mesh with thin layers at the wall. On a coarser wall-layer mesh, the area-averaged wall
  shear stress over the vessel wall differs by less than 0.5%.
img: assets/img/intracranial-aneurysm/card.jpg
params:
  - { label: Mesh, value: "423k nodes · 2.37 M tetrahedra" }
  - { label: First cell at the wall, value: "≈ 16 µm" }
  - { label: Flow, value: Pulsatile · Re 434 · Wo 2.7 }
  - { label: Solver, value: My FE solver (C++) }
---

## Setup

The geometry is case C0006 of the AneuX morphology database: an internal carotid artery with a saccular aneurysm, about 2.4 inlet diameters across, at the top of the carotid siphon, and three outlet branches. The vessel surface was capped at its open ends and filled with tetrahedra in Gmsh. The flow was solved with my finite element solver, the [C++ port of my master's code]({{ '/projects/legacy-solver-port/' | relative_url }}), with linear tetrahedra for velocity and pressure, a fractional-step projection with incremental pressure correction, and its newer linear solvers: conjugate gradients with algebraic multigrid for the pressure, conjugate gradients for the mass-matrix systems and BiCGStab for the momentum equations.

- **Blood.** Newtonian, density 1050 kg/m³, viscosity 3.5 mPa·s.
- **Inlet.** A synthetic internal-carotid-like flow waveform (mean flow 4.5 mL/s, one cycle per second) with a Womersley profile; Reynolds number 434 and Womersley number 2.7 based on the mean inlet velocity and the 3.96 mm inlet diameter. **The waveform was not measured for this patient.**
- **Outlets and wall.** Zero pressure at the three outlets; rigid, no-slip walls.
- **Time.** 20,000 time steps per cardiac cycle, three cycles from rest. The figures show the third cycle; time-averaged wall shear stress (TAWSS) and the oscillatory shear index (OSI) are computed from 40 samples over it. Over the whole vessel wall, the area-averaged TAWSS of the third cycle differs from the second by 0.14%. On the aneurysm dome it does not settle to that level: its area-averaged TAWSS was 12.5, 12.2 and 12.6 Pa in the second, third and fourth cycles (the fourth restarted from the end of the third, which may itself have disturbed the flow), so it varies by 2–3% from one cycle to the next.
- **Cost.** 2 hours 41 minutes on one NVIDIA V100 GPU of the NCI Gadi supercomputer for the three cycles; the same mesh took 15 hours on 8 CPU cores for two cycles.

## Results

<div class="rh-figs is-single is-dark">
  <figure>
    <img src="{{ '/assets/img/intracranial-aneurysm/tawss.jpg' | relative_url }}" alt="Time-averaged wall shear stress on the whole vessel and on a close-up of the aneurysm dome" loading="lazy">
    <figcaption>Time-averaged wall shear stress. Left: the whole vessel, inlet at the bottom; right: close-up of the aneurysm dome and the outlet branches.</figcaption>
  </figure>
</div>

Over the whole vessel wall, the area-averaged TAWSS is 14.0 Pa. The aneurysm dome is lower, 12.2 Pa against 14.2 Pa on the rest of the vessel, and 10% of its area is below 5.3 Pa (5.8 Pa in the fourth cycle). Because of the cycle-to-cycle variation above, the dome average is uncertain by a few per cent and its low-shear area by more. The highest values are on the curved parent artery next to the neck and in the outlet branches.

<div class="rh-figs is-single is-dark">
  <figure>
    <img src="{{ '/assets/img/intracranial-aneurysm/wss_systole.jpg' | relative_url }}" alt="Wall shear stress at peak systole on the whole vessel and the aneurysm dome" loading="lazy">
    <figcaption>Wall shear stress at peak systole (t/T = 0.15); the colour scale is capped at 50 Pa.</figcaption>
  </figure>
</div>

<div class="rh-figs is-single is-dark">
  <figure>
    <img src="{{ '/assets/img/intracranial-aneurysm/wss_diastole.jpg' | relative_url }}" alt="Wall shear stress in diastole on the whole vessel and the aneurysm dome" loading="lazy">
    <figcaption>Wall shear stress in diastole (t/T = 0.70), on the same colour scale.</figcaption>
  </figure>
</div>

<div class="rh-figs is-single is-dark">
  <figure>
    <img src="{{ '/assets/img/intracranial-aneurysm/osi.jpg' | relative_url }}" alt="Oscillatory shear index on the whole vessel and the aneurysm dome" loading="lazy">
    <figcaption>Oscillatory shear index: 0 when the wall shear stress keeps one direction over the cycle, 0.5 when it reverses half of the time.</figcaption>
  </figure>
</div>

The shear stress is mostly one-directional: OSI is above 0.2 on 1.2% of the wall, and more than a quarter of that area lies on the dome, in a few small patches on its upper right-hand edge and near the neck. The ring-like bands on the thin distal branches remain when the mesh is refined, so they probably come from small undulations of the reconstructed surface rather than from the mesh; this has not been checked.

## How much the mesh matters

Wall shear stress is the velocity gradient at the wall, so it needs small cells at the wall. I ran the same case on two isotropic tetrahedral meshes (wall cell size 0.04 and 0.028 inlet diameters) and on two meshes with thin layers at the wall: mesh B with four layers and mesh C, used above, with five layers and a first layer 0.004 diameters (about 16 µm) thick.

<div class="rh-figs is-single">
  <figure>
    <img src="{{ '/assets/img/intracranial-aneurysm/mesh_slices.png' | relative_url }}" alt="Close-up of the volume mesh at the dome wall for the coarse and fine isotropic meshes and for the mesh with wall layers" loading="lazy">
    <figcaption>The volume mesh cut through the dome centre, close to the dome wall: (a, b) isotropic meshes; (c) mesh C, with five layers at the wall.</figcaption>
  </figure>
</div>

<div class="rh-figs is-single">
  <figure>
    <img src="{{ '/assets/img/intracranial-aneurysm/mesh_effect.png' | relative_url }}" alt="Bar chart of area-averaged wall shear stress on the coarse and fine isotropic meshes and on the mesh with wall layers, for the whole wall and for the aneurysm dome" loading="lazy">
    <figcaption>Area-averaged shear stress in the second cycle on three meshes; percentages are relative to mesh C.</figcaption>
  </figure>
</div>

The isotropic meshes give the same pattern but much lower values: relative to mesh C (all in the second cycle of the CPU runs), the TAWSS over the whole wall is 30.5% and 21.5% lower, on the dome 39.2% and 28.7% lower, and the dome's peak-systole shear stress 50.7% and 44.2% lower. From mesh B to mesh C, the area-averaged shear stress over the whole wall changes by less than 0.5%, so it is mesh-independent at that level. On the dome it still changes by 5–8%; I estimate, without having computed it, that one more refinement might move it by a few percent.

## Limitations

These are research results that illustrate the method. They rest on modelling assumptions: rigid walls, Newtonian blood, a generic inlet waveform rather than this patient's, and zero pressure at all outlets. The flow split between the outlets, and with it the shear stress in the branches, depends on the outlet condition. Not for clinical use or diagnosis.

## Data and licence

This work uses data from the AneuX morphology database, an open-access, multi-centric database combining data from three European projects: AneuX project ([www.aneux.ch](http://www.aneux.ch)), @neurIST project ([www.aneurist.org](http://www.aneurist.org)) and Aneurisk (<a href="http://ecm2.mathcs.emory.edu/aneuriskweb/index" style="overflow-wrap: anywhere;">http://ecm2.mathcs.emory.edu/aneuriskweb/index</a>).

Geometry: case C0006, from the Aneurisk part of the AneuX morphology database (Aneurisk data: [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/); rest of the database: [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)). Changes made: the vessel surface was capped at its open ends, scaled by the inlet diameter and filled with tetrahedra (Gmsh), with and without layers at the wall, and a blood-flow simulation was run on it. The figures on this page are derived from that geometry and are shared under the same non-commercial terms.

M. Juchler, S. Schilling, P. Bijlenga, V. Kurtcuoglu and S. Hirsch, "Shape trumps size: image-based morphological analysis reveals that the 3D shape discriminates intracranial aneurysm disease status better than aneurysm size", _Frontiers in Neurology_ 13, 809391 (2022), [doi:10.3389/fneur.2022.809391](https://doi.org/10.3389/fneur.2022.809391).
