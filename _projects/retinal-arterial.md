---
layout: simulation
title: Blood flow in a retinal arterial network
description: Steady non-Newtonian CFD in an 82-segment retinal arterial tree reconstructed from a glaucomatous fundus image, comparing two outlet boundary conditions.
importance: -1 # SIM-01: first and the large card (Ryan, 2026-11-28)
featured: true # large card on the homepage (Ryan, 2026-11-28)
category: Cardiovascular
tags: ["3D", "Haemodynamics", "Image-based"]
stack: ["OpenFOAM"]
summary: >
  Blood flow through the retinal arterial tree of one glaucomatous eye, reconstructed from a public fundus photograph.
  The same geometry and the same total inflow are solved with two outlet conditions, a prescribed Murray flow-split and
  equal outlet pressure, to see how much the predicted flow, pressure and wall shear stress depend on that choice.
  Manuscript in preparation.
img: assets/img/retinal-arterial/card.jpg
badge: INTERACTIVE # card badge; the project page has the 3D viewer
params:
  - { label: Network, value: 82 segments · 42 outlets }
  - { label: Flow, value: Steady }
  - { label: Blood model, value: Diameter-dependent viscosity }
  - { label: Solver, value: OpenFOAM }
---

## Setup

The arterial tree was segmented from a glaucomatous colour fundus photograph in the public High-Resolution Fundus (HRF) image database and mapped onto a spherical surface. The network has 82 segments and 42 outlets, with mean segment radii from about 9 to 84 µm.

Blood is modelled as a non-Newtonian fluid whose apparent viscosity depends on the local vessel diameter (Fåhræus–Lindqvist effect). The steady flow is solved with a custom OpenFOAM solver built on simpleFoam, which adds wall shear stress and per-segment post-processing. Seven inflow levels, matched to intraocular pressures from 13 to 40 mmHg, are run for each outlet condition.

- **Prescribed Murray flow-split.** The flow leaving each outlet is set in advance.
- **Equal-pressure outlet.** All outlets share one pressure, and the network decides how the flow divides.

## Interactive network

Drag to rotate and hover for segment values. Switch between the outlet conditions, the field shown and the intraocular pressure.

<div class="rh-figs is-single">
  <iframe src="{{ '/assets/html/retinal-network/index.html' | relative_url }}" title="Interactive 3-D retinal arterial network" loading="lazy" style="width: 100%; height: 640px; border: 0; background: transparent;"></iframe>
</div>

## Results

With equal outlet pressures, flow follows vessel calibre closely: segment flow scales with radius to the power 3.4. With the prescribed split, the same relation is much looser.

<div class="rh-figs is-single">
  <figure>
    <img src="{{ '/assets/img/retinal-arterial/fig_flow_radius_scaling.png' | relative_url }}" alt="Segment flow against mean radius on log axes for the two outlet conditions, with power-law fits" loading="lazy">
    <figcaption>Segment flow (normalised by inlet flow) against mean radius for the 81 segments.</figcaption>
  </figure>
</div>

Changing the outlet condition moves flow between branches rather than scaling it uniformly, so some branches gain several times their flow while others lose most of it.

<div class="rh-figs is-single">
  <figure>
    <img src="{{ '/assets/img/retinal-arterial/fig_flow_redistribution.png' | relative_url }}" alt="Map of the network coloured by the change in segment flow between the two outlet conditions" loading="lazy">
    <figcaption>Change in segment flow, equal pressure relative to Murray split (log₂ ratio).</figcaption>
  </figure>
</div>

<div class="rh-figs is-single">
  <figure>
    <img src="{{ '/assets/img/retinal-arterial/fig_network_pressure.png' | relative_url }}" alt="Pressure along the network under the two outlet conditions on a shared colour scale" loading="lazy">
    <figcaption>Cross-sectionally averaged pressure along the network, intraocular pressure 13 mmHg.</figcaption>
  </figure>
</div>

In the prescribed-split runs, several outlet flows do not match the outlet radii, which produces very large pressure drops and high wall shear stress in a few terminal branches. This is being checked before the results are published.

## Verification

The flow solver was checked on a standard case: steady flow through a 75% (by area) cosine stenosis, for which Varghese, Frankel and Fischer (_J. Fluid Mech._ 582, 2007) published a direct numerical simulation (DNS) at Reynolds number 500. The OpenFOAM runs use the discretisation schemes, linear solvers and inlet boundary condition of the network runs, with a Newtonian fluid as in the DNS. The same case was solved independently with ANSYS Fluent and with my own finite element solver ([ported from my master's research]({{ '/projects/legacy-solver-port/' | relative_url }})), on meshes with the same nodes, so that three codes could be compared with each other and with the DNS.

<div class="rh-figs is-single">
  <figure>
    <img src="{{ '/assets/img/retinal-arterial/stenosis-re500.png' | relative_url }}" alt="Wall shear stress along the stenosed tube, centreline velocity and velocity profiles downstream of the throat at Reynolds number 500, from OpenFOAM, Fluent and a finite element solver, compared with DNS data" loading="lazy">
    <figcaption>Steady flow through a 75% stenosis at Re = 500. (a, b) Axial wall shear stress, normalised by the upstream Poiseuille value, along the tube and around the throat; (c) centreline velocity; (d) velocity profiles 1, 2.5, 4, 5 and 6 diameters downstream of the throat. Lines: my finite element solver (FE), OpenFOAM and Fluent on two meshes (L1, L2); circles: DNS of Varghese et al. (2007), digitised from their figures.</figcaption>
  </figure>
</div>

At Re = 500, OpenFOAM and Fluent agree closely on the finer mesh: the wall shear stress peak differs by 0.2%, the end of the recirculation zone by 0.02 diameters and the pressure drop by 0.1%. All three codes end the recirculation zone 11.0–11.5 diameters downstream of the throat (DNS: about 11) and match the DNS velocity profiles about equally well. The finite-volume codes put the narrow wall shear stress peak just upstream of the throat at about 33 times the Poiseuille value; the DNS paper reports more than 30.

The retinal network itself is in the Stokes regime, so the case was also run at Re = 0.1. There the pressure drops of the three codes agree within 0.4%, and the throat wall shear stress of OpenFOAM and Fluent within 0.25%. Lubrication theory gives a pressure drop about 3% lower, most likely because the constriction is too steep for its slowly varying assumption.
