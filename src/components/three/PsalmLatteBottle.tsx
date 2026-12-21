import { FC, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

export type BottleFlavor = 'spanish' | 'choco';

interface PsalmLatteBottleProps {
  flavor: BottleFlavor;
  reduceMotion?: boolean;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;

  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  return shape;
}

function buildBottleLabelTexture(flavor: BottleFlavor): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const title = flavor === 'spanish' ? 'SPANISH LATTE' : 'CHOCO DRIZZLE';
  const subtitle =
    flavor === 'spanish' ? 'ESPRESSO · CONDENSED MILK' : 'SIGNATURE DARK CHOCOLATE';

  const drawLabel = (logoImg?: HTMLImageElement) => {
    if (!ctx) return;

    // Cream paper label background matching coffee-latte.jpg
    ctx.fillStyle = '#F7F3EA';
    ctx.fillRect(0, 0, 512, 640);

    // Fine botanical border
    ctx.strokeStyle = '#154230';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, 472, 600);

    // Gold inner accent rule
    ctx.strokeStyle = '#C6A255';
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 32, 448, 576);

    if (logoImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(256, 155, 92, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(logoImg, 164, 63, 184, 184);
      ctx.restore();
    }

    ctx.fillStyle = '#154230';
    ctx.textAlign = 'center';
    ctx.font = '700 34px Georgia, serif';
    ctx.fillText('PSALM 23:5', 256, 305);

    ctx.fillStyle = '#2D221B';
    ctx.font = '600 28px system-ui, sans-serif';
    ctx.fillText(title, 256, 372);

    // Divider line
    ctx.fillStyle = '#C6A255';
    ctx.fillRect(156, 405, 200, 3);

    ctx.fillStyle = '#5B4C3F';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText(subtitle, 256, 455);

    ctx.fillStyle = '#154230';
    ctx.font = '500 16px system-ui, sans-serif';
    ctx.fillText('CRAFTED FRESH DAILY', 256, 540);
    ctx.fillText('CALAMBA · LIPA', 256, 568);

    texture.needsUpdate = true;
  };

  drawLabel();

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => drawLabel(img);
  img.src = '/logo.png';

  return texture;
}

const SPANISH_COLOR = new THREE.Color('#D5B489');
const CHOCO_COLOR = new THREE.Color('#5A3422');

export const PsalmLatteBottle: FC<PsalmLatteBottleProps> = ({
  flavor,
  reduceMotion = false,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const liquidMatRef = useRef<THREE.MeshPhysicalMaterial>(null);

  const { glassGeo, liquidGeo } = useMemo(() => {
    const outerShape = createRoundedRectShape(1.06, 0.72, 0.18);
    const outer = new THREE.ExtrudeGeometry(outerShape, {
      depth: 1.54,
      bevelEnabled: true,
      bevelThickness: 0.11,
      bevelSize: 0.08,
      bevelSegments: 5,
      curveSegments: 10,
    });
    outer.rotateX(-Math.PI / 2);
    outer.center();

    const innerShape = createRoundedRectShape(0.96, 0.62, 0.14);
    const inner = new THREE.ExtrudeGeometry(innerShape, {
      depth: 1.36,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 4,
      curveSegments: 8,
    });
    inner.rotateX(-Math.PI / 2);
    inner.center();

    return { glassGeo: outer, liquidGeo: inner };
  }, []);

  const spanishTexture = useMemo(() => buildBottleLabelTexture('spanish'), []);
  const chocoTexture = useMemo(() => buildBottleLabelTexture('choco'), []);

  useEffect(() => {
    return () => {
      glassGeo.dispose();
      liquidGeo.dispose();
      spanishTexture.dispose();
      chocoTexture.dispose();
    };
  }, [glassGeo, liquidGeo, spanishTexture, chocoTexture]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const group = groupRef.current;
    if (group && !reduceMotion) {
      const targetRotY = state.pointer.x * 0.42 + Math.sin(state.clock.elapsedTime * 0.65) * 0.16;
      const targetRotX = 0.08 - state.pointer.y * 0.18;
      group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRotY, 5, dt);
      group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetRotX, 5, dt);
      group.position.y = Math.sin(state.clock.elapsedTime * 1.2) * 0.035;
    }

    if (liquidMatRef.current) {
      const targetColor = flavor === 'spanish' ? SPANISH_COLOR : CHOCO_COLOR;
      liquidMatRef.current.color.lerp(targetColor, Math.min(1, dt * 6));
    }
  });

  return (
    <group ref={groupRef} rotation={[0.08, -0.22, -0.03]} scale={0.96}>
      {/* Matte Clay Liquid Core */}
      <mesh geometry={liquidGeo} position={[0, -0.06, 0]}>
        <meshStandardMaterial
          ref={liquidMatRef}
          color={flavor === 'spanish' ? '#D5B489' : '#5A3422'}
          roughness={0.62}
          metalness={0}
        />
      </mesh>

      {/* Soft Frosted Milky-Clay Flask */}
      <mesh geometry={glassGeo}>
        <meshPhysicalMaterial
          color="#fff8ee"
          roughness={0.46}
          metalness={0}
          clearcoat={0.28}
          clearcoatRoughness={0.35}
          envMapIntensity={1.1}
          transparent
          opacity={0.32}
          depthWrite={false}
        />
      </mesh>

      {/* Bottle Neck */}
      <mesh position={[0, 0.94, 0]}>
        <cylinderGeometry args={[0.21, 0.24, 0.24, 24]} />
        <meshPhysicalMaterial
          color="#fff8ee"
          roughness={0.46}
          metalness={0}
          clearcoat={0.28}
          envMapIntensity={1.1}
          transparent
          opacity={0.34}
          depthWrite={false}
        />
      </mesh>

      {/* Matte Ceramic Honey-Gold Screw Cap */}
      <group position={[0, 1.12, 0]}>
        <mesh>
          <cylinderGeometry args={[0.232, 0.232, 0.2, 32]} />
          <meshStandardMaterial color="#E7A955" roughness={0.58} metalness={0.06} />
        </mesh>
        <mesh position={[0, -0.085, 0]}>
          <cylinderGeometry args={[0.242, 0.242, 0.04, 32]} />
          <meshStandardMaterial color="#D1E5DA" roughness={0.62} metalness={0.04} />
        </mesh>
      </group>

      {/* Front Cream Paper Label */}
      <mesh position={[0, -0.06, 0.432]}>
        <planeGeometry args={[0.76, 0.95]} />
        <meshStandardMaterial
          map={flavor === 'spanish' ? spanishTexture : chocoTexture}
          roughness={0.62}
          metalness={0.02}
        />
      </mesh>
    </group>
  );
};
