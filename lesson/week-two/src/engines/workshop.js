// Small, shared offline studio. All mesh generation and texture painting runs locally.
// We copy a frame synchronously onto the existing accessible canvas, so PNG / print,
// touch controls and the CPU drawing path work identically without a GPU.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { clamp } from '../ui.js'
export const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const rad = Math.PI / 180
export function rng(seed = 812) {
  let n = seed >>> 0
  return () => {
    n = (Math.imul(1664525, n) + 1013904223) >>> 0
    return n / 4294967296
  }
}
export function studio(w, h, { opaque = false, shadows = false, aa = true, repaint } = {}) {
  const canvas = document.createElement('canvas')
  // DD365 keeps accelerated WebGL. Where it would be prohibitively slow the existing
  // canvas view uses the same lesson model. No device data is collected or retained.
  const pref = new URLSearchParams(location.search).get('render')
  const gl = pref === 'light' ? null : canvas.getContext('webgl2', {
    failIfMajorPerformanceCaveat: pref !== 'full',
    alpha: !opaque,
    antialias: aa,
    preserveDrawingBuffer: false,
    powerPreference: 'low-power',
    premultipliedAlpha: true,
  })
  document.documentElement.dataset.dd365Graphics = gl ? 'full' : 'light'
  if (!gl) return null
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: !opaque, antialias: aa })
  // Three restores its internal state first. Repaint the same activity with the
  // matching hit geometry even if it is paused or the tab was in the background.
  const refresh = (event) => {
    if (event.type === 'webglcontextlost') {
      // Detach disposal callbacks for invalid buffers before Three replaces
      // its cache. CPU-side vertices remain intact for the next upload.
      const seen = new Set()
      scene.traverse(({ geometry }) => {
        if (geometry && !seen.has(geometry)) {
          seen.add(geometry)
          geometry.dispose()
        }
      })
    }
    repaint?.()
  }
  canvas.addEventListener('webglcontextlost', refresh)
  canvas.addEventListener('webglcontextrestored', refresh)
  renderer.setSize(w, h, false)
  renderer.setClearColor(0, opaque ? 1 : 0)
  const scene = new T.Scene()
  if (shadows) {
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFSoftShadowMap
  }
  const mats = new Map(),
    geos = new Map()
  function material(col, extra = {}) {
    if (col?.isMaterial) return col
    const key = String(col)
    if (!mats.has(key)) mats.set(key, new T.MeshStandardMaterial({ color: col, roughness: 0.76, ...extra }))
    return mats.get(key)
  }
  function shape(key, fn) {
    if (!geos.has(key)) geos.set(key, fn())
    return geos.get(key)
  }
  const cube = shape('cube', () => new T.BoxGeometry())
  function put(g, col, parent, x, y, z) {
    const obj = new T.Mesh(g, material(col))
    obj.position.set(x, y, z)
    obj.castShadow = shadows
    obj.receiveShadow = shadows
    parent.add(obj)
    return obj
  }
  function group(parent = scene, x = 0, y = 0, z = 0) {
    const o = new T.Group()
    o.position.set(x, y, z)
    parent.add(o)
    return o
  }
  function box(parent, col, x, y, z, a, b, c, r = 0) {
    if (r > 0)
      return put(
        shape([a, b, c, r].join(), () => new RoundedBoxGeometry(a, b, c, 2, r)),
        col,
        parent,
        x,
        y,
        z,
      )
    const mesh = put(cube, col, parent, x, y, z)
    mesh.scale.set(a, b, c)
    return mesh
  }
  function ball(parent, col, x, y, z, r, ys = 1, zs = 1, detail = 12) {
    const mesh = put(
      shape('b' + detail, () => new T.SphereGeometry(1, detail * 2, detail)),
      col,
      parent,
      x,
      y,
      z,
    )
    mesh.scale.set(r, r * ys, r * zs)
    return mesh
  }
  function tube(parent, col, x, y, z, r, h, r2 = r, n = 20) {
    const ratio = r2 / r
    const mesh = put(
      shape('t' + ratio + ',' + n, () => new T.CylinderGeometry(ratio, 1, 1, n)),
      col,
      parent,
      x,
      y,
      z,
    )
    mesh.scale.set(r, h, r)
    return mesh
  }
  function rod(parent, col, a, b, r, n = 10) {
    const d = b.clone().sub(a),
      mid = a.clone().add(b).multiplyScalar(0.5)
    const o = tube(parent, col, mid.x, mid.y, mid.z, r, d.length(), r, n)
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
    return o
  }
  function torus(parent, col, x, y, z, r, thick, seg = 36) {
    return put(
      shape('o' + [r, thick, seg].join(), () => new T.TorusGeometry(r, thick, 8, seg)),
      col,
      parent,
      x,
      y,
      z,
    )
  }
  function pane(parent, map, x, y, z, w, h, lit = false, opacity = 1) {
    const P = lit ? T.MeshStandardMaterial : T.MeshBasicMaterial
    const mat = map.isMaterial
      ? map
      : new P({ map, transparent: true, opacity, depthWrite: lit, side: T.DoubleSide })
    const o = put(
      shape('pl', () => new T.PlaneGeometry()),
      mat,
      parent,
      x,
      y,
      z,
    )
    o.scale.set(w, h, 1)
    o.castShadow = false
    o.receiveShadow = lit
    return o
  }
  // Collapse repeated details (window frames, paper tiles, trees) into instanced meshes.
  function batch(parent) {
    parent.updateWorldMatrix(true, true)
    const origin = parent.matrixWorld.clone().invert(),
      parts = new Map()
    parent.traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh) return
      const id = [m.geometry.id, m.material.id, +m.castShadow, +m.receiveShadow, m.renderOrder].join()
      if (!parts.has(id)) parts.set(id, [])
      parts.get(id).push(m)
    })
    for (const items of parts.values()) {
      if (items.length < 2) continue
      const first = items[0]
      const q = new T.InstancedMesh(first.geometry, first.material, items.length)
      q.castShadow = first.castShadow
      q.receiveShadow = first.receiveShadow
      q.renderOrder = first.renderOrder
      items.forEach((m, i) => {
        q.setMatrixAt(i, new T.Matrix4().multiplyMatrices(origin, m.matrixWorld))
        m.removeFromParent()
      })
      parent.add(q)
    }
    return parent
  }
  function lights(top = 0xfffcf4, floor = 0xb1c5d8, ambient = 2, direct = 2.1) {
    const hemi = new T.HemisphereLight(top, floor, ambient)
    const key = new T.DirectionalLight(0xfff4d9, direct)
    key.position.set(19, 31, 24)
    scene.add(hemi, key, key.target)
    if (shadows) {
      key.castShadow = true
      key.shadow.mapSize.set(1536, 1536)
      Object.assign(key.shadow.camera, { near: 0.15, far: 165, left: -38, right: 38, top: 38, bottom: -38 })
      key.shadow.normalBias = 0.027
      key.shadow.bias = -0.00014
      key.shadow.camera.updateProjectionMatrix()
    }
    return { hemi, key }
  }
  function frame(camera, ctx, w, h) {
    if (gl.isContextLost()) return false
    renderer.render(scene, camera)
    ctx.drawImage(canvas, 0, 0, w, h)
    return true
  }
  function dispose() {
    const materialSet = new Set(mats.values()),
      geomSet = new Set(geos.values())
    scene.traverse((m) => {
      if (m.shadow) m.shadow.dispose()
      if (!m.isMesh) return
      materialSet.add(m.material)
      geomSet.add(m.geometry)
      if (m.isInstancedMesh) m.dispose()
    })
    materialSet.forEach((m) => {
      m.map?.dispose()
      m.dispose()
    })
    geomSet.forEach((g) => g.dispose())
    canvas.removeEventListener('webglcontextlost', refresh)
    canvas.removeEventListener('webglcontextrestored', refresh)
    renderer.dispose()
  }
  return {
    renderer,
    scene,
    canvas,
    shape,
    material,
    put,
    box,
    ball,
    tube,
    group,
    rod,
    torus,
    pane,
    batch,
    lights,
    frame,
    available: () => !gl.isContextLost(),
    dispose,
  }
}
export function paint(w, h, fn) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d')
  fn?.(c, w, h)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return { tex, c, canvas }
}
export const ink = (color, opacity = 1) =>
  new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 })
export function fitCamera(camera, center, angle, elev, distance, roll = 0) {
  const flat = distance * Math.cos(elev)
  camera.position.set(
    center.x + Math.sin(angle) * flat,
    center.y + Math.sin(elev) * distance,
    center.z + Math.cos(angle) * flat,
  )
  camera.up.set(0, 1, 0)
  camera.lookAt(center)
  if (roll) camera.rotateZ(roll)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}
export function atScreen(pos, camera, w, h) {
  const q = pos.clone().project(camera)
  return [((1 + q.x) * w) / 2, ((1 - q.y) * h) / 2, q.z]
}
export function rayToPlane(canvas, event, camera, plane = new T.Plane(v3(0, 1, 0), 0)) {
  const rect = canvas.getBoundingClientRect()
  const f = Math.min(rect.width / canvas.width, rect.height / canvas.height)
  const x = (event.clientX - rect.left - rect.width / 2) / ((canvas.width * f) / 2)
  const y = -(event.clientY - rect.top - rect.height / 2) / ((canvas.height * f) / 2)
  const ray = new T.Raycaster()
  ray.setFromCamera({ x, y }, camera)
  return ray.ray.intersectPlane(plane, v3())
}
// Distinguish a tap from an orbit. Wheel zoom is deliberately opt-in on embedded views.
export function handleOrbit(canvas, { hit, drag, start, end, zoom, home }) {
  const pts = new Map()
  let dist = 0,
    base,
    last,
    tapped = false
  const gap = () => {
    const [a, b] = [...pts.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  const coord = (e) => ({ x: e.clientX, y: e.clientY })
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || pts.size >= 2) return
    pts.set(e.pointerId, coord(e))
    canvas.setPointerCapture(e.pointerId)
    if (pts.size === 1) {
      base = last = coord(e)
      tapped = true
      start?.(e)
    } else {
      tapped = false
      dist = gap()
    }
  }
  canvas.onpointermove = (e) => {
    if (!pts.has(e.pointerId)) return
    const p = coord(e)
    pts.set(e.pointerId, p)
    if (pts.size === 2) {
      const d = gap()
      if (d > 10 && dist > 10) zoom?.(clamp(d / dist, 0.75, 1.33))
      dist = d
      return
    }
    if (tapped && Math.hypot(p.x - base.x, p.y - base.y) < 5) return
    tapped = false
    drag?.(
      (p.x - last.x) / Math.max(1, canvas.clientWidth),
      (p.y - last.y) / Math.max(1, canvas.clientHeight),
      e,
    )
    last = p
  }
  canvas.onpointercancel =
    canvas.onpointerup =
    canvas.onlostpointercapture =
      (e) => {
        if (!pts.has(e.pointerId)) return
        pts.delete(e.pointerId)
        if (tapped && e.type === 'pointerup') hit?.(e)
        if (pts.size === 1) last = [...pts.values()][0]
        else end?.()
        tapped = false
      }
  if (zoom)
    canvas.addEventListener(
      'wheel',
      (e) => {
        if (!e.ctrlKey && !e.metaKey && !document.body.classList.contains('cinema')) return
        e.preventDefault()
        zoom(Math.exp(clamp(-0.006 * e.deltaY, -0.4, 0.4)))
      },
      { passive: false },
    )
  if (home) canvas.ondblclick = home
}
export function glow(c, x, y, r, color) {
  const grad = c.createRadialGradient(x, y, 0, x, y, r)
  grad.addColorStop(0, color)
  grad.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = grad
  c.fillRect(x - r, y - r, r * 2, r * 2)
}
export function radialTexture() {
  return paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 1, 64, 64, 64)
    g.addColorStop(0, '#ffffff')
    g.addColorStop(0.37, '#ffffff99')
    g.addColorStop(1, '#ffffff00')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
}

// A procedural photographic strip box for metal and glass. No HDR file requests.
export function studioLights(scene, strength = 1) {
  const env = paint(768, 384, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h)
    ;['#7c95b1', '#c4d0dc', '#425e79', '#15273a', '#060d13', '#101925'].forEach((col, i) =>
      sky.addColorStop(i / 5, col),
    )
    c.fillStyle = sky
    c.fillRect(0, 0, w, h)
    for (const [x, y, a, b] of [
      [18, 101, 94, 44],
      [150, 86, 34, 108],
      [226, 110, 160, 30],
      [418, 141, 70, 49],
      [545, 24, 180, 92],
      [714, 140, 24, 96],
      [302, 196, 200, 7],
      [24, 217, 114, 5],
    ]) {
      c.fillStyle = '#ffffff'
      c.fillRect(x, y, a, b)
    }
  }).tex
  env.mapping = T.EquirectangularReflectionMapping
  scene.environment = env
  scene.environmentIntensity = strength
  return env
}
