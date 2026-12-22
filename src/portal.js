import * as THREE from 'three';
import { PLATE } from './pages.js';

// A picture you can move through. The depth map is ray-marched per pixel, so near things
// slide and grow faster than far ones as the camera dives in.
export class Portal extends THREE.Mesh {
  constructor(scenes) {
    super(
      new THREE.PlaneGeometry(PLATE.w, PLATE.h),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uMap: { value: null }, uDepth: { value: null },
          uView: { value: new THREE.Vector2() }, uDolly: { value: 0 }, uOpacity: { value: 0 },
          uTime: { value: 0 }, uFlame: { value: 1 }, uSea: { value: 0 }, uFade: { value: 1 },
          uCenter: { value: new THREE.Vector2(0.5, 0.5) },
        },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
        fragmentShader: `
          varying vec2 vUv;
          uniform sampler2D uMap, uDepth;
          uniform vec2 uView, uCenter;
          uniform float uDolly, uOpacity, uTime, uFlame, uSea, uFade;
          float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
          float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
            return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
          vec2 at(float d, vec2 uv){
            vec2 q = uCenter + (uv - uCenter) * (1. - uDolly * (.12 + d * .88));
            return q + uView * (d - .35);
          }
          void main(){
            vec2 uv = vUv;
            float prev = 1., d = 1., hPrev = 0.;
            vec2 q = at(1., uv);
            const int STEPS = 30;
            for (int i = 0; i <= STEPS; i++) {
              d = 1. - float(i) / float(STEPS);
              q = at(d, uv);
              float h = texture2D(uDepth, vec2(q.x, 1. - q.y)).r;
              if (h >= d) {
                float a = h - d, b = prev - hPrev;
                q = at(mix(d, prev, a / max(a + b, 1e-4)), uv);
                break;
              }
              prev = d; hPrev = h;
            }
            q = clamp(q, .002, .998);
            if (uSea > 0. && q.y < .4) {
              float k = (.4 - q.y) * uSea;
              q.x += (vnoise(vec2(q.x * 26., q.y * 90. + uTime * 1.1)) - .5) * .012 * k * 2.;
              q.y += (vnoise(vec2(q.x * 14. + uTime * .5, q.y * 46. - uTime * .7)) - .5) * .022 * k * 2.;
            }
            vec3 c = texture2D(uMap, vec2(q.x, 1. - q.y)).rgb;
            // only the warm, bright pixels are lamps, and they breathe on their own clocks
            float warm = smoothstep(.12, .5, c.r - c.b) * smoothstep(.2, .75, c.r);
            float n = vnoise(vec2(uTime * 3.2, floor(q.x * 9.) * 7.)) * .6 + vnoise(vec2(uTime * 9., floor(q.x * 9.))) * .4;
            c *= 1. + warm * (n - .42) * .75 * uFlame;
            c *= 1.12 * uFade;
            gl_FragColor = vec4(c, uOpacity);
          }`,
      }),
    );
    this.rotation.x = -Math.PI / 2;
    this.position.set(0, 0.345, PLATE.z);
    this.renderOrder = 5;
    this.scenes = scenes;
    this.visible = false;
  }
  // returns false while the picture is still on its way
  show(id) {
    const s = this.scenes[id];
    if (!s.map) return false;
    if (id === this.sceneId) return true;
    this.sceneId = id;
    const u = this.material.uniforms;
    u.uMap.value = s.map;
    u.uDepth.value = s.depth;
    u.uFlame.value = s.flame ?? 0;
    u.uSea.value = s.sea ?? 0;
    u.uCenter.value.set(...(s.center ?? [0.5, 0.5]));
    return true;
  }
}
