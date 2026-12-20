# FOREST performance review

The visible mesh, material choices, lights, camera, device pixel ratio and 1536px shadow map are retained. Geometry is merged within each construction layer, leaving the roof and walls independently movable. Transparent panes are not merged, to preserve sorting. Repeated box geometry and identical materials are reused. Static mesh local matrices are frozen; animated parent groups remain live.

Observed in the same desktop browser viewport, using `?profile3d=1`, after warm-up:

| Metric | Before | After |
| --- | ---: | ---: |
| Draw calls per frame, including shadows | 462 | 80 |
| Rendered triangles | 23,090 | 23,090 |
| Geometry buffers | 233 | 27 |
| Sample render CPU time | 2.83 ms | 1.06 ms |

These are local samples, not a guarantee for other hardware. The hard 32ms frame gate was removed. Easing uses elapsed time so the original transition duration is preserved across display refresh rates. Rendering is suspended when offscreen, hidden or behind the menu. Shader compilation is requested asynchronously.

The architectural image was converted from PNG (3,479,009 bytes) to lossless WebP (2,242,332 bytes). The footer logo went from 412,205 to 222,212 bytes. Decoded RGBA pixels were compared and are byte-identical. Original assets are retained. Hidden fallback and dialog images no longer trigger an initial image download. The identical Latin WOFF2 font files are served locally and preloaded.

Geometry and movement-preservation tests live in `tests/bosque-batching.test.js`. Profiling is opt-in and does not log or collect anything for normal visits.
