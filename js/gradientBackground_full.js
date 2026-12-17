// gradientBackground_full.js (dark → light transition)

// —————————————————————————————
// 1) DARK → LIGHT COLORS — defined ONLY in Webflow (variables collection "Theme"). Change them there.
// —————————————————————————————
// A CSS variable only has one value per element, so the start (Dark) and end (Light)
// colors are read from two empty helper elements in the "gradient background" component:
//   .gradient-probe-start  → Variable mode "Theme: Dark"
//   .gradient-probe-end    → Variable mode "Theme: Light"
// If a variable cannot be read, a warning is logged in the console and black is used.
const probeStart = document.querySelector(".gradient-probe-start");
const probeEnd = document.querySelector(".gradient-probe-end");

const readCssColor = (el, name) => {
  const value = el ? getComputedStyle(el).getPropertyValue(name).trim() : "";
  if (!value) console.warn(`[gradient] Webflow variable ${name} not found on its probe element, using black.`);
  return value || "#000000";
};

const color1Start = new THREE.Color(readCssColor(probeStart, "--_theme---gradient_01"));
const color1End = new THREE.Color(readCssColor(probeEnd, "--_theme---gradient_01"));

const color2Start = new THREE.Color(readCssColor(probeStart, "--_theme---gradient_02"));
const color2End = new THREE.Color(readCssColor(probeEnd, "--_theme---gradient_02"));

const color3Start = new THREE.Color(readCssColor(probeStart, "--_theme---gradient_03"));
const color3End = new THREE.Color(readCssColor(probeEnd, "--_theme---gradient_03"));

// —————————————————————————————
// 2) SET UP THREE.JS SCENE
// —————————————————————————————
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.z = 6;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
document.querySelector(".gradient-bg").appendChild(renderer.domElement);

// —————————————————————————————
// 3) CREATE SHADER PLANE
// —————————————————————————————
function createPlane() {
  const aspect = window.innerWidth / window.innerHeight;
  const geometry = new THREE.PlaneGeometry(10 * aspect, 10, 32, 32);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      u_time: { value: 0.0 },
      u_color1: { value: color1Start.clone() },
      u_color2: { value: color2Start.clone() },
      u_color3: { value: color3Start.clone() },
      u_grainIntensity: { value: 0.12 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float u_time;
      uniform vec3 u_color1;
      uniform vec3 u_color2;
      uniform vec3 u_color3;
      uniform float u_grainIntensity;
      varying vec2 vUv;

      float pattern(vec2 uv) {
        return 0.5 + 0.5 * sin(
          uv.x * 5.0 + u_time * 0.6 +
          sin(uv.y * 4.0 + u_time * 0.45)
        );
      }

      float random(vec2 st) {
        return fract(sin(dot(st, vec2(12.9898,78.233))) * 43758.5453);
      }

      void main() {
        float p = pattern(vUv);
        vec3 blended = mix(u_color1, u_color2, p);
        blended = mix(blended, u_color3, sin(u_time * 0.3 + vUv.y * 5.0) * 0.8 + 0.2);

        float grain = random(vUv + u_time * 0.05) * u_grainIntensity;
        gl_FragColor = vec4(blended + grain, 1.0);
      }
    `
  });

  return new THREE.Mesh(geometry, material);
}

// instantiate plane
let plane = createPlane();
scene.add(plane);

// —————————————————————————————
// 4) RENDER LOOP
// —————————————————————————————
function animate() {
  requestAnimationFrame(animate);
  plane.material.uniforms.u_time.value =
    (plane.material.uniforms.u_time.value + 0.01) % 1000;
  renderer.render(scene, camera);
}
animate();

// —————————————————————————————
// 5) RESIZE HANDLER
// —————————————————————————————
window.addEventListener("resize", () => {
  const w = window.innerWidth,
    h = window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();

  scene.remove(plane);
  plane.geometry.dispose();
  plane.material.dispose();
  plane = createPlane();
  scene.add(plane);
});

// —————————————————————————————
// 6) SCROLL-LINKED COLOR TWEEN
// —————————————————————————————
gsap.registerPlugin(ScrollTrigger);

// proxy object to drive interpolation
const colorProxy = { progress: 0 };

function updateGradientColors(t) {
  plane.material.uniforms.u_color1.value = color1Start.clone().lerp(color1End, t);
  plane.material.uniforms.u_color2.value = color2Start.clone().lerp(color2End, t);
  plane.material.uniforms.u_color3.value = color3Start.clone().lerp(color3End, t);
}

gsap.to(colorProxy, {
  progress: 1,
  ease: "none",
  scrollTrigger: {
    trigger: ".scroll_trigger",
    start: "top bottom",
    end: "bottom top",
    scrub: true,
    onUpdate: self => updateGradientColors(self.progress)
  }
});
