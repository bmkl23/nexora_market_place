import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

const still = () => null; // icons never block clicks on the tiles

function Flame() {
  const group = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 9;
    group.current.scale.set(1 + Math.sin(t * 1.3) * 0.06, 1 + Math.sin(t) * 0.12, 1);
    group.current.rotation.y = clock.elapsedTime;
  });
  return (
    <group ref={group}>
      {[
        ['#ff3b12', 0.24, 0.5, 0, 0],
        ['#ff8a00', 0.16, 0.4, -0.04, 0.09],
        ['#ffe14a', 0.09, 0.26, -0.08, 0.16],
      ].map(([color, radius, height, y, z]) => (
        <group key={color} position={[0, y, z]}>
          <mesh position={[0, height / 2 - 0.08, 0]} raycast={still}>
            <coneGeometry args={[radius, height, 7]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} />
          </mesh>
          <mesh position={[0, -0.08, 0]} raycast={still}>
            <sphereGeometry args={[radius, 14, 10]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Sun() {
  const group = useRef();
  useFrame((_, dt) => (group.current.rotation.z -= dt));
  const gold = { color: '#ffc21a', emissive: '#c77a00', emissiveIntensity: 0.7, metalness: 0.3, roughness: 0.25 };
  return (
    <group ref={group}>
      <mesh raycast={still}>
        <sphereGeometry args={[0.17, 24, 18]} />
        <meshStandardMaterial {...gold} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0]} rotation={[0, 0, a - Math.PI / 2]} raycast={still}>
            <coneGeometry args={[0.055, 0.13, 8]} />
            <meshStandardMaterial {...gold} />
          </mesh>
        );
      })}
    </group>
  );
}

function Snowflake() {
  const group = useRef();
  useFrame((_, dt) => (group.current.rotation.y += dt * 1.4));
  const ice = { color: '#d8f6ff', emissive: '#3aa8e8', emissiveIntensity: 0.6, metalness: 0.4, roughness: 0.1 };
  return (
    <group ref={group}>
      {[0, 1, 2].map((i) => (
        <group key={i} rotation={[0, 0, (i * Math.PI) / 3]}>
          <mesh raycast={still}>
            <boxGeometry args={[0.07, 0.66, 0.07]} />
            <meshStandardMaterial {...ice} />
          </mesh>
          {[-0.33, 0.33].map((y) => (
            <mesh key={y} position={[0, y, 0]} raycast={still}>
              <octahedronGeometry args={[0.085]} />
              <meshStandardMaterial {...ice} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

const ICONS = { hot: Flame, warm: Sun, cold: Snowflake };

export function HeatIcon({ heat }) {
  const group = useRef();
  const Icon = ICONS[heat];
  useFrame(({ clock }, dt) => {
    const g = group.current;
    g.scale.setScalar(g.scale.x + (1.35 - g.scale.x) * Math.min(1, dt * 5));
    g.position.y = 0.45 + Math.sin(clock.elapsedTime * 2.5) * 0.06;
  });
  return (
    <group ref={group} scale={0.05} position={[0, 0.45, 0]}>
      <Icon />
    </group>
  );
}

// Gold medal with the clue number.
export function NumberCoin({ n }) {
  const group = useRef();
  const face = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const g = canvas.getContext('2d');
    g.fillStyle = '#2f9d14';
    g.beginPath();
    g.arc(64, 64, 62, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#fff';
    g.font = 'bold 84px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(String(n), 64, 70);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [n]);

  useFrame(({ clock }) => (group.current.rotation.y = Math.sin(clock.elapsedTime * 2 + n) * 0.5));

  return (
    <group ref={group} position={[0, 0.22, 0.3]} rotation={[0, 0, 0]}>
      <group rotation={[-0.5, 0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} raycast={still}>
          <cylinderGeometry args={[0.21, 0.21, 0.09, 28]} />
          <meshStandardMaterial color="#ffc533" metalness={0.3} roughness={0.4} emissive="#7a4a00" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.047]} raycast={still}>
          <circleGeometry args={[0.165, 28]} />
          <meshBasicMaterial map={face} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
