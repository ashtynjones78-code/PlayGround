import * as THREE from 'three'

export function std(color, { rough = 0.8, metal = 0.05, emissive = '#000000', ei = 0, flat = false, opacity = 1, transparent = false, side } = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: rough,
    metalness: metal,
    emissive,
    emissiveIntensity: ei,
    flatShading: flat,
    opacity,
    transparent,
    side: side ?? THREE.FrontSide,
  })
}

export function basic(color, { opacity = 1, transparent = false, blending, side, depthWrite = true } = {}) {
  return new THREE.MeshBasicMaterial({
    color,
    opacity,
    transparent: transparent || opacity < 1,
    blending: blending ?? THREE.NormalBlending,
    side: side ?? THREE.FrontSide,
    depthWrite,
    toneMapped: false,
  })
}

export function box(parent, w, h, d, mat, x = 0, y = 0, z = 0, opts = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
  m.position.set(x, y, z)
  if (opts.rx) m.rotation.x = opts.rx
  if (opts.ry) m.rotation.y = opts.ry
  if (opts.rz) m.rotation.z = opts.rz
  m.castShadow = opts.cast !== false
  m.receiveShadow = opts.receive !== false
  if (opts.name) m.name = opts.name
  if (opts.scale) m.scale.set(...opts.scale)
  parent.add(m)
  return m
}

export function cyl(parent, rt, rb, h, mat, x = 0, y = 0, z = 0, opts = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, opts.seg || 16, 1, opts.open || false), mat)
  m.position.set(x, y, z)
  if (opts.rx) m.rotation.x = opts.rx
  if (opts.ry) m.rotation.y = opts.ry
  if (opts.rz) m.rotation.z = opts.rz
  m.castShadow = opts.cast !== false
  m.receiveShadow = opts.receive !== false
  if (opts.scale) m.scale.set(...opts.scale)
  parent.add(m)
  return m
}

export function sph(parent, r, mat, x = 0, y = 0, z = 0, opts = {}) {
  const geo = opts.low ? new THREE.IcosahedronGeometry(r, opts.detail ?? 1) : new THREE.SphereGeometry(r, opts.seg || 16, opts.seg2 || 12)
  const m = new THREE.Mesh(geo, mat)
  m.position.set(x, y, z)
  if (opts.flat) m.material.flatShading = true
  if (opts.rot) m.rotation.set(...opts.rot)
  if (opts.scale) m.scale.set(...opts.scale)
  m.castShadow = opts.cast !== false
  m.receiveShadow = opts.receive !== false
  parent.add(m)
  return m
}

export function plane(parent, w, h, mat, x = 0, y = 0, z = 0, opts = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, opts.sx || 1, opts.sy || 1), mat)
  m.position.set(x, y, z)
  m.rotation.set(opts.rx ?? -Math.PI / 2, opts.ry ?? 0, opts.rz ?? 0)
  m.receiveShadow = opts.receive !== false
  m.castShadow = false
  parent.add(m)
  return m
}

export function cylinderBetween(parent, a, b, radius, mat, opts = {}) {
  const dir = new THREE.Vector3().subVectors(b, a)
  const len = dir.length()
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, opts.seg || 8), mat)
  m.position.copy(a).addScaledVector(dir, 0.5)
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
  m.castShadow = opts.cast !== false
  parent.add(m)
  return m
}

export function sprite(parent, tex, x, y, z, scale, color = '#ffffff', opts = {}) {
  const mat = new THREE.SpriteMaterial({
    map: tex,
    color,
    transparent: true,
    opacity: opts.opacity ?? 1,
    blending: opts.blending ?? THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: opts.depthTest ?? true,
    toneMapped: false,
    fog: opts.fog ?? false,
  })
  const s = new THREE.Sprite(mat)
  s.position.set(x, y, z)
  if (Array.isArray(scale)) s.scale.set(scale[0], scale[1], 1)
  else s.scale.set(scale, scale, 1)
  s.renderOrder = opts.order ?? 2
  parent.add(s)
  return s
}

export function pointLight(parent, color, intensity, distance, x, y, z, decay = 2) {
  const l = new THREE.PointLight(color, intensity, distance, decay)
  l.position.set(x, y, z)
  parent.add(l)
  return l
}

export function setShadow(obj, cast = true, receive = true) {
  obj.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = cast
      o.receiveShadow = receive
    }
  })
  return obj
}

export function shade(hex, amount = 0.2) {
  const c = new THREE.Color(hex)
  if (amount >= 0) c.lerp(new THREE.Color('#ffffff'), amount)
  else c.lerp(new THREE.Color('#000000'), -amount)
  return '#' + c.getHexString()
}
