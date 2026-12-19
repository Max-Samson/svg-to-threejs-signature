import * as THREE from 'three';

export default function render(strokes, theme = 'blue') {
  const canvas = document.createElement('canvas');
  const themed = theme !== 'blue';
  const gold = theme === 'holiday';
  const context = canvas.getContext('webgl2', { alpha: themed, antialias: true });
  if (!context) {
    document.body.textContent = 'Open this file in a browser with WebGL 2 support.';
    return;
  }
  document.body.append(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true });
  if (themed) {
    document.body.style.background = gold
      ? 'radial-gradient(ellipse at 50% 43%, #103f36, #031a1c 65%, #010d10)'
      : 'radial-gradient(ellipse at 50% 32%, #132951, #100e30 58%, #040716)';
    renderer.setClearColor(0, 0);
  } else renderer.setClearColor(0x060b14);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 4;
  const targets = strokes.flat();
  const positions = new THREE.Float32BufferAttribute(targets.flat(), 3);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', positions);
  geometry.computeBoundingBox();
  const size = geometry.boundingBox.getSize(new THREE.Vector3());
  const dpr = { value: 1 };
  const palette = gold
    ? [0xff8c32, 0xffe185]
    : [0xfc62df, 0x38ffff];
  const dots = new THREE.Points(
    geometry,
    new THREE.ShaderMaterial({
      uniforms: {
        dpr,
        low: { value: new THREE.Color(palette[0]).convertLinearToSRGB() },
        high: { value: new THREE.Color(palette[1]).convertLinearToSRGB() },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
      uniform float dpr;
      varying float brightness, height;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.);
        gl_Position = projectionMatrix * p;
        height = smoothstep(-.8,.6,position.y);
        brightness = fract(sin(float(gl_VertexID)*13.7)*4375.5);
        gl_PointSize = (5. + 9.*pow(brightness, 4.))*dpr*(1. + (p.z+4.)*.55);
      }`,
      fragmentShader: `
      uniform vec3 low, high;
      varying float brightness, height;
      void main() {
        float r = length(gl_PointCoord-.5)*2.;
        float glow = exp(-r*r*6.)*.34 + exp(-r*r*55.);
        vec3 color = mix(vec3(.24,.62,1.),vec3(.9,.98,1.),brightness);
        ${themed ? 'color = mix(mix(low,high,height),vec3(1.),pow(brightness,4.)*.75);' : ''}
        gl_FragColor = vec4(color,glow);
      }`,
    }),
  );
  // Share positions but connect only successive samples within each stroke.
  const edges = [];
  let offset = 0;
  for (const stroke of strokes) {
    for (let i = 1; i < stroke.length; i++) edges.push(offset + i - 1, offset + i);
    offset += stroke.length;
  }
  const segments = new THREE.BufferGeometry();
  segments.setAttribute('position', positions);
  segments.setIndex(edges);
  const lines = new THREE.LineSegments(
    segments,
    new THREE.LineBasicMaterial({
      color: themed ? (gold ? 0xffc96a : 0xa1bbff) : 0x75caff,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
  );
  scene.add(lines, dots);
  // Background uses screen space so the stars cover even a tall viewport.
  const time = { value: 0 };
  if (themed) {
    const sky = new THREE.BufferGeometry();
    const seeds = Float32Array.from({ length: 900 }, () => Math.random());
    sky.setAttribute('position', new THREE.BufferAttribute(seeds, 3));
    const stars = new THREE.Points(sky, new THREE.ShaderMaterial({
      uniforms: { time, dpr },
      transparent: true,
      depthWrite: false,
      vertexShader: `
        uniform float time, dpr;
        varying float alpha;
        void main() {
          vec2 uv = position.xy;
          float z = position.z;
          ${gold ? 'uv.y = fract(uv.y - time*(.01+.035*z)); uv.x += .008*sin(time+z*30.);' : ''}
          gl_Position = vec4(uv*2.-1.,.99,1.);
          gl_PointSize = min(dpr,1.5)*(2.+6.*pow(z,5.));
          alpha = (.25+.55*z)*(.7+.3*sin(time*1.6+z*80.));
        }`,
      fragmentShader: `
        varying float alpha;
        void main() {
          vec2 p = gl_PointCoord-.5;
          gl_FragColor = vec4(1.,1.,1.,alpha*exp(-18.*dot(p,p)));
        }`,
    }));
    stars.frustumCulled = false;
    stars.renderOrder = -1;
    scene.add(stars);
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cursor = new THREE.Vector2(10, 10);
  let start = performance.now();
  let last = start;
  let edgeCount = 0;
  function frame(now) {
    const t = Math.max(0, now - start) / 1000;
    time.value = reduced.matches ? 0 : now / 1000;
    const progress = reduced.matches ? 1.1 : t / 3.6;
    const visible = Math.min(targets.length, Math.ceil(progress * targets.length));
    const ease = reduced.matches ? 1 : 1 - Math.exp((-12 * (now - last)) / 1000);
    last = now;
    for (let i = 0; i < visible; i++) {
      const [x, y, z] = targets[i];
      const dx = x - cursor.x;
      const dy = y - cursor.y;
      const push = reduced.matches ? 0 : Math.max(0, 1 - Math.hypot(dx, dy) / 0.23) ** 2 * 3;
      const fly = Math.max(0, 1 - (progress - i / targets.length) * 16) ** 2;
      const a = i * 2.4;
      positions.setXYZ(
        i,
        THREE.MathUtils.lerp(
          positions.getX(i),
          x + dx * push + fly * Math.cos(a) * 0.16,
          fly ? 1 : ease,
        ),
        THREE.MathUtils.lerp(
          positions.getY(i),
          y + dy * push + fly * Math.sin(a) * 0.16,
          fly ? 1 : ease,
        ),
        z + fly * 0.45,
      );
    }
    positions.needsUpdate = true;
    geometry.setDrawRange(0, visible);
    const settled = Math.min(visible, (progress - 0.06) * targets.length);
    while (edges[edgeCount + 1] < settled) edgeCount += 2;
    segments.setDrawRange(0, edgeCount);
    scene.rotation.y = reduced.matches ? 0 : Math.sin(t * 0.75) * 0.16;
    scene.rotation.x = reduced.matches ? 0 : Math.sin(t * 0.52) * 0.09;
    renderer.render(scene, camera);
  }
  function resize() {
    const scale = 1.25 * Math.max((size.x + 0.1) / innerWidth, (size.y + 0.07) / innerHeight);
    camera.right = (innerWidth * scale) / 2;
    camera.left = -camera.right;
    camera.top = (innerHeight * scale) / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    const pixelRatio = Math.min(devicePixelRatio, 2);
    dpr.value = pixelRatio * (themed ? THREE.MathUtils.clamp(0.0042 / scale, 0.62, 1.85) : 1);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(innerWidth, innerHeight);
    frame(performance.now());
  }
  canvas.onpointermove = (event) =>
    cursor.set(
      ((2 * event.clientX) / innerWidth - 1) * camera.right,
      (1 - (2 * event.clientY) / innerHeight) * camera.top,
    );
  canvas.onpointerleave = () => cursor.set(10, 10);
  canvas.onclick = () => {
    start = performance.now();
    edgeCount = 0;
  };
  function play() {
    edgeCount = 0;
    renderer.setAnimationLoop(reduced.matches ? null : frame);
    resize();
  }
  reduced.onchange = play;
  window.onresize = resize;
  play();
}
