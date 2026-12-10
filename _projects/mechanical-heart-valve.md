---
layout: simulation
title: "Mechanical heart valves: one leaflet and two"
description: Rigid valve leaflets swing open and shut in pulsatile flow past an aortic sinus — one leaflet validated against experiment and applied to supravalvular aortic stenosis, then a bileaflet valve with rigid or spring hinges.
importance: -0.1 # SIM-06 (Ryan, 2026-11-29); the bileaflet study joined this page (Ryan, 2026-12-10)
category: Cardiovascular
tags: ["2D", "FSI", "Heart valve"]
stack: ["LBM", "Immersed boundary", "FDM", "Windkessel outlets", "Fortran", "C++"]
summary: >
  Two-dimensional simulations of rigid mechanical heart-valve leaflets that open and close under the torque of the
  blood flow, with my immersed boundary–lattice Boltzmann solver. The first study, a single leaflet, validates the solver
  against the experiment of Stijnen et al. (2004) and applies it to supravalvular aortic stenosis. The second follows the
  two leaflets of a bileaflet valve through a scaled physiological pressure pulse, with rigid or spring-loaded hinges
  and tracer particles coloured by the stress they experience.
thumbnail: assets/video/bileaflet-valve/preview.webm
thumbnail_poster: assets/video/bileaflet-valve/preview.jpg
single:
  variants:
    - {
        name: Vorticity,
        src: assets/video/mechanical-heart-valve/mhv.webm,
        mp4: assets/video/mechanical-heart-valve/MHV.mp4,
        poster: assets/video/mechanical-heart-valve/mhv.jpg,
      }
  media_aspect: 1000 / 332
  params:
    - { label: Reynolds number, value: "750" }
    - { label: Strouhal number, value: "0.055" }
    - { label: Leaflet, value: "Rigid, l = 1.07D" }
    - { label: Method, value: IB–LBM (D2Q9 MRT) }
bileaflet:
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

## One leaflet: validation and supravalvular aortic stenosis

A rigid mechanical heart-valve leaflet, hinged at the entrance of an aortic sinus, is driven open and shut by a pulsatile inflow. Its motion is not prescribed: the leaflet rotates under the torque of the blood flow. This is the benchmark experiment of Stijnen et al. (2004), which I used to validate my immersed boundary–lattice Boltzmann solver for heart valves before applying it to an idealised model of supravalvular aortic stenosis. From our 2024 Australasian Fluid Mechanics Conference paper.

{% include sim_player.liquid variants=page.single.variants media_aspect=page.single.media_aspect %}

{% include sim_params.liquid params=page.single.params %}

### Setup

Fluid flows through a two-dimensional channel of height _D_ = 2 cm with a semicircular sinus on one wall, the shape of the aortic root behind a valve. A rigid leaflet of length _l_ = 1.07*D*, thickness _h_ = 0.05*D* and density 1100 kg/m³ is hinged at the start of the sinus (point O), with an initial opening angle of 22°. A pulsatile, spatially uniform velocity enters on the left, with a peak of _U_<sub>max</sub> = 0.15 m/s. This gives _Re_ = _Ul_/_ν_ = 750 and a Strouhal number _St_ = _D_/(_U_<sub>max</sub>_T<sub>p</sub>_) = 0.055.

<div class="rh-figs is-single">
  <figure>
    <img src="{{ '/assets/img/mechanical-heart-valve/validation-schematic.png' | relative_url }}" alt="Schematic of the validation case: a channel of height D with a semicircular sinus of radius R, and a rigid leaflet of length l hinged at point O at opening angle theta" loading="lazy">
    <figcaption>Rigid leaflet hinged at O at the entrance of the sinus. <em>θ</em> is the opening angle.</figcaption>
  </figure>
</div>

The leaflet turns only under the fluid torque _T<sub>o</sub>_ about its hinge:

$$
J_o\,\ddot{\theta}(t) = T_o(t), \qquad J_o = \tfrac{1}{3}(\rho_s l h)\,l^{2}
$$

The blood (density 1090 kg/m³, kinematic viscosity 4 × 10⁻⁶ m²/s) is solved with a D2Q9 multi-relaxation-time lattice Boltzmann method, and the leaflet equation with finite differences. A diffused-interface immersed boundary method couples the two in both directions.

### Results

**Validation.** Over one cardiac cycle, the opening angle agrees closely with the simulations of Stijnen et al. (2004) and Li et al. (2022). All simulations open slightly wider than the experiment, which Stijnen et al. attribute to fluid leaking over the top of the valve between the strips of adhesive tape that held the leaflet. At _t_/_T_ = 0.37, with the leaflet pushed wide open, a large vortex rolls up at its trailing edge, as observed in the experiment.

<div class="rh-figs is-single">
  <figure>
    <img src="{{ '/assets/img/mechanical-heart-valve/validation-results.png' | relative_url }}" alt="(a) Inlet velocity over one cycle, (b) opening angle over one cycle compared with Stijnen et al. 2004 experiment and simulation and Li et al. 2022, (c) vorticity at t/T = 0.37" loading="lazy">
    <figcaption>(a) Inlet velocity over one cycle. (b) Opening angle compared with the experiment and simulation of Stijnen et al. (2004) and Li et al. (2022). (c) Vorticity at <em>t</em>/<em>T</em> = 0.37.</figcaption>
  </figure>
</div>

**Application: supravalvular aortic stenosis.** Supravalvular aortic stenosis is a rare congenital narrowing of the ascending aorta just above the aortic valve. It alters how the valve moves and creates a large pressure drop across the narrowing. I built an idealised, axisymmetric model from the aortic root to the ascending aorta:

- aortic diameter _D_ = 2 cm, with a sinus cavity of radius _R_ = _D_;
- two rigid leaflets of length 0.57*D*, initially open at 40°;
- a cosine-shaped stenosis of length 2*D* that reduces the diameter by 70%; and
- _Re_ = _UD_/_ν_ = 200, _St_ = 0.055, and a grid of 0.01*D* in a 35*D* × 3.4*D* domain.

<div class="rh-figs is-single">
  <figure>
    <img src="{{ '/assets/img/mechanical-heart-valve/svas-schematic.png' | relative_url }}" alt="Idealised supravalvular aortic stenosis model: inlet, two leaflets at the entrance of a sinus cavity, and a cosine-shaped stenosis downstream" loading="lazy">
    <figcaption>Idealised model of supravalvular aortic stenosis (not to scale).</figcaption>
  </figure>
</div>

After about four cycles, the leaflet motion repeats from cycle to cycle. The valve stays open for more than half of each cycle. While it is open, the pressure in the sinus is nearly uniform, but a strong negative pressure develops downstream of the stenosis, where a high-speed jet forms. A vortex shed from the leaflets hits the junction between the sinus and the downstream aortic wall.

<div class="rh-figs is-single">
  <figure>
    <img src="{{ '/assets/img/mechanical-heart-valve/svas-fields.png' | relative_url }}" alt="Pressure, streamwise velocity and vorticity in the stenosis model at t/T = 9.4 with the valve open" loading="lazy">
    <figcaption>(a) Pressure, (b) streamwise velocity and (c) vorticity with the valve open, <em>t</em>/<em>T</em> = 9.4.</figcaption>
  </figure>
</div>

### Publication

Huang, Q., Li, Z. & Li, Z. (2024). Numerical analysis of aortic valve dynamics in patients with supravalvular aortic stenosis. _Proceedings of the 24th Australasian Fluid Mechanics Conference_ (AFMC2024), Canberra, Paper AFMC2024-158. [doi:10.5281/zenodo.14213360](https://doi.org/10.5281/zenodo.14213360)

Stijnen, J.M.A., de Hart, J., Bovendeerd, P.H.M. & van de Vosse, F.N. (2004). Evaluation of a fictitious domain method for predicting dynamic response of mechanical heart valves. _Journal of Fluids and Structures_ 19(6), 835–850. [doi:10.1016/j.jfluidstructs.2004.04.007](https://doi.org/10.1016/j.jfluidstructs.2004.04.007)

## Two leaflets: a bileaflet valve with rigid or spring hinges

A two-dimensional bileaflet mechanical heart valve at the entrance of an aortic root with a sinus on each wall. A physiological pressure pulse, scaled to Re 750, drives the flow, and the two rigid leaflets open and close under the torque of the flow; in one of the two cases each hinge also carries a torsion spring and a damper. Tracer particles carried by the flow are coloured by the stress they experience. Manuscript in preparation.

{% include sim_player.liquid variants=page.bileaflet.variants variant_label=page.bileaflet.variant_label media_aspect=page.bileaflet.media_aspect %}

{% include sim_params.liquid params=page.bileaflet.params %}

### Setup

Blood flows through a two-dimensional channel of width _D_ with a sinus on each wall, an idealised aortic root. Each sinus is a circular arc of radius _D_ with a rounded downstream transition. The valve is two rigid leaflets of length 0.57*D*, one hinged on each wall at the upstream edge of its sinus. Each leaflet turns under the torque of the flow, plus the spring and damper torque when the hinge carries one, between a closed stop at about 30° and an open stop at 85°. The angle is measured from the cross-stream direction: 0° across the channel, 90° along it. At the closed stop the two tips are 0.02*D* apart, so some blood leaks back through the valve in diastole.

The inlet is driven by a left-ventricular pressure waveform and the outlet is a three-element Windkessel model, so the flow rate and the leaflet motion are both results of the simulation. The waveform and the outlet parameters are scaled from a physiological heartbeat so that the Strouhal number _D_/(_UT_) = 0.027 and the pressures relative to *ρU*² keep their physiological values, where _U_ is the peak section-mean velocity of the physiological flow and _T_ the period of the waveform. The Reynolds number _Re_ = _UD_/_ν_ is reduced to 750, about a tenth of the physiological value; the simulated peak inflow is about 1.13–1.14 _UD_. The particle stresses are therefore compared between the two hinges, not with physiological thresholds.

Two hinges are compared:

- **Rigid hinge** (no spring or damper). The leaflets turn freely between the two stops.
- **Spring hinge.** Each hinge carries a torsion spring with stiffness _C_<sub>h</sub> = _k_/(*ρU*²*D*²) = 0.05 and rest angle 65°, and a rotational damper with _c_\* = _c_/(*ρUD*³) = 0.005, with _k_ and _c_ per unit depth.

The flow is solved with a D2Q9 multi-relaxation-time lattice Boltzmann method on a uniform grid of spacing _D_/300 (1801 × 1021 nodes over a 6*D* × 3.4*D* domain). The fixed walls and the moving leaflets are both immersed boundaries; the leaflets are two-way coupled, so the flow turns them and their motion acts back on the flow.

Massless tracer particles are released only in the sixth cycle: 200 across the channel 1*D* upstream of the hinges every _T_/200 while blood flows forward, and, when the flow first reverses, a patch on a _D_/100 spacing from the hinges to 1.5*D* downstream. Each particle records the scalar viscous stress it experiences along its path.

### Videos

Each video shows one cardiac cycle, the sixth, after the flow has become nearly periodic. One cycle lasts 20 s in the video. The background colour is the flow speed &#124;**u**&#124;/_U_ from 0 to 2. One in three tracer particles is drawn as a dot coloured by its scalar viscous stress _σ_/(*ρU*²), on a log scale from 10<sup>−4</sup> to 3 × 10<sup>−2</sup>, with a short tail along its recent path. The insets show the inlet flow rate and the two leaflet angles over the cycle, with a red dot at the current time.
