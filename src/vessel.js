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

  // A slight tilt shows the camera tower while the waterline stays on the track.
  const model = new Group();
  model.rotation.x = -0.23;
  boat.add(model);
  const white = new MeshLambertMaterial({ color: 0xffffff });
  const blue = new MeshLambertMaterial({ color: 0x1766aa });
  const navy = new MeshLambertMaterial({ color: 0x103768 });
  const black = new MeshLambertMaterial({ color: 0x141922 });
  const green = new MeshLambertMaterial({ color: 0x149760 });

  const shape = new Shape();
  shape.moveTo(-1.68, -0.48);
  shape.quadraticCurveTo(0.8, -0.82, 1.85, 0);
  shape.quadraticCurveTo(0.8, 0.82, -1.68, 0.48);
  shape.closePath();
  const hull = new ExtrudeGeometry(shape, {
    depth: 0.22, bevelSize: 0.045, bevelThickness: 0.045, bevelSegments: 2,
  });
  const bottom = new Mesh(hull, navy);
  const deck = new Mesh(hull, white);
  deck.position.z = 0.21;
  model.add(bottom, deck);

  function part(x, y, z, length, beam, height, paint) {
    const mesh = new Mesh(new BoxGeometry(length, beam, height), paint);
    mesh.position.set(x, y, z);
    model.add(mesh);
    return mesh;
  }
  part(-1.22, 0, 0.52, 0.72, 0.77, 0.13, blue);
  part(0.24, 0, 0.52, 1.12, 0.78, 0.13, blue);
  part(1.11, 0, 0.53, 0.23, 0.25, 0.19, white);
  for (const side of [-1, 1]) {
    part(-1.44, side * 0.54, 0.32, 0.43, 0.04, 0.14, green);
    part(-0.51, side * 0.34, 1.03, 0.16, 0.09, 1.22, white).rotation.x = side * 0.26;
  }
  part(-0.51, 0, 1.64, 0.2, 0.47, 0.08, white);
  part(-0.49, 0, 1.76, 0.17, 0.39, 0.16, black);

  // Drive the wake from distance, so pausing and scrubbing are deterministic.
  const foam = new PlaneGeometry(0.78, 0.078);
  const ripples = Array.from({ length: 6 }, () => {
    const pair = new Group();
    const material = new MeshBasicMaterial({ color: 0x9beeff, transparent: true });
    for (const side of [-1, 1]) {
      const wave = new Mesh(foam, material);
      wave.position.y = side * 0.39;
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
