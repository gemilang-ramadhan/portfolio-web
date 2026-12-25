import {
  BoxGeometry, DirectionalLight, ExtrudeGeometry, Group, HemisphereLight,
  Mesh, MeshLambertMaterial, MeshBasicMaterial, OrthographicCamera,
  PlaneGeometry, Scene, Shape, WebGLRenderer,
} from 'three';

// Keep the same metre coordinates as the recorded path. The boat is a
// magnified marker, so its painted size never enters the planner.
export function createVessel(map) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return null;

  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const { x, y, width, height } = map.viewBox.baseVal;
  const camera = new OrthographicCamera(x, x + width, 33 - y, 33 - y - height, 0.1, 30);
  camera.position.z = 12;
  const boat = new Group();
  const sun = new DirectionalLight(0xfff5e4, 2.3);
  sun.position.set(3, 5, 7);
  scene.add(boat, sun, new HemisphereLight(0xe2f6ff, 0x416288, 1.85));

  const paint = new MeshLambertMaterial({ color: 0xffffff });
  const shape = new Shape();
  shape.moveTo(-1.48, -0.18);
  shape.lineTo(0.77, -0.18);
  shape.quadraticCurveTo(1.33, -0.17, 1.79, 0);
  shape.quadraticCurveTo(1.33, 0.17, 0.77, 0.18);
  shape.lineTo(-1.48, 0.18);
  shape.closePath();
  const hull = new ExtrudeGeometry(shape, {
    depth: 0.25, bevelSize: 0.06, bevelThickness: 0.1, bevelSegments: 2,
  });
  for (const side of [-1, 1]) {
    const pontoon = new Mesh(hull, paint);
    pontoon.position.y = side * 0.62;
    boat.add(pontoon);
  }

  function deck(length, beam, depth, color, offset, z) {
    const part = new Mesh(new BoxGeometry(length, beam, depth), new MeshLambertMaterial({ color }));
    part.position.set(offset, 0, z);
    boat.add(part);
  }
  deck(2.1, 1.13, 0.18, 0xf4fbff, -0.1, 0.38);
  deck(1.67, 0.86, 0.16, 0x096a90, -0.13, 0.55);
  deck(0.6, 0.63, 0.18, 0xffad21, -0.48, 0.73);
  deck(0.24, 0.65, 0.2, 0xffffff, 0.4, 0.75);

  // Drive the wake from distance, so pausing and scrubbing are deterministic.
  const foam = new PlaneGeometry(0.78, 0.078);
  const ripples = Array.from({ length: 6 }, () => {
    const pair = new Group();
    const material = new MeshBasicMaterial({ color: 0x9beeff, transparent: true });
    for (const side of [-1, 1]) {
      const wave = new Mesh(foam, material);
      wave.position.y = side * 0.62;
      wave.rotation.z = -side * 0.35;
      pair.add(wave);
    }
    boat.add(pair);
    return { pair, material };
  });

  const marker = map.querySelector('.hull');
  canvas.setAttribute('aria-hidden', 'true');
  map.after(canvas);
  function render() {
    if (context.isContextLost()) return;
    renderer.render(scene, camera);
    marker.style.display = 'none';
  }
  function resize() {
    renderer.setDrawingBufferSize(map.clientWidth, map.clientHeight, Math.min(devicePixelRatio, 2));
    render();
  }
  canvas.addEventListener('webglcontextlost', () => marker.style.removeProperty('display'));
  canvas.addEventListener('webglcontextrestored', resize);
  new ResizeObserver(resize).observe(map);
  resize();

  return ([x, y], heading, distance, speed) => {
    boat.position.set(x, y, 0);
    boat.rotation.z = heading;
    ripples.forEach(({ pair, material }, i) => {
      const age = (i + distance * 1.4) % ripples.length / ripples.length;
      pair.position.x = -1.6 - age * 3.4;
      pair.scale.y = 1 + age * 2;
      material.opacity = Math.min(speed, 1) * (1 - age) * 0.74;
    });
    render();
  };
}
