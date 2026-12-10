---
layout: simulation
title: Bileaflet mechanical heart valve in an aortic root
description: Two leaflets of a bileaflet mechanical heart valve open and close under a physiological pressure pulse, with free or spring-loaded hinges, and tracer particles coloured by the stress they experience.
importance: -0.03 # SIM-09, after the solver numerics page; placement not yet confirmed by Ryan
category: Cardiovascular
tags: ["2D", "FSI", "Heart valve"]
stack: ["LBM", "Immersed boundary", "Windkessel outlets", "C++"]
summary: >
  A two-dimensional bileaflet mechanical heart valve at the entrance of an aortic root with a sinus on each wall. A
  physiological pressure pulse drives the flow, and the two rigid leaflets open and close under the torque of the flow;
  in one of the two cases each hinge also carries a torsion spring and a damper. Tracer particles carried by the flow are
  coloured by the stress they experience. Simulated with my immersed boundary–lattice Boltzmann solver. Manuscript in
  preparation.
thumbnail: assets/video/bileaflet-valve/preview.webm
thumbnail_poster: assets/video/bileaflet-valve/preview.jpg
variant_label: hinge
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

Blood flows through a two-dimensional channel of width _D_ with a sinus on each wall, an idealised aortic root. Each sinus is a circular arc of radius _D_ with a rounded downstream transition. The valve is two rigid leaflets of length 0.57*D*, one hinged on each wall at the upstream edge of its sinus. Each leaflet turns under the torque of the flow, plus the spring and damper torque when the hinge carries one, between a closed stop at about 30° and an open stop at 85°, with the angle measured from the direction normal to the channel.

The inlet is driven by a physiological left-ventricular pressure waveform, and the outlet is a three-element Windkessel model, so the flow rate and the leaflet motion are both results of the simulation. The Reynolds number, based on the peak section-mean velocity _U_ and the channel width _D_, is 750.

Two hinges are compared:

- **Rigid hinge.** The leaflets turn freely between the two stops.
- **Spring hinge.** Each hinge carries a torsion spring, with stiffness _C_<sub>h</sub> = _k_/(*ρU*²*D*²) = 0.05 and free angle 65°, and a rotational damper with _c_\* = _c_/(*ρUD*³) = 0.005.

The flow is solved with a D2Q9 multi-relaxation-time lattice Boltzmann method on a uniform grid of spacing _D_/300 (1801 × 1021 cells). The walls and leaflets are immersed boundaries, coupled to the flow in both directions. Tracer particles are released into the flow during the cycle, and each one records the stress it experiences along its path.

## Videos

Each video shows one cardiac cycle, the sixth, after the flow has settled into a periodic state, played at half speed. The background colour is the flow speed &#124;**u**&#124;/_U_ from 0 to 2. One in three tracer particles is drawn as a dot coloured by its scalar stress _σ_/(*ρU*²) on a log scale, with a short tail along its recent path. The insets show the inlet flow rate and the two leaflet angles over the cycle, with a red dot at the current time.
