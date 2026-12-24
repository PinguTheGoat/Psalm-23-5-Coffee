import * as THREE from 'three';

/**
 * Generates a softly rounded, organically melted ice cube geometry from a subdivided box.
 */
export function createIceCubeGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(1, 1, 1, 8, 8, 8);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const half = 0.5;
  const bevel = 0.18;
  const inner = half - bevel;

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);

    const cx = THREE.MathUtils.clamp(v.x, -inner, inner);
    const cy = THREE.MathUtils.clamp(v.y, -inner, inner);
    const cz = THREE.MathUtils.clamp(v.z, -inner, inner);

    const dx = v.x - cx;
    const dy = v.y - cy;
    const dz = v.z - cz;
    const len = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (len > 1e-5) {
      const inv = bevel / len;
      v.set(cx + dx * inv, cy + dy * inv, cz + dz * inv);
    }

    // Subtle deterministic melt dimples
    const dimple = Math.sin(v.x * 7.1 + v.y * 5.3) * Math.cos(v.z * 6.7) * 0.032;
    const nLen = v.length();
    if (nLen > 1e-5) {
      v.addScaledVector(v.clone().normalize(), dimple);
    }

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Procedural grayscale bump map for subtle wet melt ripples and internal veins on ice cubes.
 * Non-color linear data.
 */
export function createIceBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 42; i++) {
      const s1 = Math.sin(i * 19.31) * 43758.5453;
      const s2 = Math.sin(i * 73.17) * 43758.5453;
      const s3 = Math.sin(i * 41.89) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      const x = r1 * size;
      const y = r2 * size;
      const rad = 18 + r3 * 42;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, rad);
      const shade = i % 2 === 0 ? 'rgba(215,215,215,0.28)' : 'rgba(55,55,55,0.24)';
      grad.addColorStop(0, shade);
      grad.addColorStop(1, 'rgba(128,128,128,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine organic melt veins
    ctx.strokeStyle = 'rgba(225,225,225,0.18)';
    ctx.lineWidth = 1.5;
    for (let j = 0; j < 14; j++) {
      const s = Math.sin(j * 91.7) * 12345.67;
      const r = s - Math.floor(s);
      ctx.beginPath();
      ctx.moveTo(0, r * size);
      ctx.bezierCurveTo(
        size * 0.33,
        ((r + 0.25) % 1) * size,
        size * 0.66,
        ((r + 0.6) % 1) * size,
        size,
        ((r + 0.15) % 1) * size,
      );
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural grayscale roughness map for chilled PET cup:
 * glossy dry top rim, subtle chilled mist in the cold zone, and clear vertical drip tracks.
 * Non-color linear data.
 */
export function createCupFrostRoughnessMap(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Base mirror-glossy PET (~12/255)
    ctx.fillStyle = 'rgb(12, 12, 12)';
    ctx.fillRect(0, 0, size, size);

    // Cold liquid zone: canvas y = 0 is UV v = 1 (top), y = size is v = 0 (bottom)
    // v from 0.08 to 0.78 corresponds to canvas y from 0.22*size to 0.92*size
    const coldTop = size * 0.2;
    const coldBottom = size * 0.92;
    const coldGrad = ctx.createLinearGradient(0, coldTop - 24, 0, coldTop + 32);
    coldGrad.addColorStop(0, 'rgba(48, 48, 48, 0)');
    coldGrad.addColorStop(1, 'rgba(48, 48, 48, 1)');
    ctx.fillStyle = coldGrad;
    ctx.fillRect(0, coldTop - 24, size, 56);

    ctx.fillStyle = 'rgb(48, 48, 48)';
    ctx.fillRect(0, coldTop + 32, size, coldBottom - (coldTop + 32));

    // Soft chilled mist mottling in cold zone
    for (let i = 0; i < 160; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 39.425) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      const x = r1 * size;
      const y = coldTop + 16 + r2 * (coldBottom - coldTop - 24);
      const rad = 10 + r3 * 26;
      const val = Math.round(38 + (i % 5) * 6);
      const grad = ctx.createRadialGradient(x, y, 0, x, y, rad);
      grad.addColorStop(0, `rgba(${val}, ${val}, ${val}, 0.55)`);
      grad.addColorStop(1, `rgba(${val}, ${val}, ${val}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // 10 clear vertical condensation drip tracks where droplets cleared the frost
    for (let d = 0; d < 10; d++) {
      const s1 = Math.sin((d + 3) * 47.13) * 43758.5453;
      const s2 = Math.sin((d + 3) * 93.71) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);

      const x = r1 * size;
      const yStart = coldTop + 20 + r2 * 80;
      const trackLen = 140 + r1 * 180;
      const width = 4 + (d % 3) * 2;

      const trackGrad = ctx.createLinearGradient(x - width, 0, x + width, 0);
      trackGrad.addColorStop(0, 'rgba(10, 10, 10, 0)');
      trackGrad.addColorStop(0.5, 'rgba(10, 10, 10, 0.92)');
      trackGrad.addColorStop(1, 'rgba(10, 10, 10, 0)');
      ctx.fillStyle = trackGrad;
      ctx.fillRect(x - width, yStart, width * 2, Math.min(trackLen, coldBottom - yStart));
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural horizontal lathe-brushed stainless steel texture for bump/roughness.
 * Non-color linear data.
 */
export function createBrushedMetalTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y++) {
      const s = Math.sin(y * 17.37) * 43758.5453;
      const r = s - Math.floor(s);
      const v = Math.round(108 + r * 40);
      ctx.fillStyle = `rgb(${v}, ${v}, ${v})`;
      ctx.fillRect(0, y, size, 1);
    }

    for (let i = 0; i < 64; i++) {
      const s1 = Math.sin(i * 31.7) * 43758.5453;
      const s2 = Math.sin(i * 67.3) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const y = r1 * size;
      const v = i % 2 === 0 ? 175 : 85;
      ctx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.35)`;
      ctx.fillRect(0, y, size * (0.4 + r2 * 0.6), 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural vertical fine-ribbed knurling bump map for aluminum screw caps.
 * Non-color linear data.
 */
export function createKnurledCapTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, width, height);

    const flutes = 72;
    for (let x = 0; x < width; x++) {
      const phase = (x / width) * flutes * Math.PI * 2;
      const ridge = 0.5 + 0.5 * Math.sin(phase);
      const v = Math.round(55 + ridge * 145);
      ctx.fillStyle = `rgb(${v}, ${v}, ${v})`;
      ctx.fillRect(x, 18, 1, height - 36);
    }

    // Horizontal rolled groove bands at top & bottom of cap skirt
    ctx.fillStyle = '#3c3c3c';
    ctx.fillRect(0, 12, width, 6);
    ctx.fillRect(0, height - 18, width, 6);
    ctx.fillStyle = '#c8c8c8';
    ctx.fillRect(0, 6, width, 6);
    ctx.fillRect(0, height - 12, width, 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Variable-radius tapered pour stream along the shaker-to-cup bezier arc.
 */
export function createTaperedStreamGeometry(): THREE.BufferGeometry {
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.275, 1.376, 0.02),
    new THREE.Vector3(0.05, 1.18, 0.01),
    new THREE.Vector3(0.02, -0.45, 0.0),
  );

  const tubularSegments = 32;
  const radialSegments = 14;
  const frames = curve.computeFrenetFrames(tubularSegments, false);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const vertex = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, P);
    N.copy(frames.normals[i]);
    B.copy(frames.binormals[i]);

    const radius =
      THREE.MathUtils.lerp(0.044, 0.024, Math.pow(t, 0.8)) + Math.sin(t * 22) * 0.002;

    for (let j = 0; j <= radialSegments; j++) {
      const u = j / radialSegments;
      const theta = u * Math.PI * 2;
      const sin = Math.sin(theta);
      const cos = -Math.cos(theta);

      vertex.x = P.x + radius * (cos * N.x + sin * B.x);
      vertex.y = P.y + radius * (cos * N.y + sin * B.y);
      vertex.z = P.z + radius * (cos * N.z + sin * B.z);

      positions.push(vertex.x, vertex.y, vertex.z);
      uvs.push(u, t);
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j;
      const b = (i + 1) * (radialSegments + 1) + j;
      const c = (i + 1) * (radialSegments + 1) + (j + 1);
      const d = i * (radialSegments + 1) + (j + 1);

      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * View-space Fresnel edge-highlight material for clear PET plastic walls.
 */
export function createFresnelRimMaterial(options?: {
  color?: string;
  rimPower?: number;
  opacity?: number;
}): THREE.ShaderMaterial {
  const { color = '#f4f9ff', rimPower = 3.0, opacity = 0.7 } = options ?? {};

  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uRimPower: { value: rimPower },
      uOpacity: { value: opacity },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uRimPower;
      uniform float uOpacity;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        float ndotv = max(dot(normalize(vNormalView), normalize(vViewDir)), 0.0);
        float fresnel = pow(1.0 - ndotv, uRimPower);
        float alpha = clamp(fresnel * uOpacity, 0.0, 0.85);
        gl_FragColor = vec4(uColor, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
  });
}

/**
 * Builds a flat rounded-rectangle plane geometry with normalized [0, 1] UVs.
 */
export function createRoundedRectPlaneGeometry(
  width: number,
  height: number,
  radius: number,
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ShapeGeometry(shape, 10);
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = x / width + 0.5;
    uvs[i * 2 + 1] = y / height + 0.5;
  }

  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geo;
}

/**
 * Generates a sculpted 3D roasted Arabica coffee bean with a domed dorsal back,
 * flattened ventral face, and an organic S-curved center crease with subtle lip ridges.
 */
export function createCoffeeBeanGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 22, 16);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);

    const nx = v.x;
    const ny = v.y;
    const nz = v.z;

    // Sculpt classic elongated oval bean proportions
    let x = nx * 0.64;
    let y = ny * 0.94;
    let z = nz * 0.44;

    // Slightly taper poles for a natural organic silhouette
    const polePinch = 1.0 - 0.1 * ny * ny;
    x *= polePinch;

    // Flatten the ventral side (+Z) and carve the S-curved center cleft
    if (nz > 0) {
      z *= 0.56;

      // Subtle S-curve running vertically along the bean's flat face
      const creaseX = Math.sin(ny * Math.PI * 1.08) * 0.075;
      const dist = Math.abs(nx - creaseX);
      const poleFade = Math.max(0, 1.0 - ny * ny * 0.92);

      // Deep narrow center cleft
      const cleft = Math.exp(-Math.pow(dist / 0.125, 2)) * 0.24 * poleFade;
      // Gentle raised lip ridges flanking the cleft
      const ridge = Math.exp(-Math.pow((dist - 0.16) / 0.095, 2)) * 0.036 * poleFade;

      z = z - cleft + ridge;
    } else {
      // Subtle organic fullness on the domed back
      z *= 1.06;
    }

    // Fine deterministic roast irregularity so silhouettes never look synthetic
    const roastRipple =
      Math.sin(nx * 5.2 + ny * 3.8) * Math.cos(nz * 4.4) * 0.014;
    x += roastRipple;
    y += roastRipple * 0.6;

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Procedural grayscale bump texture for subtle roasted coffee bean chaff/pore micro-texture.
 * Non-color linear data.
 */
export function createCoffeeBeanBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    // Subtle organic roast pores and micro-dimples
    for (let i = 0; i < 180; i++) {
      const s1 = Math.sin(i * 23.17) * 43758.5453;
      const s2 = Math.sin(i * 61.93) * 43758.5453;
      const s3 = Math.sin(i * 37.41) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      const x = r1 * size;
      const y = r2 * size;
      const rad = 4 + r3 * 14;
      const shade = i % 2 === 0 ? 'rgba(182,182,182,0.22)' : 'rgba(68,68,68,0.24)';
      const grad = ctx.createRadialGradient(x, y, 0, x, y, rad);
      grad.addColorStop(0, shade);
      grad.addColorStop(1, 'rgba(128,128,128,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}
