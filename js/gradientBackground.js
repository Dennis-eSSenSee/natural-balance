// gradientBackground.js — the moving background, for light and dark (replaces gradientBackground_dark.js)
//
// Light or dark is chosen in Webflow, not here: set the variable mode "Theme" (Light / Dark)
// on .gradient-bg or on an element around it, for example the body.
// The colors are read when the page loads, and again when themeToggle.js switches light / dark.

// 1) COLORS — defined ONLY in Webflow (variables collection "Theme"). Change them there.
//    If a variable cannot be read, a warning is logged in the console and black is used.
const bgEl = document.querySelector(".gradient-bg");
const readCssColor = (name) => {
  const value = getComputedStyle(bgEl).getPropertyValue(name).trim();
  if (!value) console.warn(`[gradient] Webflow variable ${name} not found, using black.`);
  return value || "#000000";
};

const color1 = new THREE.Color(readCssColor("--_theme---gradient_01"));
const color2 = new THREE.Color(readCssColor("--_theme---gradient_02"));
const color3 = new THREE.Color(readCssColor("--_theme---gradient_03"));

window.addEventListener("themechange", () => {
  color1.set(readCssColor("--_theme---gradient_01"));
  color2.set(readCssColor("--_theme---gradient_02"));
  color3.set(readCssColor("--_theme---gradient_03"));
});

// 2) SCENE, CAMERA & RENDERER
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
bgEl.appendChild(renderer.domElement);

// 3) BUILD THE SHADER PLANE
function createPlane() {
  const aspect = window.innerWidth / window.innerHeight;
  const geometry = new THREE.PlaneGeometry(10 * aspect, 10, 32, 32);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      u_time: { value: 0.0 },
      u_color1: { value: color1 },
      u_color2: { value: color2 },
      u_color3: { value: color3 },
      u_grainIntensity: { value: 0.1 },
      u_resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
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
      uniform vec3 u_color1, u_color2, u_color3;
      uniform float u_grainIntensity;
      uniform vec2 u_resolution;
      varying vec2 vUv;

      // original “arrow-shaped” pattern
      float pattern(vec2 uv) {
        return 0.5 + 0.5 * sin(
          uv.x * 5.0 + u_time * 0.6 +
          sin(uv.y * 4.0 + u_time * 0.45)
        );
      }

      // simple random grain
      float random(vec2 st) {
        return fract(sin(dot(st, vec2(12.9898,78.233))) * 43758.5453);
      }

      // 5-tap box blur of pattern()
      float blurredPattern(vec2 uv) {
        // “o” ~ 4px in UV coords
        float o = (1.0 / min(u_resolution.x, u_resolution.y)) * 4.0;
        float sum = 0.0;
        sum += pattern(uv + vec2(-o, -o));
        sum += pattern(uv + vec2( o, -o));
        sum += pattern(uv + vec2(-o,  o));
        sum += pattern(uv + vec2( o,  o));
        sum += pattern(uv);
        return sum * 0.2; // average of 5 samples
      }

      void main() {
        // use the blur to soften the arrows
        float p = blurredPattern(vUv);
        vec3 c = mix(u_color1, u_color2, p);
        c = mix(c, u_color3, sin(u_time * 0.3 + vUv.y * 5.0) * 0.8 + 0.2);

        float grain = random(vUv + u_time * 0.05) * u_grainIntensity;
        gl_FragColor = vec4(c + grain, 1.0);
      }
    `
  });

  return new THREE.Mesh(geometry, material);
}

// 4) ADD TO SCENE & START LOOP
let plane = createPlane();
scene.add(plane);

function animate() {
  requestAnimationFrame(animate);
  const u = plane.material.uniforms;
  u.u_time.value = (u.u_time.value + 0.01) % 1000;
  renderer.render(scene, camera);
}
animate();

// 5) HANDLE RESIZE (update both camera, renderer, resolution & rebuild mesh)
window.addEventListener("resize", () => {
  const w = window.innerWidth,
    h = window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();

  // update blur kernel sizing
  plane.material.uniforms.u_resolution.value.set(w, h);

  // rebuild geometry (optional but keeps aspect correct)
  scene.remove(plane);
  plane.geometry.dispose();
  plane.material.dispose();
  plane = createPlane();
  scene.add(plane);
});
