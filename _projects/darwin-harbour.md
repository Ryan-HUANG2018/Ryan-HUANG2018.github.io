---
layout: simulation
title: Tidal currents in Darwin Harbour
description: A 3D tidal model of Darwin Harbour, Australia, built from open data and compared with a tide gauge and measured currents.
importance: 4.2 # after the FSI benchmarks
category: Rivers & coasts
tags: ["3D", "Tides", "Coastal ocean model", "Open data"]
stack: ["SCHISM"]
summary: >
  At spring tide, the water level in Darwin Harbour rises and falls by about seven metres, and the currents fill and
  drain wide mangrove flats. This three-dimensional tidal model of the harbour and the sea outside it is built from open
  data, and its water levels and currents are compared with measurements.
thumbnail: assets/video/darwin-harbour/preview.webm
thumbnail_poster: assets/video/darwin-harbour/preview.jpg
variants:
  - {
      name: Depth-averaged current over 25 hours,
      src: assets/video/darwin-harbour/tidal-currents.webm,
      mp4: assets/video/darwin-harbour/tidal-currents.mp4,
      poster: assets/video/darwin-harbour/tidal-currents.jpg,
    }
media_aspect: 1 / 1
params:
  - { label: Tidal range, value: "7.1 m in 12 days" }
  - { label: Mesh, value: "61,043 nodes" }
  - { label: Resolution, value: "≈ 150 m in the harbour" }
  - { label: Solver, value: "SCHISM (3D)" }
---

The colour is the depth-averaged current speed and the white streaks move with the water. The small plot shows the modelled water level (line) and the Darwin tide gauge (dots), with the two means aligned.

## Setup

The model covers Darwin Harbour and the sea outside it, an area of about 140 × 134 km, with 113,660 triangles. Their sides are about 150 m long in the harbour and up to 2.4 km offshore. Water 8 m deep or more at mean sea level has seven layers, water of 5–8 m has three, and shallower water and the tidal flats have one. The bathymetry comes from a 30 m grid. Flats and mangroves flood and dry with the tide.

The run covers 15 days, from 22 August to 6 September 2023, and is driven only by the tide at the open sea boundaries: 15 tidal constituents, 12 from the EOT20 global tide model and three inferred from them. Wind, waves, river flow, temperature and salinity are left out.

The open elevation data are too high in the mangroves, apparently because they record the tree canopy rather than the ground. The ground level there is therefore estimated from the distance to open water. It has not been measured.

## Results

The model is compared with measurements over 12 days that include neap and spring tides. The first three days of the run, while the tide builds up, are left out.

**Water level.** The root-mean-square error at the Darwin tide gauge is 0.20 m after the means are removed, while the measured level varies by 7.13 m between its highest and lowest values (7.43 m in the model). The main tidal constituent, M2, fitted to these 12 days, has an amplitude of 2.27 m in the model and 2.17 m at the gauge. High water is on average 0.10 m too high and low water 0.18 m too low. The largest errors, up to 0.54 m, come at neap tide.

**Currents.** At the Integrated Marine Observing System (IMOS) mooring just outside the harbour entrance, in about 19 m of water, the current is averaged between about 2 and 12 m above the instrument. The root-mean-square error of its speed is 0.09 m/s, for a measured maximum of 1.09 m/s.

<div class="rh-figs is-single is-dark">
  <figure>
    <img src="{{ '/assets/img/darwin-harbour/water-level.png' | relative_url }}" alt="Modelled and measured water level at the Darwin tide gauge from 25 August to 6 September 2023" loading="lazy">
    <figcaption>Water level at the Darwin tide gauge, relative to the mean: model (line) and hourly measurements (dots).</figcaption>
  </figure>
  <figure>
    <img src="{{ '/assets/img/darwin-harbour/current.png' | relative_url }}" alt="Modelled and measured current along the main flow direction at the IMOS mooring from 25 August to 6 September 2023" loading="lazy">
    <figcaption>Current along the main flow direction at the IMOS mooring, averaged between about 2 and 12 m above the instrument: model (line) and measurements (dots).</figcaption>
  </figure>
</div>

## Limits

- The comparison is not an independent validation: the same tide gauge was used to find and correct errors while the model was built.
- Tides generated in shallow water are too strong: the MS4 constituent, fitted to the same 12 days, is 0.17 m in the model and 0.06 m at the gauge.
- In very narrow or drying channels, single mesh points can show unrealistically fast flow. In the animation this is clearest as the orange spot at the mouth of the narrow inlet on the left.
- This is a demonstration and is not suitable for navigation or engineering design.

## Model and data

The model is SCHISM: Y. J. Zhang, F. Ye, E. V. Stanev and S. Grashorn (2016). Seamless cross-scale modeling with SCHISM. _Ocean Modelling_ 102, 64–81. [doi:10.1016/j.ocemod.2016.05.002](https://doi.org/10.1016/j.ocemod.2016.05.002)

All data sets are used under the [Creative Commons Attribution 4.0 licence](https://creativecommons.org/licenses/by/4.0/). The bathymetry was changed from the original: it was interpolated to the model mesh, and the ground level in the mangroves was replaced by estimates.

- Bathymetry: R. Beaman (2018). _AusBathyTopo (Northern Australia) 30m 2018._ Geoscience Australia. [doi:10.4225/25/5b35b3b8074a9](https://doi.org/10.4225/25/5b35b3b8074a9). Not to be used for navigational purposes.
- Tide at the boundaries: M. Hart-Davis, G. Piccioni, D. Dettmering, C. Schwatke, M. Passaro and F. Seitz (2021). _EOT20 – A global Empirical Ocean Tide model from multi-mission satellite altimetry._ SEANOE. [doi:10.17882/79489](https://doi.org/10.17882/79489). Paper: _Earth System Science Data_ 13(8), 3869–3884. [doi:10.5194/essd-13-3869-2021](https://doi.org/10.5194/essd-13-3869-2021)
- Mangrove extent: P. Bunting et al. (2024). _Global Mangrove Watch: Annual Mangrove Extent_ v4.0.19 (2020 map). Zenodo. [doi:10.5281/zenodo.12756047](https://doi.org/10.5281/zenodo.12756047)
- Tide gauge: I. Haigh (2026). _GESLA higher-frequency sea-level dataset_, Version 4.1. Zenodo. [doi:10.5281/zenodo.22712060](https://doi.org/10.5281/zenodo.22712060). Darwin record (site 63230) provided by the Bureau of Meteorology.
- Currents: IMOS (2026). _NRSDAR frame deployed on trip 8027, May 26 2023._ [Data file](https://imos-data.s3.ap-southeast-2.amazonaws.com/IMOS/ANMN/NRS/NRSDAR/Velocity/IMOS_ANMN-NRS_AETVZ_20230526T022859Z_NRSDAR_FV01_NRSDAR-2305-SUB-Sentinel-or-Monitor-Workhorse-ADCP-18.2_END-20231211T063526Z_C-20240229T202413Z.nc), accessed 23 December 2026. Data was sourced from Australia's Integrated Marine Observing System (IMOS). IMOS is enabled by the National Collaborative Research Infrastructure Strategy (NCRIS). The support of the Darwin Port Corporation is also acknowledged.
