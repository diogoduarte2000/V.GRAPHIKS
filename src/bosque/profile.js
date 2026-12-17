// Opt-in diagnostics only; normal visitors incur no sampling or logging.
export function createProfiler(renderer) {
  if (!new URLSearchParams(location.search).has('profile3d')) return null
  let started = 0, frames = 0, renderTime = 0, warmedUp = 0
  return {
    frame(time, duration) {
      if (++warmedUp < 30) return
      if (!started) started = time
      frames++
      renderTime += duration
      const elapsed = time - started
      if (elapsed < 2000) return
      console.info('FOREST_3D_PROFILE', JSON.stringify({
        fps: +(frames * 1000 / elapsed).toFixed(1),
        renderCpuMs: +(renderTime / frames).toFixed(2),
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        pixelRatio: renderer.getPixelRatio(),
        shadowMapSize: 1536,
      }))
      frames = 0; renderTime = 0; started = time
    },
  }
}
