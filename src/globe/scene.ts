// The globe: plain three.js, no React. Loaded lazily by components/Story.tsx.
// createGlobe() owns everything it allocates and returns a dispose().
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { HUB, HUB2, TRACK, ROUTES, type LatLon } from './scenario'

/** Scroll state, written by Story.tsx, read here every frame.
 *  stage: 0 hero, 1 storm and cone formed, 2 routes flagged, 3 exposure risen, 4 plan applied.
 *  cam:   index into the camera keyframes (0 hero, 1..4 beats). */
export type GlobeState = { stage: number; cam: number }
export type Anchor = { el: HTMLElement; at: 'storm' | 'landfall' | 'hub' | 'hub2' | 'column'; from: number; to?: number }

const RAD = Math.PI / 180
const v3 = ([lat, lon]: LatLon, r = 1) =>
  new THREE.Vector3(Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)).multiplyScalar(r)
const ss = THREE.MathUtils.smoothstep
const C = (h: string) => new THREE.Color(h)
const SKY = '#7cc0ff', AMBER = '#fdca40', RED = '#ff5a52', GREEN = '#3ddc84'

// Camera keyframes: where the camera sits (lat, lon, distance in globe radii) and where the
// globe sits in the frame (fx, fy: fraction of the viewport, + is right / down).
type KF = { lat: number; lon: number; d: number; fx: number; fy: number }
const DESKTOP: KF[] = [
  { lat: 16, lon: -60, d: 3.25, fx: .33, fy: .08 },
  { lat: 20, lon: -62, d: 2.5, fx: .26, fy: 0 },
  { lat: 27, lon: -81, d: 2.6, fx: .22, fy: .02 },
  { lat: -12, lon: -85, d: 2.6, fx: .2, fy: .5 }, // low over the equator: the columns stand up against the horizon
  { lat: 30, lon: -87, d: 2.4, fx: .2, fy: -.04 },
]
// Portrait: the globe sits above the step list.
const PORTRAIT: KF[] = [
  { lat: 16, lon: -60, d: 4.6, fx: .18, fy: -.2 },
  { lat: 19, lon: -66, d: 4.4, fx: 0, fy: -.23 },
  { lat: 27, lon: -84, d: 4.3, fx: 0, fy: -.23 },
  { lat: 10, lon: -78, d: 3.6, fx: 0, fy: -.25 },
  { lat: 30, lon: -90, d: 4.1, fx: 0, fy: -.24 },
]

const NOISE = /* glsl */ `
float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vnoise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*vnoise(p); p=p*2.03+7.1; a*=.5; } return s; }`

export function createGlobe(canvas: HTMLCanvasElement, land: HTMLImageElement, S: GlobeState, anchors: Anchor[], snap: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
  const portrait = () => matchMedia('(max-width: 760px), (max-width: 1024px) and (orientation: portrait)').matches
  let mobile = portrait()
  renderer.setClearColor('#04070d')
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 60)
  const time = { value: 0 }, sun = { value: new THREE.Vector3(1, 0, 0) }

  /* ---- stars ---- */
  {
    const n = 1400, p = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) new THREE.Vector3().randomDirection().multiplyScalar(30).toArray(p, i * 3)
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#9db8d8', size: 1.4, sizeAttenuation: false, transparent: true, opacity: .55, depthWrite: false })))
  }

  /* ---- body: ocean, land fill, graticule, rim ---- */
  const landTex = new THREE.Texture(land); landTex.minFilter = landTex.magFilter = THREE.LinearFilter; landTex.generateMipmaps = false; landTex.needsUpdate = true
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), new THREE.ShaderMaterial({
    uniforms: { uLand: { value: landTex }, uSun: sun },
    vertexShader: /* glsl */ `varying vec3 vObj, vN, vV;
      void main(){ vObj=position; vec4 w=modelMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */ `uniform sampler2D uLand; uniform vec3 uSun; varying vec3 vObj, vN, vV;
      float grid(float a, float st){ float x=abs(fract(a/st+.5)-.5)*st; return 1.-smoothstep(0., fwidth(a)*1.2, x); }
      void main(){
        vec3 n=normalize(vObj); float lon=atan(n.x,n.z), lat=asin(n.y);
        float land=texture2D(uLand, vec2(lon/6.2831853+.5, lat/3.1415927+.5)).r;
        float light=clamp(dot(vN,uSun)*.55+.5,0.,1.); light*=light;
        vec3 ocean=mix(vec3(.010,.022,.048), vec3(.022,.075,.165), light);
        vec3 ground=mix(vec3(.022,.042,.078), vec3(.06,.15,.27), light);
        vec3 col=mix(ocean, ground, smoothstep(.35,.65,land));
        col+=vec3(.12,.3,.52)*smoothstep(.15,.5,land)*(1.-smoothstep(.5,.85,land))*.35*light; // coastline
        col+=max(grid(lon,.2617994), grid(lat,.2617994))*(1.-abs(n.y)*abs(n.y))*.03;          // graticule, 15 degrees
        float f=pow(1.-max(dot(vN,vV),0.),3.2);
        col+=vec3(.16,.42,.85)*f*(.25+.9*light);
        gl_FragColor=vec4(col,1.);
      }`,
  }))
  scene.add(body)

  /* ---- land dots: Fibonacci lattice filtered by the land mask ---- */
  const px = { value: 1 } // pixels per world unit at distance 1
  {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512
    const cx = cv.getContext('2d', { willReadFrequently: true })!; cx.drawImage(land, 0, 0, 1024, 512)
    const m = cx.getImageData(0, 0, 1024, 512).data, pts: number[] = []
    const N = mobile ? 70000 : 130000, ga = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < N; i++) {
      const y = 1 - (i + .5) / N * 2, r = Math.sqrt(1 - y * y), a = i * ga, x = Math.sin(a) * r, z = Math.cos(a) * r
      const u = Math.atan2(x, z) / (2 * Math.PI) + .5, v = .5 - Math.asin(y) / Math.PI
      if (m[(Math.min(511, v * 512 | 0) * 1024 + Math.min(1023, u * 1024 | 0)) * 4] > 127) pts.push(x * 1.003, y * 1.003, z * 1.003)
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    scene.add(new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: { uPx: px, uSun: sun }, transparent: true, depthWrite: false,
      vertexShader: /* glsl */ `uniform float uPx; uniform vec3 uSun; varying float vA;
        void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=max(1.,.0044*uPx/-mv.z);
          vec3 n=normalize(position); float facing=dot(normalize(normalMatrix*n), normalize(-mv.xyz));
          float light=clamp(dot(n,uSun)*.55+.5,0.,1.); vA=smoothstep(.02,.4,facing)*mix(.25,1.,light*light); }`,
      fragmentShader: /* glsl */ `varying float vA; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(.56,.78,1.,vA*smoothstep(.5,.3,d)*.8); }`,
    })))
  }

  /* ---- clouds: slow noise on a shell; this is the "weather" the storm forms out of ---- */
  const stormPos = { value: new THREE.Vector3() }, stormAmt = { value: 0 }
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.01, 96, 64), new THREE.ShaderMaterial({
    uniforms: { uTime: time, uSun: sun, uStorm: stormPos, uAmt: stormAmt }, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `varying vec3 vObj, vV; void main(){ vObj=position; vec4 w=modelMatrix*vec4(position,1.); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */ `uniform float uTime, uAmt; uniform vec3 uSun, uStorm; varying vec3 vObj, vV; ${NOISE}
      void main(){ vec3 n=normalize(vObj);
        float c=fbm(n*3.1+vec3(uTime*.012,0.,uTime*.008)); c=smoothstep(.5,.74,c+.06*fbm(n*9.+uTime*.02));
        float light=clamp(dot(n,uSun)*.55+.5,0.,1.);
        float clear=smoothstep(.12,.34,distance(n,uStorm)); // the storm draws the air around it clear
        float a=c*.3*mix(.3,1.,light)*mix(1.,clear,uAmt)*smoothstep(0.,.3,dot(n,vV));
        gl_FragColor=vec4(vec3(.78,.88,1.),a); }`,
  })))

  /* ---- atmosphere ---- */
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.16, 96, 64), new THREE.ShaderMaterial({
    uniforms: { uSun: sun }, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `varying vec3 vN, vP, vW; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vP=mv.xyz; vW=normalize(position); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: /* glsl */ `uniform vec3 uSun; varying vec3 vN, vP, vW;
      void main(){ float c=-dot(normalize(vN), normalize(-vP)); float x=smoothstep(0.,.5,c); float a=pow(x,6.)*.85+pow(x,2.)*.14;
        float light=clamp(dot(vW,uSun)*.6+.5,0.,1.); gl_FragColor=vec4(vec3(.2,.5,1.)*a*(.12+.88*light*light),1.); }`,
  })))

  /* ---- storm track and forecast cone ---- */
  const track = new THREE.CatmullRomCurve3(TRACK.map(p => v3(p)), false, 'centripetal')
  const onTrack = (t: number, out: THREE.Vector3) => track.getPoint(t, out).normalize()
  const T_LAND = (() => { const h = v3(HUB); let best = 0, bd = 9; const p = new THREE.Vector3(); for (let i = 0; i <= 400; i++) { const d = onTrack(i / 400, p).distanceTo(h); if (d < bd) { bd = d; best = i / 400 } } return best })()
  const stormT = { value: 0 }, coneDraw = { value: 0 }
  const coneW = (t: number) => .01 + .075 * t
  {
    const M = 120, pos: number[] = [], aT: number[] = [], aS: number[] = [], aW: number[] = [], idx: number[] = []
    const c = new THREE.Vector3(), c2 = new THREE.Vector3(), side = new THREE.Vector3()
    for (let i = 0; i <= M; i++) {
      const t = i / M; onTrack(t, c); onTrack(Math.min(1, t + .004), c2).sub(onTrack(Math.max(0, t - .004), side))
      side.copy(c2).cross(c).normalize()
      for (const s of [-1, 1]) { const p = c.clone().addScaledVector(side, s * coneW(t)).normalize().multiplyScalar(1.006); pos.push(p.x, p.y, p.z); aT.push(t); aS.push(s); aW.push(coneW(t)) }
      if (i < M) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2)
    }
    const g = new THREE.BufferGeometry(); g.setIndex(idx)
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(aT, 1))
    g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 1)); g.setAttribute('aW', new THREE.Float32BufferAttribute(aW, 1))
    scene.add(new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { uT: stormT, uDraw: coneDraw, uCol: { value: C(AMBER) }, uLand: { value: T_LAND } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: /* glsl */ `attribute float aT, aS, aW; varying float vT, vS, vW; void main(){ vT=aT; vS=aS; vW=aW; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: /* glsl */ `uniform float uT, uDraw, uLand; uniform vec3 uCol; varying float vT, vS, vW;
        void main(){ float end=uT+(1.-uT)*uDraw; if(vT<uT||vT>end) discard;
          float s=abs(vS), edge=smoothstep(1.-.0035/vW, 1.-.0012/vW, s);
          float mid=(1.-smoothstep(.0008/vW, .002/vW, s))*step(.5, fract(vT*46.));
          float a=(.15+.5*edge+.75*mid)*smoothstep(uT,uT+.04,vT)*(1.-smoothstep(.93,1.,vT));
          a*=mix(1.,.55,smoothstep(uLand,uLand+.02,vT)); // past landfall the forecast is less certain
          gl_FragColor=vec4(uCol,a); }`,
    })))
  }

  /* ---- the storm itself: a spiral on a disc tangent to the surface ---- */
  const storm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { uTime: time, uAmt: stormAmt }, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */ `uniform float uTime, uAmt; varying vec2 vP; ${NOISE}
      void main(){ float r=length(vP); if(r>1.) discard; float th=atan(vP.y,vP.x), spin=uTime*.22;
        float k=th-spin+5.2*log(r+.035);                       // trailing arms, counter-clockwise
        vec2 q=vec2(cos(k),sin(k))*r;                          // noise sampled in the rotating spiral frame
        float tex=fbm(vec3(q*5.,uTime*.05))-.5;
        float band=smoothstep(.2,.85,.5+.5*cos(2.*k)+tex*1.1);
        float env=1.-smoothstep(.22,1.,r), core=1.-smoothstep(.06,.42,r), eye=smoothstep(.028,.07,r);
        float d=clamp((band*env*1.15+core*.85+tex*.3*env)*eye,0.,1.);
        gl_FragColor=vec4(mix(vec3(.55,.72,1.),vec3(.97,.985,1.),d), d*uAmt*.9); }`,
  }))
  scene.add(storm)

  /* ---- routes: tubes along lifted great circles ---- */
  const arcPoint = (a: THREE.Vector3, b: THREE.Vector3, u: number, lift: number, out: THREE.Vector3) => {
    const w = a.angleTo(b), s = Math.sin(w)
    return out.copy(a).multiplyScalar(Math.sin((1 - u) * w) / s).addScaledVector(b, Math.sin(u * w) / s).multiplyScalar(1.004 + lift * Math.sin(Math.PI * u))
  }
  const U = { uTime: time, uDraw: { value: 0 }, uRisk: { value: 0 }, uFix: { value: 0 }, uAir: { value: 0 },
    uSky: { value: C(SKY) }, uRed: { value: C(RED) }, uGreen: { value: C(GREEN) }, uAmber: { value: C(AMBER) }, uPx: px }
  {
    const KIND = { safe: 0, risk: 1, reroute: 2, trunk: 3 }
    const tubes = ROUTES.map((r, i) => {
      const a = v3(r.from), b = v3(r.to), lift = .012 + .1 * a.angleTo(b) * (r.kind === 'reroute' ? 1.25 : 1)
      const curve = new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, j) => arcPoint(a, b, j / 40, lift, new THREE.Vector3())))
      const g = new THREE.TubeGeometry(curve, 56, mobile ? .0021 : .001, 5, false), n = g.attributes.position.count
      g.setAttribute('aKind', new THREE.Float32BufferAttribute(new Float32Array(n).fill(KIND[r.kind]), 1))
      g.setAttribute('aSeed', new THREE.Float32BufferAttribute(new Float32Array(n).fill((i * .618034) % 1), 1))
      return g
    })
    const g = mergeGeometries(tubes); tubes.forEach(t => t.dispose())
    scene.add(new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false,
      vertexShader: /* glsl */ `attribute float aKind, aSeed; varying float vU, vK, vSeed; void main(){ vU=uv.x; vK=aKind; vSeed=aSeed; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: /* glsl */ `uniform float uTime, uDraw, uRisk, uFix; uniform vec3 uSky, uRed, uGreen; varying float vU, vK, vSeed;
        void main(){
          float risk=step(.5,vK)*(1.-step(1.5,vK)), fresh=step(1.5,vK)*(1.-step(2.5,vK)), trunk=step(2.5,vK);
          float draw=mix(uDraw,uFix,fresh)*1.35-vSeed*.35; if(vU>draw) discard;
          float hot=max(risk,trunk)*uRisk;
          vec3 col=mix(uSky,uRed,hot); float a=mix(.5,.85,hot);
          float cut=risk*uFix; a*=mix(1.,.3*step(.5,fract(vU*26.)),cut);            // paused routes thin out to dashes
          col=mix(col,uGreen,max(fresh,trunk*uFix)); a=mix(a,.95,max(fresh,trunk*uFix));
          float pulse=smoothstep(.035,0.,abs(vU-fract(uTime*.07+vSeed*7.)))*(1.-cut);  // aircraft
          pulse=mix(pulse, smoothstep(.1,0.,abs(fract(vU*3.-uTime*.3)-.5)), trunk*uFix); // aircraft moving to the second hub
          gl_FragColor=vec4(col+pulse*.9, min(1.,a+pulse)); }`,
    })))
  }

  /* ---- airports ---- */
  {
    const pos: number[] = [], kind: number[] = [], seen = new Set<string>()
    const add = (p: LatLon, k: number) => { const key = p.join(); if (seen.has(key)) return; seen.add(key); v3(p, 1.005).toArray(pos, pos.length); kind.push(k) }
    add(HUB, 2); add(HUB2, 3)
    ROUTES.forEach(r => add(r.to, r.kind === 'risk' ? 1 : 0))
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1))
    scene.add(new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false,
      vertexShader: /* glsl */ `attribute float aKind; uniform float uPx; varying float vK, vF;
        void main(){ vK=aKind; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=mix(.013,.034,step(1.5,aKind))*uPx/-mv.z;
          vF=smoothstep(0.,.3,dot(normalize(normalMatrix*normalize(position)), normalize(-mv.xyz))); }`,
      fragmentShader: /* glsl */ `uniform float uAir, uRisk, uFix; uniform vec3 uSky, uRed, uGreen; varying float vK, vF;
        void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard;
          float hub=step(1.5,vK), hot=(step(.5,vK)*(1.-step(2.5,vK)))*uRisk;
          vec3 col=mix(uSky,uRed,hot); col=mix(col,uGreen,step(2.5,vK)*uFix);
          float dot_=1.-smoothstep(mix(.5,.28,hub),mix(.7,.4,hub),d), ring=hub*smoothstep(.62,.72,d)*(1.-smoothstep(.86,.98,d));
          gl_FragColor=vec4(mix(col,vec3(1.),dot_*.55), (dot_+ring)*uAir*vF); }`,
    })))
  }

  /* ---- exposure columns ---- */
  const cols = [{ at: HUB, h: .21, r: .0062 }, ...ROUTES.filter(r => r.cost).map(r => ({ at: r.to, h: r.cost! * .2, r: .0036 }))]
  const colGeo = new THREE.CylinderGeometry(1, 1, 1, 6, 1).translate(0, .5, 0)
  const colMat = (ghost: boolean) => new THREE.ShaderMaterial({
    uniforms: { uA: { value: 0 }, uLo: { value: C(AMBER) }, uHi: { value: C(RED) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `varying float vY; varying vec3 vN; void main(){ vY=position.y; vN=normalize(normalMatrix*mat3(instanceMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`,
    fragmentShader: ghost
      ? /* glsl */ `uniform float uA; uniform vec3 uHi; varying float vY; void main(){ gl_FragColor=vec4(uHi, uA*.16*(.3+.7*vY)); }`
      : /* glsl */ `uniform float uA; uniform vec3 uLo, uHi; varying float vY; varying vec3 vN;
        void main(){ vec3 c=mix(uLo,uHi,smoothstep(0.,.9,vY)); float sh=.7+.3*abs(vN.z); gl_FragColor=vec4(c*sh*(1.+.4*vY), uA*(.6+.4*vY)); }`,
  })
  const columns = new THREE.InstancedMesh(colGeo, colMat(false), cols.length), ghosts = new THREE.InstancedMesh(colGeo, colMat(true), cols.length)
  columns.frustumCulled = ghosts.frustumCulled = false; scene.add(ghosts, columns)
  const colBase = cols.map(c => { const o = new THREE.Object3D(); o.position.copy(v3(c.at, 1.004)); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v3(c.at)); return o })
  const setCols = (mesh: THREE.InstancedMesh, k: number) => { cols.forEach((c, i) => { const o = colBase[i]; o.scale.set(c.r, Math.max(1e-4, c.h * k), c.r); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix) }); mesh.instanceMatrix.needsUpdate = true }

  /* ---- camera ---- */
  const cam = { lat: 0, lon: 0, d: 3, fx: 0, fy: 0 }, ptr = { x: 0, y: 0, sx: 0, sy: 0 }
  let W = 1, H = 1, first = true
  const target = (u: number): KF => {
    const K = mobile ? PORTRAIT : DESKTOP, i = Math.min(K.length - 2, Math.floor(u)), f = Math.min(1, u - i), a = K[i], b = K[i + 1], L = THREE.MathUtils.lerp
    return { lat: L(a.lat, b.lat, f), lon: L(a.lon, b.lon, f), d: L(a.d, b.d, f), fx: L(a.fx, b.fx, f), fy: L(a.fy, b.fy, f) }
  }
  function resize() {
    mobile = portrait(); W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2)); renderer.setSize(W, H, false)
    px.value = H * renderer.getPixelRatio() / (2 * Math.tan(camera.fov * RAD / 2))
  }
  const onPtr = (e: PointerEvent) => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1 }
  addEventListener('resize', resize); addEventListener('pointermove', onPtr, { passive: true }); resize()

  /* ---- loop ---- */
  const clock = new THREE.Clock(), tmp = new THREE.Vector3(), camDir = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3()
  const hubV = v3(HUB), hub2V = v3(HUB2), landV = onTrack(T_LAND, new THREE.Vector3()).clone()
  let raf = 0, running = false, stage = S.stage
  function frame() {
    const dt = Math.min(clock.getDelta(), .05), k = snap || first ? 1 : 1 - Math.exp(-dt * 5)
    time.value = snap ? 20 : clock.elapsedTime
    stage += (S.stage - stage) * (snap || first ? 1 : 1 - Math.exp(-dt * 7))
    const s = stage

    // camera: ease toward the keyframe, drift a little, lean with the pointer
    const g = target(S.cam), sway = snap ? 0 : Math.max(0, 1 - S.cam) // the idle sway belongs to the hero only
    cam.lat += (g.lat - cam.lat) * k; cam.lon += (g.lon - cam.lon) * k; cam.d += (g.d - cam.d) * k; cam.fx += (g.fx - cam.fx) * k; cam.fy += (g.fy - cam.fy) * k
    ptr.sx += (ptr.x - ptr.sx) * Math.min(1, dt * 2.5); ptr.sy += (ptr.y - ptr.sy) * Math.min(1, dt * 2.5)
    const lon = cam.lon + sway * 9 * Math.sin(time.value * .09) + (snap ? 0 : ptr.sx * 2.5), lat = cam.lat + (snap ? 0 : -ptr.sy * 2)
    camera.position.copy(v3([lat, lon], cam.d)); camera.up.set(0, 1, 0); camera.lookAt(0, 0, 0)
    camera.aspect = W / H; camera.setViewOffset(W, H, -cam.fx * W, -cam.fy * H, W, H); camera.updateMatrixWorld()
    camera.getWorldDirection(camDir); right.setFromMatrixColumn(camera.matrixWorld, 0); up.setFromMatrixColumn(camera.matrixWorld, 1)
    sun.value.copy(camDir).multiplyScalar(-.55).addScaledVector(right, -.62).addScaledVector(up, .5).normalize()

    // weather
    stormT.value = .04 + .2 * ss(s, 0, 4)
    onTrack(stormT.value, stormPos.value); storm.position.copy(stormPos.value).multiplyScalar(1.014); storm.lookAt(tmp.copy(stormPos.value).multiplyScalar(3))
    stormAmt.value = .4 + .6 * ss(s, .05, .6)
    storm.scale.setScalar((mobile ? .17 : .14) * (.6 + .4 * ss(s, .05, .7)))
    coneDraw.value = ss(s, .4, 1)
    // network
    U.uAir.value = ss(s, 1, 1.25); U.uDraw.value = ss(s, 1.05, 1.7); U.uRisk.value = ss(s, 1.55, 1.95); U.uFix.value = ss(s, 3.1, 3.8)
    // exposure
    const rise = ss(s, 2.1, 2.75), fix = ss(s, 3.15, 3.8)
    setCols(columns, rise * THREE.MathUtils.lerp(1, 2.9 / 6.8, fix)); setCols(ghosts, rise)
    ;(columns.material as THREE.ShaderMaterial).uniforms.uA.value = rise; (ghosts.material as THREE.ShaderMaterial).uniforms.uA.value = fix

    renderer.render(scene, camera)

    // html anchored to the scene
    for (const a of anchors) {
      const p = a.at === 'storm' ? tmp.copy(stormPos.value).multiplyScalar(1.02) : a.at === 'landfall' ? tmp.copy(landV).multiplyScalar(1.01)
        : a.at === 'hub2' ? tmp.copy(hub2V).multiplyScalar(1.01) : a.at === 'column' ? tmp.copy(hubV).multiplyScalar(1.004 + cols[0].h * rise * THREE.MathUtils.lerp(1, 2.9 / 6.8, fix)) : tmp.copy(hubV).multiplyScalar(1.01)
      const facing = ss(tmp.clone().normalize().dot(camDir) * -1, .05, .3)
      const o = ss(s, a.from, a.from + .3) * (a.to ? 1 - ss(s, a.to, a.to + .3) : 1) * facing
      a.el.style.opacity = o.toFixed(3)
      if (o > 0) { p.project(camera); a.el.style.transform = `translate(${((p.x + 1) / 2 * W).toFixed(1)}px,${((1 - p.y) / 2 * H).toFixed(1)}px)` }
    }
    if (first) { first = false; canvas.dataset.ready = '1' }
    // snap is for screenshots on software renderers: a few frames a second is plenty and keeps the browser responsive
    if (running) raf = snap ? window.setTimeout(frame, 350) : requestAnimationFrame(frame)
  }
  const start = () => { if (running) return; running = true; clock.getDelta(); raf = requestAnimationFrame(frame) }
  const stop = () => { running = false; cancelAnimationFrame(raf); clearTimeout(raf) }

  return {
    start, stop,
    dispose() {
      stop(); removeEventListener('resize', resize); removeEventListener('pointermove', onPtr)
      scene.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose?.() })
      landTex.dispose(); renderer.dispose()
    },
  }
}
