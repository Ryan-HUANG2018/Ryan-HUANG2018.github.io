---
layout: simulation
title: Dragonfly flight
description: The vortices shed by the flapping fore- and hindwings of a dragonfly, which pitch passively, computed with my IB–LBM fluid–structure interaction solver.
importance: 8
category: Bio-locomotion
tags: ["3D", "Flapping flight"]
stack: ["LBM", "Immersed boundary", "C++"]
summary: >
  Dragonflies fly with two pairs of wings, one close behind the other. These simulations with my immersed
  boundary–lattice Boltzmann solver show the vortices that the wings shed in hovering, and the motion of a whole dragonfly
  with flapping wings that pitch passively. Both are demonstrations of the solver and have not been published.
thumbnail: assets/video/dragonfly/vortices-preview.webm
thumbnail_poster: assets/video/dragonfly/vortices-preview.jpg
variants:
  - {
      name: Vortices over four flapping periods,
      src: assets/video/dragonfly/vortices.webm,
      mp4: assets/video/dragonfly/vortices.mp4,
      poster: assets/video/dragonfly/vortices.jpg,
    }
media_aspect: 16 / 9
params:
  - { label: Reynolds number, value: "2,000" }
  - { label: Grid, value: "13 million nodes" }
  - { label: Finest spacing, value: "0.04 chord" }
  - { label: Wing pitch, value: Passive }
whole:
  variants:
    - {
        name: Wing motion,
        src: assets/video/dragonfly/dragonfly.webm,
        mp4: assets/video/dragonfly/Dragonfly.mp4,
        poster: assets/video/dragonfly/dragonfly.jpg,
      }
  media_aspect: 526 / 360
links:
  paper: https://doi.org/10.2514/6.2023-1027
---

## Vortices of the hovering wings

The animation starts from rest and covers four flapping periods. It shows surfaces of constant _Q_, which mark the vortices: a transparent one at _Q_ = 1 and a solid one at _Q_ = 5, in units of *U*²/*c*². The colour is the vorticity magnitude; values above 8 _U_/_c_ share the brightest colour. The velocity field was smoothed over about one grid cell for display only.

The run is new and follows the tandem-wing model of my AIAA SciTech 2023 paper. The forewing and the hindwing each flap through 80° (peak to peak), in opposite phase. The flapping is prescribed but the pitch angle is not: it results from a torsional spring, the inertia of the wing and the aerodynamic forces. The Reynolds number is based on the length of the forewing and its mean tip speed _U_. The mean chord of the forewing is _c_.

One forewing and one hindwing are computed, and a symmetry plane represents the other side, which the picture shows as a mirror image. The body is drawn for illustration and is not part of the flow. The smallest vortices are close to the size of the grid cells, so they are not fully resolved.

## Whole dragonfly

{% include sim_player.liquid variants=page.whole.variants media_aspect=page.whole.media_aspect hover=true %}

This is a separate, earlier simulation of a three-dimensional dragonfly whose flapping fore- and hindwings pitch passively. The values above do not apply to it. [Full-resolution video](https://youtu.be/WysLH1Ugfxs)
