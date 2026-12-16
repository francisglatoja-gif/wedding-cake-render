import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import * as W3 from './world3d.js';
import * as LT from './lighting.js';
import * as STORY from './story.js';
const { FPS, TOTAL, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt, fxAt } = STORY;

const W = window.RENDER_W || 1080, H = window.RENDER_H || 1920, SC = W / 1080; // phone page sets RENDER_W/H/SAMPLES before loading this module
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
const HF = THREE.HalfFloatType; // the depth pass stores depth in alpha, so float targets are required (phone.html checks support first)
const MSAA = window.RENDER_SAMPLES ?? 4;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- shared real-sun, drifting cloud-shadow, & specular highlight shader uniforms ----------
const worldLightU = {
  uSunDir:      { value: new THREE.Vector3(0.4, 0.7, 0.5) },
  uSunCol:      { value: new THREE.Color('#fff6e4') },
  uCloudOffset: { value: new THREE.Vector2(0, 0) },
  uCloudAmt:    { value: 0.42 },
  uCloudScale:  { value: 0.048 },
  uSunSpec:     { value: 1.0 },
  uNight:       { value: 0.0 },
};

// Shared GLSL for soft drifting cloud shadows projected along the real sun ray onto y = 48 m!
const CLOUD_GLSL = `
uniform vec3 uSunDir;
uniform vec2 uCloudOffset;
uniform float uCloudAmt;
uniform float uCloudScale;
float cHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float cNoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(cHash(i), cHash(i + vec2(1.0, 0.0)), u.x),
             mix(cHash(i + vec2(0.0, 1.0)), cHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float cloudShadowMask(vec3 wp){
  if (uCloudAmt < 0.005) return 0.0;
  float sy = max(uSunDir.y, 0.24);
  vec2 cp = (wp.xz + (uSunDir.xz / sy) * max(0.0, 48.0 - wp.y)) * uCloudScale + uCloudOffset;
  float n = 0.56 * cNoise(cp) + 0.29 * cNoise(cp * 2.13 + vec2(4.7, 1.9)) + 0.15 * cNoise(cp * 4.3 + vec2(9.2, 5.4));
  return smoothstep(0.44, 0.72, n);
}
`;

// ---------- high-contrast 3-step toon gradient + textured world kit (zero flat untextured surfaces!) ----------
const grad = (() => {
  const d = new Uint8Array([54, 54, 54, 255, 168, 168, 168, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const toon = (opts = {}) => {
  const { shiny = 0, shininess = 64, ...rest } = opts;
  const m = new THREE.MeshToonMaterial({ gradientMap: grad, ...rest });
  m.userData.shiny = shiny;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uSunDir = worldLightU.uSunDir;
    sh.uniforms.uSunCol = worldLightU.uSunCol;
    sh.uniforms.uCloudOffset = worldLightU.uCloudOffset;
    sh.uniforms.uCloudAmt = worldLightU.uCloudAmt;
    sh.uniforms.uCloudScale = worldLightU.uCloudScale;
    sh.uniforms.uSunSpec = worldLightU.uSunSpec;
    sh.uniforms.uNight = worldLightU.uNight;
    sh.uniforms.uShiny = { value: shiny };
    sh.uniforms.uShininess = { value: shininess };
    sh.vertexShader = 'varying vec3 vWPos;\nvarying vec3 vWNorm;\n' + sh.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvWNorm = normalize(mat3(modelMatrix) * objectNormal);'
    );
    sh.fragmentShader = 'varying vec3 vWPos;\nvarying vec3 vWNorm;\nuniform vec3 uSunCol;\nuniform float uSunSpec, uNight, uShiny, uShininess;\n' + CLOUD_GLSL + sh.fragmentShader
      .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        float _cMask = cloudShadowMask(vWPos);
        float _cLit = 1.0 - uCloudAmt * _cMask;
        if (uCloudAmt > 0.005) reflectedLight.directDiffuse *= _cLit;
        if (uShiny > 0.001) {
          vec3 _N = normalize(vWNorm);
          if (!gl_FrontFacing) _N = -_N;
          vec3 _V = normalize(cameraPosition - vWPos);
          vec3 _L = normalize(uSunDir);
          vec3 _H = normalize(_L + _V);
          float _ndl = max(dot(_N, _L), 0.0);
          float _shMask = getShadowMask();
          float _sp = pow(max(dot(_N, _H), 0.0), uShininess * 0.36);
          float _hi = smoothstep(0.62, 0.82, _sp) * smoothstep(0.05, 0.18, _ndl) * _shMask * _cLit;
          float _hiN = smoothstep(0.76, 0.90, pow(max(dot(_N, _V), 0.0), uShininess * 0.28)) * uNight * smoothstep(0.16, 0.50, length(reflectedLight.directDiffuse)) * 0.52;
          reflectedLight.directDiffuse += mix(uSunCol, vec3(1.0), 0.55) * (_hi * uSunSpec * 1.40 + _hiN) * uShiny;
        }
      `);
  };
  return m;
};
const worldKit = W3.makeWorldKit(scene, toon);

// ---------- ink / normal-depth contract ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});

// ---------- sky dome (real sun disc + sunset Mie halo + pale moon + twinkling night stars!) ----------
const skyU = {
  top: { value: new THREE.Color() }, hor: { value: new THREE.Color() },
  sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 },
  moonDir: { value: new THREE.Vector3(0, 0.5, -0.8) }, moonAmt: { value: 0 }, starAmt: { value: 0 }, time: { value: 0 },
};
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol, moonDir; uniform float sunSize, moonAmt, starAmt, time; varying vec3 vP;
    float sHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){
      vec3 d = normalize(vP);
      float h = clamp(d.y, 0., 1.);
      vec3 c = mix(hor, top, pow(h, .52));
      if (d.y < 0.) c = hor;
      // Real sun disc + warm atmospheric halo (glows strongly as the sun lowers toward sunset!)
      float s = dot(d, normalize(sunDir));
      float sunPresent = step(.0004, sunSize);
      float disc = smoothstep(1. - sunSize, 1. - sunSize * .55, s);
      float halo = .42 * pow(max(s, 0.), 16.) + .18 * pow(max(s, 0.), 4.) * (1. - clamp(sunDir.y * 2.2, 0., 1.));
      c += sunCol * (disc * 1.15 + halo) * sunPresent;
      // Pale moon disc + soft halo at dusk/night
      if (moonAmt > 0.01) {
        float m = dot(d, normalize(moonDir));
        float mDisc = smoothstep(0.9982, 0.9990, m);
        float mHalo = 0.22 * pow(max(m, 0.), 42.);
        c += vec3(0.84, 0.90, 1.0) * (mDisc * 0.95 + mHalo) * moonAmt;
      }
      // Subtle twinkling night stars above the horizon
      if (starAmt > 0.01 && d.y > 0.04) {
        vec2 suv = vec2(atan(d.z, d.x) * 42.0, asin(clamp(d.y, -1., 1.)) * 42.0);
        vec2 sid = floor(suv), sf = fract(suv) - 0.5;
        float rnd = sHash(sid);
        if (rnd > 0.935) {
          float tw = 0.65 + 0.35 * sin(time * 0.12 + rnd * 60.0);
          float pt = smoothstep(0.16, 0.02, length(sf));
          c += vec3(0.88, 0.94, 1.0) * pt * tw * starAmt * smoothstep(0.04, 0.22, d.y);
        }
      }
      gl_FragColor = vec4(c, 1.);
    }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 0.62); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2.65); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.025; sun.shadow.radius = 2.0;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world (100% procedural, textured, articulated, horizon-spanning, story-reactive!) ----------
// Stories can export `buildWorld(kit, W3)` to build their own custom articulated 3D world from scratch,
// or omit it to use the default Pinoy Barrio world (y = 0 ground, horizon ridges, bahay, sari-sari, kubo, jeepney, trees, sampayan, posts/wires).
const activeWorld = STORY.buildWorld ? STORY.buildWorld(worldKit, W3) : W3.buildDefaultBarrio(worldKit);
const GROUND_Y = STORY.GROUND_Y ?? 0;

// ---------- cards ----------
// Generous design space x in [-200, 800] (1000 du = 2.25 m wide), y in [-100, 1050] (1150 du = 2.59 m tall), soles at (300, 975) -> local (0, 0).
// Prevents clipping during full-body poses (lying down, jumping, kicking, wide running strides, reaching) while staying 100% compatible with legacy 600x1000 art.
const DW = 1000, DH = 1150, DX0 = -200, DY0 = -100, CW = 1500, CH = 1725, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * (DW / 1000), CM * (DH / 1000)); cardGeo.translate(0, CM * (DH / 2000 - 0.075), 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
// Cards receive the sun's real shadow map (trees & roofs cast shadows onto characters!), drifting cloud shadows,
// AND real night headlights/lamps, while keeping characters' white faces clean & crisp (never muddy gray!) even at dark night!
const cardU = { sunDir: { value: new THREE.Vector3(0, 1, 0) }, cast: { value: new THREE.Color(0.50, 0.54, 0.72) } };
const cardMaterial = (map) => {
  const m = new THREE.MeshLambertMaterial({ map, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uSunDir = cardU.sunDir;
    sh.uniforms.uCast = cardU.cast;
    sh.uniforms.uCloudOffset = worldLightU.uCloudOffset;
    sh.uniforms.uCloudAmt = worldLightU.uCloudAmt;
    sh.uniforms.uCloudScale = worldLightU.uCloudScale;
    sh.uniforms.uNight = worldLightU.uNight;
    // look up the shadow slightly toward the sun so a flat card never shadows itself, while catching roof/tree shadows cleanly!
    sh.vertexShader = 'uniform vec3 uSunDir;\nvarying vec3 vWPos;\n' + sh.vertexShader.replace(
      '#include <worldpos_vertex>',
      '#include <worldpos_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#ifdef USE_SHADOWMAP\n worldPosition.xyz += uSunDir * 0.28;\n#endif'
    );
    sh.fragmentShader = 'uniform vec3 uCast;\nuniform float uNight;\nvarying vec3 vWPos;\n' + CLOUD_GLSL + sh.fragmentShader
      .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
      .replace('#include <opaque_fragment>', `
        // Evaluate white-face detection in perceptual sRGB space so BOTH the pure-white lit side (#ffffff)
        // AND the cool cel-shaded side (#9fb0dc) stay crisp & clean at dark night (never muddy gray or crushed navy)!
        vec3 _srgb = pow(max(diffuseColor.rgb, vec3(0.0)), vec3(0.4545));
        float _cMax = max(_srgb.r, max(_srgb.g, _srgb.b));
        float _cMin = min(_srgb.r, min(_srgb.g, _srgb.b));
        float _whiteFace = smoothstep(0.54, 0.64, _cMin) * (1.0 - smoothstep(0.24, 0.36, _cMax - _cMin));
        float _cloudLit = 1.0 - uCloudAmt * 0.65 * cloudShadowMask(vWPos);
        float _sh = min(getShadowMask(), _cloudLit);
        // Detect real night headlights / porch lamp pools hitting the character card!
        float _lampGlow = clamp((length(reflectedLight.directDiffuse) - 0.30) * 1.15, 0.0, 1.0) * uNight;
        vec3 _bodyNight = mix(vec3(1.0), vec3(0.44, 0.50, 0.66), uNight * (1.0 - _lampGlow * 0.85));
        vec3 _faceNight = mix(vec3(1.0), vec3(0.97, 0.98, 1.00), uNight * (1.0 - _lampGlow * 0.4));
        vec3 _baseMult = mix(_bodyNight, _faceNight, _whiteFace);
        vec3 _shTint = mix(uCast, mix(uCast, vec3(0.84, 0.88, 0.98), 0.82), _whiteFace * uNight);
        vec3 _warmLamp = vec3(1.0, 0.92, 0.74) * _lampGlow * 0.28 * (1.0 - _whiteFace * 0.75);
        outgoingLight = diffuseColor.rgb * _baseMult * mix(_shTint, vec3(1.0), _sh) + diffuseColor.rgb * _warmLamp;
        #include <opaque_fragment>
      `);
  };
  return m;
};
class Card {
  constructor() {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = cardMaterial(this.t);
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key && key === this.key) return; this.key = key || '';
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH);
    g.setTransform(CW / DW, 0, 0, CH / DH, -DX0 * CW / DW, -DY0 * CH / DH);
    const p = new T.Pen(g); this.report = fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- held props: real 3D textured objects declared by the story as PROPS = { id: { make(kit), at(object, f, ctx) } } ----------
const props = {};
for (const [id, d] of Object.entries(STORY.PROPS || {})) { props[id] = d.make({ THREE, toon, P, W3, kit: worldKit }); scene.add(props[id]); }
const placeProps = (f) => { for (const [id, d] of Object.entries(STORY.PROPS || {})) { const o = props[id]; o.visible = true; d.at(o, f, { camera, T, camPos: camera.position.toArray(), world: activeWorld }); o.updateMatrixWorld(true); } };

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: MSAA, type: HF });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: HF, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: HF });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 }, fade: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash, fade; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    c *= 1. - fade;
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f = 0, W_ = {}) {
  const night = L.night ?? 0;
  hemi.color.set(L.sky || '#b8d8ff'); hemi.groundColor.set(L.ground || '#645840'); hemi.intensity = L.hemi ?? 0.64;
  sun.color.set(L.sun || '#fff4df'); sun.intensity = L.sunI ?? 2.60;
  scene.fog.color.set(L.fog || '#cfe4f7'); scene.fog.near = L.fogNear ?? 52; scene.fog.far = L.fogFar ?? 700;
  skyU.top.value.set(L.skyTop || '#3678d8'); skyU.hor.value.set(L.skyHor || L.fog || '#d2e7fa');
  skyU.sunCol.value.set(L.sunDisc || '#ffe9b8'); skyU.sunSize.value = L.sunSize ?? 0.0028;
  const [maz, mel] = L.moonDir || [218, 34];
  skyU.moonDir.value.set(Math.cos(rx(mel)) * Math.cos(rx(maz)), Math.sin(rx(mel)), Math.cos(rx(mel)) * Math.sin(rx(maz)));
  skyU.moonAmt.value = L.moonAmt ?? (night > 0.35 ? night : 0);
  skyU.starAmt.value = L.starAmt ?? (night > 0.35 ? night : 0);
  skyU.time.value = f;
  // Shared world-space drifting cloud shadows + specular + night uniforms
  worldLightU.uSunCol.value.set(L.sun || '#fff4df');
  worldLightU.uCloudAmt.value = L.cloudAmt ?? (night > 0.5 ? 0.0 : 0.42);
  worldLightU.uCloudScale.value = L.cloudScale ?? 0.048;
  const wind = W_.wind ?? 0.45;
  worldLightU.uCloudOffset.value.set(f * 0.018 * (0.5 + wind) + (W_.cloudPhase || 0), f * 0.006 * (0.4 + wind));
  worldLightU.uSunSpec.value = L.sunSpec ?? (night > 0.5 ? 0.25 : 1.05);
  worldLightU.uNight.value = night;
  inkU.sat.value = L.sat ?? 1.08; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
}
function placeSun(L, focus) {
  const az = rx(L.az ?? 125), el = rx(L.el ?? 44);
  tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  worldLightU.uSunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 24, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

let curL = { az: 125, el: 44 };
const ray = new THREE.Ray(), plane = new THREE.Plane(), V = () => new THREE.Vector3();
const onCard = (mesh, cam, world) => {
  ray.origin.copy(cam.position); ray.direction.copy(world).sub(cam.position).normalize();
  plane.setFromNormalAndCoplanarPoint(V().set(0, 0, 1).applyQuaternion(mesh.quaternion), mesh.position);
  const hit = ray.intersectPlane(plane, V()); if (!hit) return null;
  const l = mesh.worldToLocal(hit.clone());
  return { x: 300 + l.x / CM * 1000, y: 975 - l.y / CM * 1000, hit };
};
const findGrip = (mesh, cam, ref) => {
  const [id, name] = ref;
  // Support gripping EITHER a story prop in PROPS OR an articulated world part (e.g. ['world.bahay.doorPivot', 'KNOB'])!
  let o = props[id];
  if (!o && id.startsWith('world.')) {
    o = id.split('.').slice(1).reduce((acc, k) => acc && (acc.parts ? acc.parts[k] : acc[k]), activeWorld);
  }
  const g = o && o.userData && o.userData.grips && o.userData.grips[name];
  if (!g) { console.warn('grip not found: ' + id + '.' + name); return null; }
  const w = o.localToWorld(V().fromArray(g.p)), w2 = o.localToWorld(V().fromArray(g.p).addScaledVector(V().fromArray(g.axis), 0.06));
  const a = onCard(mesh, cam, w), b = onCard(mesh, cam, w2); if (!a || !b) return null;
  return { x: a.x, y: a.y, a: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI, hit: a.hit, world: w, r: g.r || 0.02 };
};

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  let n = 0; window.gripMiss = []; window.lastSkeletons = [];
  list.forEach((a) => {
    const c = getCard(n++);
    const camYawRad = Math.atan2(cam.position.x - a.x, cam.position.z - a.z);
    const ry = camYawRad + (a.yaw || 0), az = rx(curL.az ?? 125), el = rx(curL.el ?? 44);
    const wx = Math.cos(el) * Math.cos(az), wy = Math.sin(el), wz = Math.cos(el) * Math.sin(az);
    T.setSceneLight(a.lightDir || [wx * Math.cos(ry) - wz * Math.sin(ry), wy, wx * Math.sin(ry) + wz * Math.cos(ry)], {
      flip: !!a.flip, roll: (a.roll || 0) * 180 / Math.PI,
      shadow: typeof a.shadow === 'string' ? a.shadow : curL.shadow,
      amt: a.shadowAmt ?? curL.shadowAmt,
      night: curL.night ?? 0,
      sunCol: curL.sunColCard || curL.sun || '#fff7e6',
    });
    const s = a.s || 1;
    c.mesh.position.set(a.x, a.y, a.z); c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s); c.mesh.rotation.set(0, ry, a.roll || 0); c.mesh.updateMatrixWorld(true);
    const fwdX = Math.sin(ry), fwdZ = Math.cos(ry);
    const proj = (w) => {
      const pt = onCard(c.mesh, cam, V().set(w[0], w[1], w[2]));
      const z = (w[0] - a.x) * fwdX + (w[2] - a.z) * fwdZ;
      if (pt) return [pt.x, pt.y, z];
      const k = 1000 / (CM * s);
      return [300 + ((w[0] - a.x) * fwdZ - (w[2] - a.z) * fwdX) * k, 975 - (w[1] - a.y) * k, z];
    };
    const ctx = { proj, anchor: [a.x, a.y, a.z], s, camYaw: camYawRad * 180 / Math.PI }, found = {};
    if (a.grips) {
      ctx.grip = {}; ctx.gripsWorld = {};
      for (const side of ['L', 'R']) {
        if (!a.grips[side]) continue;
        const G = findGrip(c.mesh, cam, a.grips[side]);
        if (G) {
          found[side] = G;
          ctx.grip[side] = { x: Math.round(G.x * 2) / 2, y: Math.round(G.y * 2) / 2, a: Math.round(G.a) };
          ctx.gripsWorld[side] = G.world.toArray();
        }
      }
    }
    const camSig = `${Math.round(cam.position.x * 40)},${Math.round(cam.position.y * 40)},${Math.round(cam.position.z * 40)}`;
    const key = a.fresh ? null : (a.key + '|' + T.lightSig() + '|' + camSig + JSON.stringify(ctx.grip || '') + (window.DEBUG_SKEL ? '|sk' : ''));
    c.draw(key, (p) => a.draw(p, ctx));
    if (c.report?.skeleton) window.lastSkeletons.push({ key: a.key, skeleton: c.report.skeleton });
    const show = (card, order) => { card.mesh.visible = true; card.mat.color.set(a.tint || '#ffffff'); card.mat.opacity = a.alpha ?? 1; card.mesh.renderOrder = order; };
    show(c, a.order || 2);
    c.mesh.castShadow = a.cast ?? (a.shadow !== false);
    const groundY = a.ground ?? GROUND_Y;
    if (a.blob !== false && a.y < groundY + 0.5) {
      const sk = c.report?.skeleton;
      const gx = sk ? (sk.world.hips[0] + a.x) * 0.5 : a.x;
      const gz = sk ? (sk.world.hips[2] + a.z) * 0.5 : a.z;
      const liftH = sk ? Math.max(0, Math.min(sk.world.soleL[1], sk.world.soleR[1]) - groundY) : 0;
      const bScale = Math.max(0.45, 1 - liftH * 0.8);
      c.blob.visible = true; c.blob.position.set(gx, groundY + 0.03, gz);
      c.blob.scale.set((sk?.action === 'lie' ? 1.55 : 0.95) * s * bScale, 0.6 * s * bScale, 1);
    }
    for (const side of Object.keys(found)) {
      const G = found[side], miss = c.report?.miss?.[side] || 0;
      if (miss > 6) { window.gripMiss.push({ key: a.key.slice(0, 40), side, px: Math.round(miss) }); }
      const h = getCard(n++);
      h.draw(key ? key + '|hand' + side : null, (p) => a.draw(p, { ...ctx, layer: 'hand-' + side }));
      const k = Math.max(0.5, (G.world.distanceTo(cam.position) - G.r * 1.5 - 0.01) / G.hit.distanceTo(cam.position));
      h.mesh.position.copy(c.mesh.position).sub(cam.position).multiplyScalar(k).add(cam.position);
      h.mesh.scale.copy(c.mesh.scale).multiplyScalar(k); h.mesh.rotation.copy(c.mesh.rotation);
      h.mesh.castShadow = false; show(h, (a.order || 2) + 0.5);
    }
  });
  if (window.gripMiss.length) console.warn('hands cannot reach: ' + JSON.stringify(window.gripMiss));
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor ? lightFor(S, f, LT) : (LT.PRESETS[S.light || 'day'] || LT.PRESETS.day), C = camAt(f);
  const W_ = worldAt ? worldAt(f) : {};
  if (W_.lightsOn === undefined && L.lightsOn !== undefined) W_.lightsOn = L.lightsOn;
  curL = L; applyLight(L, f, W_);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (activeWorld && activeWorld.update) activeWorld.update(f, W_, L);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  cardU.sunDir.value.copy(skyU.sunDir.value); cardU.cast.value.set(L.cast || '#7c88b4');
  scene.updateMatrixWorld(); placeProps(f);
  drawActors([...actorsAt(f, T), ...(fxAt ? fxAt(f, T) : [])], camera);
  sky.position.copy(camera.position);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt ? dofAt(f) : { focus: 5, cinf: 0 };
  const flash = Math.max(C.flash || 0, W_.lightning || 0);
  inkU.px.value = Math.max(1.2, 2.5 * SC); inkU.flash.value = window.DEBUG_E ? -1 : flash; inkU.vig.value = L.vig ?? 0.22; inkU.fade.value = C.fade || 0;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = (D.cinf || 0) * SC; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL; window.FPS = FPS;
window.WORLD_PARTS = activeWorld?.parts || {};
window.ready = true;
