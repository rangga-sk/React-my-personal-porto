import * as THREE from 'three';

// Semua objek dunia disusun dari lima bentuk dasar. Bentuk yang sama digambar sekaligus
// dengan InstancedMesh, jadi satu perhentian hanya butuh beberapa draw call.

function prismGeometry() {
  // Atap pelana: alas 1x1, tinggi 1, punggung memanjang di sumbu x.
  const a = [-0.5, 0, 0.5];
  const b = [0.5, 0, 0.5];
  const c = [0.5, 0, -0.5];
  const d = [-0.5, 0, -0.5];
  const e = [-0.5, 1, 0];
  const f = [0.5, 1, 0];
  const triangles = [a, b, f, a, f, e, c, d, e, c, e, f, b, c, f, d, a, e, a, d, c, a, c, b];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(triangles.flat(), 3));
  geometry.computeVertexNormals();
  return geometry;
}

const colors = new Map();
const colorOf = (hex) => {
  if (!colors.has(hex)) colors.set(hex, new THREE.Color(hex));
  return colors.get(hex);
};

export function createKit() {
  const shapes = {
    box: new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
    prism: prismGeometry(),
    cylinder: new THREE.CylinderGeometry(1, 1, 1, 28).translate(0, 0.5, 0),
    cone: new THREE.ConeGeometry(1, 1, 28).translate(0, 0.5, 0),
    ball: new THREE.SphereGeometry(1, 28, 18).translate(0, 1, 0),
  };

  // Tiga tingkat terang tanpa transisi: bidang lengkung tetap berwarna solid.
  const steps = new THREE.DataTexture(new Uint8Array([0, 0, 0, 50, 125, 190]), 6, 1, THREE.RedFormat);
  steps.minFilter = THREE.NearestFilter;
  steps.magFilter = THREE.NearestFilter;
  steps.needsUpdate = true;

  const flat = new THREE.MeshLambertMaterial();
  const toon = new THREE.MeshToonMaterial({ gradientMap: steps });
  // Neon tidak menerima cahaya; pendarnya satu lapis warna transparan, bukan gradasi.
  const tube = new THREE.MeshBasicMaterial();
  const halo = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.2, depthWrite: false });
  const batchStyle = {
    box: { shape: 'box', material: flat, shadow: true },
    prism: { shape: 'prism', material: flat, shadow: true },
    cylinder: { shape: 'cylinder', material: toon, shadow: true },
    cone: { shape: 'cone', material: toon, shadow: true },
    ball: { shape: 'ball', material: toon, shadow: true },
    // Kaca jendela terlalu tipis untuk berbayang; tidak menggambarnya ke peta bayangan meringankan kota.
    glass: { shape: 'box', material: flat, shadow: false, receive: true },
    lit: { shape: 'box', material: tube, shadow: false },
    halo: { shape: 'box', material: halo, shadow: false },
  };
  const extras = [];

  // draw(b) mencatat bentuk; posisi [x, y, z] adalah titik tengah alas benda.
  function build(draw) {
    const batches = new Map();
    const stack = [new THREE.Matrix4()];
    const local = new THREE.Object3D();

    const add = (shape) => (color, scale, [x, y, z], rotation = 0) => {
      local.position.set(x, y, z);
      if (Array.isArray(rotation)) local.rotation.set(...rotation);
      else local.rotation.set(0, rotation, 0);
      local.scale.set(...scale);
      local.updateMatrix();
      if (!batches.has(shape)) batches.set(shape, []);
      batches.get(shape).push({
        color: colorOf(color),
        matrix: stack[stack.length - 1].clone().multiply(local.matrix),
      });
    };

    const pen = {
      box: add('box'),
      prism: add('prism'),
      cylinder: (color, [r, h], at, rotation) => add('cylinder')(color, [r, h, r], at, rotation),
      cone: (color, [r, h], at, rotation) => add('cone')(color, [r, h, r], at, rotation),
      ball: (color, r, at) => add('ball')(color, [r, r, r], at),
      glass: add('glass'),
      lit: add('lit'),
      neon(color, [w, h, d], [x, y, z], rotation) {
        add('lit')(color, [w, h, d], [x, y, z], rotation);
        add('halo')(color, [w + 0.55, h + 0.55, d + 0.55], [x, y - 0.275, z], rotation);
      },
      // Menggambar dalam koordinat lokal yang digeser dan diputar.
      at([x, y, z], rotation, drawLocal) {
        const matrix = new THREE.Matrix4().makeRotationY(rotation).setPosition(x, y, z);
        stack.push(stack[stack.length - 1].clone().multiply(matrix));
        drawLocal(pen);
        stack.pop();
      },
    };
    draw(pen);

    const group = new THREE.Group();
    batches.forEach((items, name) => {
      const { shape, material, shadow, receive = shadow } = batchStyle[name];
      const mesh = new THREE.InstancedMesh(shapes[shape], material, items.length);
      items.forEach((item, i) => {
        mesh.setMatrixAt(i, item.matrix);
        mesh.setColorAt(i, item.color);
      });
      mesh.castShadow = shadow;
      mesh.receiveShadow = receive;
      mesh.computeBoundingSphere();
      group.add(mesh);
      extras.push(mesh);
    });
    return group;
  }

  // Kubus dengan glyph stack di keenam sisinya.
  function iconCube(icon, size, background, ink) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 256, 256);
    ctx.translate(56, 56);
    ctx.scale(6, 6);
    ctx.fillStyle = ink;
    ctx.fill(new Path2D(icon.path));
    return texturedBox(new THREE.CanvasTexture(canvas), [size, size, size]);
  }

  function texturedBox(texture, scale) {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    const material = new THREE.MeshLambertMaterial({ map: texture });
    const mesh = new THREE.Mesh(shapes.box, material);
    mesh.scale.set(...scale);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    extras.push(texture, material);
    return mesh;
  }

  // Bidang datar bergambar (papan jalan, papan project), menghadap +z.
  function sign(texture, width, height) {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    const geometry = new THREE.PlaneGeometry(width, height);
    const material = new THREE.MeshBasicMaterial({ map: texture });
    extras.push(texture, geometry, material);
    return new THREE.Mesh(geometry, material);
  }

  function textSign(lines, width, height, background, ink) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = Math.round((1024 * height) / width);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = ink;
    ctx.textBaseline = 'middle';
    const row = canvas.height / (lines.length + 0.6);
    lines.forEach((line, i) => {
      let size = row * 0.72;
      ctx.font = `800 ${size}px 'Plus Jakarta Sans', sans-serif`;
      size *= Math.min(1, 900 / ctx.measureText(line).width);
      ctx.font = `800 ${size}px 'Plus Jakarta Sans', sans-serif`;
      ctx.fillText(line, 62, row * (i + 0.8));
    });
    return sign(new THREE.CanvasTexture(canvas), width, height);
  }

  function track(...items) {
    extras.push(...items);
  }

  function dispose() {
    [...Object.values(shapes), steps, flat, toon, tube, halo, ...extras].forEach((item) => item.dispose());
  }

  return { build, iconCube, sign, textSign, track, dispose };
}
