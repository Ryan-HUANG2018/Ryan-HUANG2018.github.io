---
layout: simulation
title: A river flood on the Severn floodplain
description: A hypothetical flood on a 19 km reach of the River Severn, England, computed with two 2D models and compared with published HEC-RAS results.
importance: 4.3 # after Darwin Harbour
category: Rivers & coasts
tags: ["2D", "Flood", "Model comparison", "Open data"]
stack: ["ANUGA", "HEC-RAS"]
summary: >
  A flood wave travels down a 19 km reach of the River Severn near Upton-upon-Severn, England, and spreads
  over the floodplains on both sides. The case is a UK Environment Agency benchmark based on a hypothetical flood. It is
  computed here with two different models on the same terrain and compared with published results.
thumbnail: assets/video/severn-flood/preview.webm
thumbnail_poster: assets/video/severn-flood/preview.jpg
variants:
  - {
      name: Water depth over 40 hours,
      src: assets/video/severn-flood/flood.webm,
      mp4: assets/video/severn-flood/flood.mp4,
      poster: assets/video/severn-flood/flood.jpg,
    }
media_aspect: 16 / 9
params:
  - { label: Reach, value: "19.0 km" }
  - { label: Peak inflow, value: "1,000 m³/s" }
  - { label: Mesh, value: "36,888 triangles" }
  - { label: Solver, value: "ANUGA · HEC-RAS" }
---

The animation shows the ANUGA result for the part of the reach with floodplains, about 7.4 km long. North is to the left and the river flows from left to right. Water shallower than 5 cm is not drawn. The small ponds at the start come from the initial water level given in the benchmark, not from the flood.

## Setup

The case is Test 7 of the Environment Agency's benchmark for 2D flood models. The inflow rises from 200 to 1,000 m³/s in about eight hours and returns to 200 m³/s after about 31 hours. It is a hypothetical flood, so there are no measured water levels to compare with.

Both models use the same 1 m laser-scanned terrain and the same 42 river cross-sections. The benchmark asks for a 1D river linked to 2D floodplains. Here the river is part of the 2D mesh in both models, which is the main departure from the specification. The Manning roughness is the specified 0.028 in the river and 0.04 on the floodplain, without calibration.

|                    | ANUGA 4.2.0                                               | HEC-RAS 7.0.2                               |
| ------------------ | --------------------------------------------------------- | ------------------------------------------- |
| Equations          | 2D shallow water                                          | 2D shallow water                            |
| Mesh               | 36,888 triangles                                          | 19,531 cells                                |
| Embankments        | Crest lines from the benchmark data, as walls in the mesh | The same crest lines, raised in the terrain |
| Pool Brook culvert | Circular pipe, 5 m in diameter                            | Simplified to an open slot, 3.93 m wide     |

## Results

The two models are compared at four river sections and six floodplain points over the first 40 hours. The reference is the HEC-RAS 5.0.4 solution published by its developers in report RD-51.

**Peak water level.** HEC-RAS 7.0.2 is within 0.09 m of the published peaks at all ten points. ANUGA is lower than the published peaks at every point: by 0.24 m at the most upstream section (M015), by 0.16 m at M045, and by up to 0.11 m at the other eight.

**After the peak.** On most of the floodplain the models differ more while the water drains than at the peak. At points 2 and 6 both models drain more slowly than the published solution. The gap is largest at point 6, up to 1.3 m for HEC-RAS 7.0.2 and 1.0 m for ANUGA. At points 12, 14 and 17, after 30 hours, ANUGA is less than 0.1 m below the published level and HEC-RAS 7.0.2 is about 0.3 m above it.

<div class="rh-figs is-single is-dark">
  <figure>
    <img src="{{ '/assets/img/severn-flood/water-levels.png' | relative_url }}" alt="Ten plots of water level against time over 40 hours, at four river sections and six floodplain points, comparing ANUGA 4.2.0, HEC-RAS 7.0.2 and the published HEC-RAS 5.0.4 results" loading="lazy">
    <figcaption>Water level at the ten comparison points. Lines: the two models run here. Circles: HEC-RAS 5.0.4, digitised from RD-51.</figcaption>
  </figure>
</div>

## Limits

- This is a comparison between models. It does not show how well either model would reproduce a real flood.
- Each model was run on one mesh, so the effect of the mesh size is not known. It may be as large as the differences reported here.
- The published levels were read off the plots in the report, so they carry a reading error.

## Data and references

Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). Source: Environment Agency, SC120002 benchmark Test 7.

- S. Néelz and G. Pender (2013). _Benchmarking the latest generation of 2D hydraulic modelling packages._ Report SC120002, Environment Agency, Bristol. [Report and data](https://www.gov.uk/flood-and-coastal-erosion-risk-management-research-reports/2d-benchmarking-evaluating-the-latest-generation-of-the-hydraulic-models-for-fcrm)
- G. W. Brunner (2018). _Benchmarking of the HEC-RAS Two-Dimensional Hydraulic Modeling Capabilities._ Report RD-51, US Army Corps of Engineers, Hydrologic Engineering Center.
- [ANUGA](https://github.com/anuga-community/anuga_core), open-source software under the Apache 2.0 licence.
