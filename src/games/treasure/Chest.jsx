import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

const WOOD = { color: '#8a4b1f', roughness: 0.7 };
const GOLD = { color: '#ffc533', metalness: 0.6, roughness: 0.25, emissive: '#5a3a00' };

const COINS = Array.from({ length: 34 }, (_, i) => {
  const a = i * 2.4;
  const d = Math.sqrt(i / 34);
  return [Math.cos(a) * d * 0.75, 0.3 + (1 - d) * 0.22 + (i % 3) * 0.02, Math.sin(a) * d * 0.42];
});

export default function Chest({ open, wood = WOOD.color, trim = GOLD.color }) {
  const woodLook = { ...WOOD, color: wood };
  const goldLook = { ...GOLD, color: trim, emissive: trim, emissiveIntensity: 0.12 };
  const lid = useRef();
  useFrame((_, dt) => {
    const goal = open ? -1.9 : 0;
    lid.current.rotation.x += (goal - lid.current.rotation.x) * Math.min(1, dt * 3);
  });

  return (
    <group>
      {/* hollow body: floor and four walls */}
      {[
        [[0, -0.36, 0], [1.8, 0.1, 1.1]],
        [[0, 0, 0.5], [1.8, 0.8, 0.1]],
        [[0, 0, -0.5], [1.8, 0.8, 0.1]],
        [[-0.85, 0, 0], [0.1, 0.8, 0.9]],
        [[0.85, 0, 0], [0.1, 0.8, 0.9]],
      ].map(([p, s], i) => (
        <mesh key={i} position={p} castShadow>
          <boxGeometry args={s} />
          <meshStandardMaterial {...woodLook} />
        </mesh>
      ))}
      {[-0.65, 0.65].map((x) => (
        <mesh key={x} position={[x, 0, 0.56]}>
          <boxGeometry args={[0.14, 0.82, 0.04]} />
          <meshStandardMaterial {...goldLook} />
        </mesh>
      ))}
      <mesh position={[0, 0.14, 0.58]}>
        <boxGeometry args={[0.36, 0.4, 0.08]} />
        <meshStandardMaterial {...goldLook} />
      </mesh>
      <mesh position={[0, 0.12, 0.63]}>
        <boxGeometry args={[0.07, 0.16, 0.02]} />
        <meshStandardMaterial color="#2a1600" />
      </mesh>

      {COINS.map((p, i) => (
        <mesh key={i} position={p} rotation={[(i % 5) * 0.15, 0, (i % 7) * 0.1]}>
          <cylinderGeometry args={[0.16, 0.16, 0.05, 20]} />
          <meshStandardMaterial {...goldLook} />
        </mesh>
      ))}
      {[['#e0243a', -0.25, 0.68], ['#1fbf55', 0.3, 0.62], ['#2b6bff', 0.02, 0.74]].map(([color, x, y]) => (
        <mesh key={color} position={[x, y, 0.05]} rotation={[0.4, x * 3, 0.2]}>
          <octahedronGeometry args={[0.17]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} roughness={0.15} />
        </mesh>
      ))}

      {/* lid, hinged at the back edge */}
      <group ref={lid} position={[0, 0.42, -0.55]}>
        <group position={[0, 0, 0.55]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.55, 0.55, 1.8, 24, 1, false, 0, Math.PI]} />
            <meshStandardMaterial {...woodLook} side={2} />
          </mesh>
          {[-0.65, 0.65].map((x) => (
            <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.575, 0.575, 0.14, 24, 1, true, 0, Math.PI]} />
              <meshStandardMaterial {...goldLook} side={2} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
