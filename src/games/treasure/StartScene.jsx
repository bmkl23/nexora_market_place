import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei';
import Chest from './Chest';
import { play } from './sound';

const gold = <meshPhysicalMaterial color="#ffc533" metalness={0.85} roughness={0.2} clearcoat={1} />;
const steel = <meshPhysicalMaterial color="#8fc3e8" metalness={0.8} roughness={0.25} clearcoat={1} />;
const wood = <meshStandardMaterial color="#c8862f" roughness={0.55} />;

const pointer = {
  onPointerOver: () => (document.body.style.cursor = 'pointer'),
  onPointerOut: () => (document.body.style.cursor = 'auto'),
};

// Coins that fly out when a chest is opened.
function Burst({ id }) {
  const group = useRef();
  const coins = useMemo(
    () => Array.from({ length: 16 }, () => ({ v: [(Math.random() - 0.5) * 3, 2 + Math.random() * 2.5, Math.random() * 1.5], spin: 4 + Math.random() * 8 })),
    [id],
  );
  const start = useRef(null);
  useFrame(({ clock }) => {
    start.current ??= clock.elapsedTime;
    const t = clock.elapsedTime - start.current;
    group.current.visible = t < 1.4;
    group.current.children.forEach((coin, i) => {
      const { v, spin } = coins[i];
      coin.position.set(v[0] * t, 0.4 + v[1] * t - 3.5 * t * t, v[2] * t);
      coin.rotation.set(t * spin, t * spin * 0.5, 0);
    });
  });
  return (
    <group ref={group}>
      {coins.map((_, i) => (
        <mesh key={i} raycast={() => null}>
          <cylinderGeometry args={[0.14, 0.14, 0.04, 18]} />
          {gold}
        </mesh>
      ))}
    </group>
  );
}

// Hops on click; chests also open and throw coins.
function Prop({ position, rotation, scale, onClick, children }) {
  const group = useRef();
  const hover = useRef(false);
  const hop = useRef(0);
  useFrame(({ clock }, dt) => {
    hop.current = Math.max(0, hop.current - dt * 2);
    const g = group.current;
    g.position.y = position[1] + Math.sin(hop.current * Math.PI) * 0.35;
    const s = scale * (hover.current ? 1.12 : 1);
    g.scale.setScalar(g.scale.x + (s - g.scale.x) * Math.min(1, dt * 10));
    g.rotation.z = (rotation?.[2] || 0) + (hover.current ? Math.sin(clock.elapsedTime * 12) * 0.05 : 0);
  });
  return (
    <group
      ref={group}
      position={position}
      rotation={rotation}
      scale={scale}
      onPointerOver={(e) => {
        e.stopPropagation();
        hover.current = true;
        pointer.onPointerOver();
      }}
      onPointerOut={() => {
        hover.current = false;
        pointer.onPointerOut();
      }}
      onClick={(e) => {
        e.stopPropagation();
        hop.current = 1;
        onClick ? onClick() : play('warm');
      }}
    >
      {children}
    </group>
  );
}

function ToyChest({ wood: color, trim, emblem, startOpen = false, ...props }) {
  const [open, setOpen] = useState(startOpen);
  const [burst, setBurst] = useState(0);
  return (
    <Prop
      {...props}
      onClick={() => {
        if (!open) setBurst((n) => n + 1);
        play(open ? 'cold' : 'tip');
        setOpen(!open);
      }}
    >
      <Chest open={open} wood={color} trim={trim} />
      {emblem && (
        <group position={[0, 0.06, 0.66]}>
          <mesh>
            <torusGeometry args={[0.27, 0.05, 12, 36]} />
            {gold}
          </mesh>
          {[0, Math.PI / 4].map((a) => (
            <mesh key={a} rotation={[0, 0, a]} scale={a ? 0.65 : 1}>
              <octahedronGeometry args={[0.22]} />
              <meshPhysicalMaterial color="#e0243a" emissive="#e0243a" emissiveIntensity={0.3} roughness={0.05} clearcoat={1} flatShading />
            </mesh>
          ))}
        </group>
      )}
      {burst > 0 && <Burst key={burst} id={burst} />}
    </Prop>
  );
}

function Shovel(props) {
  return (
    <Prop {...props}>
      <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.06, 0.06, 1, 12]} />{wood}</mesh>
      <mesh position={[0, 0.9, 0]}><torusGeometry args={[0.13, 0.04, 10, 24]} />{wood}</mesh>
      <mesh position={[0, -0.3, 0]} scale={[1, 1.25, 0.25]}><cylinderGeometry args={[0.24, 0.17, 0.4, 20]} />{steel}</mesh>
    </Prop>
  );
}

function Pickaxe(props) {
  return (
    <Prop {...props}>
      <mesh><cylinderGeometry args={[0.065, 0.075, 1.4, 12]} />{wood}</mesh>
      <mesh position={[0, 0.2, 0]} rotation={[0, 0, Math.PI * 0.2]}>
        <torusGeometry args={[0.55, 0.075, 8, 28, Math.PI * 0.6]} />
        {steel}
      </mesh>
    </Prop>
  );
}

function Wheel(props) {
  return (
    <Prop {...props}>
      <mesh><torusGeometry args={[0.55, 0.09, 12, 40]} />{wood}</mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.17, 0.17, 0.2, 24]} />{gold}</mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} rotation={[0, 0, (i * Math.PI) / 4]}><cylinderGeometry args={[0.04, 0.04, 1.55, 10]} />{wood}</mesh>
      ))}
    </Prop>
  );
}

function Anchor(props) {
  return (
    <Prop {...props}>
      <mesh><cylinderGeometry args={[0.08, 0.08, 1.2, 12]} />{gold}</mesh>
      <mesh position={[0, 0.74, 0]}><torusGeometry args={[0.16, 0.055, 10, 24]} />{gold}</mesh>
      <mesh position={[0, 0.36, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.055, 0.055, 0.6, 10]} />{gold}</mesh>
      <mesh position={[0, -0.1, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.5, 0.08, 10, 30, Math.PI]} />{gold}</mesh>
    </Prop>
  );
}

const COLORS = ['#ff4d6d', '#ffd23f', '#3ddc97', '#4d8dff', '#b866ff'];

function Confetti() {
  const { viewport } = useThree();
  const group = useRef();
  const bits = useMemo(
    () => Array.from({ length: 70 }, (_, i) => ({ x: Math.random() - 0.5, y: Math.random() * 6, speed: 0.25 + Math.random() * 0.5, color: COLORS[i % COLORS.length] })),
    [],
  );
  useFrame(({ clock }) => {
    group.current.children.forEach((mesh, i) => {
      const b = bits[i];
      const t = clock.elapsedTime;
      mesh.position.set(b.x * viewport.width * 1.1 + Math.sin(t + i) * 0.2, 3 - ((b.y + t * b.speed) % 6), (i % 5) * 0.2 - 0.5);
      mesh.rotation.set(t * b.speed * 4, t + i, i);
    });
  });
  return (
    <group ref={group}>
      {bits.map((b, i) => (
        <mesh key={i} raycast={() => null}>
          <planeGeometry args={[0.07, 0.11]} />
          <meshBasicMaterial color={b.color} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

export default function StartScene() {
  const { viewport } = useThree();
  const world = useRef();
  const narrow = viewport.aspect < 0.9;
  const scale = narrow ? Math.min(1, viewport.width / 2.6) : Math.min(1, viewport.width / 7.6);

  // The whole beach leans a little with the mouse.
  useFrame(({ pointer: p }, dt) => {
    const g = world.current;
    g.rotation.y += (p.x * 0.12 - g.rotation.y) * Math.min(1, dt * 3);
    g.rotation.x += (-p.y * 0.04 - g.rotation.x) * Math.min(1, dt * 3);
  });

  const side = narrow ? 0.85 : 1;
  return (
    <>
      <Environment resolution={128}>
        <Lightformer intensity={2} position={[0, 5, -6]} scale={[12, 3, 1]} />
        <Lightformer intensity={1.2} position={[-6, 2, 2]} scale={[3, 6, 1]} color="#8fd8ff" />
        <Lightformer intensity={1.2} position={[6, 2, 2]} scale={[3, 6, 1]} color="#ffd28a" />
        <Lightformer intensity={0.8} position={[0, 4, 6]} scale={[8, 2, 1]} />
      </Environment>
      <group ref={world} position={[0, -0.78, 0]} scale={scale}>
        <ToyChest position={[0, -0.25, 0]} scale={0.82} wood="#8a4b1f" trim="#ffc533" emblem startOpen />

        <ToyChest position={[-1.9 * side, -0.55, 0.4]} rotation={[0, 0.35, 0]} scale={0.48} wood="#1f7a4d" trim="#ffc533" />
        <ToyChest position={[1.9 * side, -0.55, 0.4]} rotation={[0, -0.35, 0]} scale={0.48} wood="#2358b8" trim="#cfe6ff" />
        <Shovel position={[-1.1 * side, -0.4, 1]} rotation={[0, 0, 0.45]} scale={0.65} />
        <Pickaxe position={[1.1 * side, -0.35, 1]} rotation={[0, 0, -0.45]} scale={0.65} />

        {!narrow && (
          <>
            <ToyChest position={[-2.8, -0.1, -0.7]} rotation={[0, 0.3, 0]} scale={0.6} wood="#6b2fa0" trim="#ffc533" />
            <ToyChest position={[2.8, -0.1, -0.7]} rotation={[0, -0.3, 0]} scale={0.6} wood="#a62a2a" trim="#ffc533" />
            <Wheel position={[-1.75, 0.05, -0.6]} scale={0.75} />
            <Anchor position={[1.8, 0.05, -0.5]} rotation={[0, 0, -0.15]} scale={0.8} />
            <Pickaxe position={[-3.1, -0.45, 0.8]} rotation={[0, 0, 0.7]} scale={0.55} />
            <Shovel position={[3.1, -0.45, 0.8]} rotation={[0, 0, -0.7]} scale={0.55} />
          </>
        )}
        <ContactShadows position={[0, -0.75, 0]} opacity={0.55} scale={12} blur={2.2} far={3} />
      </group>
      <Confetti />
      <Sparkles count={60} scale={[8, 4, 2]} size={5} speed={0.4} color="#fff3b0" />
    </>
  );
}
