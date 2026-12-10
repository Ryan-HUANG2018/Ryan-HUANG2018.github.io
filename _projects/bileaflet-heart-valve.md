---
layout: simulation
title: Bileaflet mechanical heart valve in an aortic root
description: Two leaflets of a bileaflet mechanical heart valve open and close in pulsatile flow, with a rigid (spring-free) hinge or a spring-and-damper hinge, shown with tracer particles coloured by the stress they experience.
importance: -0.03 # SIM-09, after the solver numerics page; placement not yet confirmed by Ryan
category: Cardiovascular
tags: ["2D", "FSI", "Heart valve"]
stack: ["LBM", "Immersed boundary", "Windkessel outlets", "C++"]
summary: >
  A two-dimensional bileaflet mechanical heart valve at the entrance of an aortic root with a sinus on each wall. A
  physiological pressure pulse, scaled to Re 750, drives the flow, and the two rigid leaflets open and close under the
  torque of the flow; in one of the two cases each hinge also carries a torsion spring and a damper. Tracer particles
  carried by the flow are coloured by the stress they experience. Simulated with my immersed boundary–lattice Boltzmann
  solver. Manuscript in preparation.
thumbnail: assets/video/bileaflet-valve/preview.webm
thumbnail_poster: assets/video/bileaflet-valve/preview.jpg
variant_label: case
variants:
  - {
      name: Rigid hinge,
      src: assets/video/bileaflet-valve/rigid.webm,
      mp4: assets/video/bileaflet-valve/rigid.mp4,
      poster: assets/video/bileaflet-valve/rigid.jpg,
    }
  - {
      name: Spring hinge,
      src: assets/video/bileaflet-valve/spring.webm,
      mp4: assets/video/bileaflet-valve/spring.mp4,
      poster: assets/video/bileaflet-valve/spring.jpg,
    }
media_aspect: 16 / 9
params:
  - { label: Reynolds number, value: "750" }
  - { label: Grid, value: "D/300 · 1801 × 1021" }
  - { label: Leaflets, value: "Two, rigid, l = 0.57D" }
  - { label: Method, value: IB–LBM (D2Q9 MRT) }
---

## Setup

Blood flows through a two-dimensional channel of width _D_ with a sinus on each wall, an idealised aortic root. Each sinus is a circular arc of radius _D_ with a rounded downstream transition. The valve is two rigid leaflets of length 0.57*D*, one hinged on each wall at the upstream edge of its sinus. Each leaflet turns under the torque of the flow, plus the spring and damper torque when the hinge carries one, between a closed stop at about 30° and an open stop at 85°. The angle is measured from the cross-stream direction: 0° across the channel, 90° along it. At the closed stop the two tips are 0.02*D* apart, so some blood leaks back through the valve in diastole.

The inlet is driven by a left-ventricular pressure waveform and the outlet is a three-element Windkessel model, so the flow rate and the leaflet motion are both results of the simulation. The waveform and the outlet parameters are scaled from a physiological heartbeat so that the Strouhal number _D_/(_UT_) = 0.027 and the pressures relative to *ρU*² keep their physiological values, where _U_ is the peak section-mean velocity of the physiological flow and _T_ the period of the waveform. The Reynolds number _Re_ = _UD_/_ν_ is reduced to 750, about a tenth of the physiological value; the simulated peak inflow is about 1.13–1.14 _UD_. The particle stresses are therefore compared between the two hinges, not with physiological thresholds.

Two hinges are compared:

- **Rigid hinge** (no spring or damper). The leaflets turn freely between the two stops.
- **Spring hinge.** Each hinge carries a torsion spring with stiffness _C_<sub>h</sub> = _k_/(*ρU*²*D*²) = 0.05 and rest angle 65°, and a rotational damper with _c_\* = _c_/(*ρUD*³) = 0.005, with _k_ and _c_ per unit depth.

The flow is solved with a D2Q9 multi-relaxation-time lattice Boltzmann method on a uniform grid of spacing _D_/300 (1801 × 1021 nodes over a 6*D* × 3.4*D* domain). The fixed walls and the moving leaflets are both immersed boundaries; the leaflets are two-way coupled, so the flow turns them and their motion acts back on the flow.

Massless tracer particles are released only in the sixth cycle: 200 across the channel 1*D* upstream of the hinges every _T_/200 while blood flows forward, and, when the flow first reverses, a patch on a _D_/100 spacing from the hinges to 1.5*D* downstream. Each particle records the scalar viscous stress it experiences along its path.

## Videos

Each video shows one cardiac cycle, the sixth, after the flow has become nearly periodic. One cycle lasts 20 s in the video. The background colour is the flow speed &#124;**u**&#124;/_U_ from 0 to 2. One in three tracer particles is drawn as a dot coloured by its scalar viscous stress _σ_/(*ρU*²), on a log scale from 10<sup>−4</sup> to 3 × 10<sup>−2</sup>, with a short tail along its recent path. The insets show the inlet flow rate and the two leaflet angles over the cycle, with a red dot at the current time.
