import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, RoundedBox, Sparkles } from '@react-three/drei';
import Chest from './Chest';
import StartScene from './StartScene';
import { HeatIcon, NumberCoin } from './Icons3D';
import { currentTarget, keyOf, proxied } from './game';
import { wood } from './wood';

// Tints multiplied over the wood and the picture
const HEAT = { hot: '#ff8060', warm: '#ffd466', cold: '#78b8ff' };
const BRASS = { color: '#c9953a', metalness: 0.35, roughness: 0.4, emissive: '#3a2608' };

export function useImage(url) {
  const [texture, setTexture] = useState(null);
  useEffect(() => {
    if (!url) return;
    let alive = true;
    new THREE.TextureLoader().load(
      url,
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        if (alive) setTexture(t);
      },
      undefined,
      () => console.warn('Image failed to load:', url.slice(0, 80)),
    );
    return () => {
      alive = false;
    };
  }, [url]);
  return texture;
}

// Pull the camera back far enough for the whole board on any screen shape.
function CameraFit({ rows, cols }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const aspect = size.width / size.height;
    const distance = Math.max((cols + 1.9) / (2 * half * aspect), (rows + 3.6) / (2 * half));
    camera.position.set(0, distance * 0.9, distance * 0.43); // looks mostly from above, so the board reads as flat
    camera.lookAt(0, 0, 0);
  }, [camera, size, rows, cols]);
  return null;
}

// Tells the page the board has drawn a few frames.
function Ready({ onReady }) {
  const frames = useRef(0);
  useFrame(() => {
    if (++frames.current === 3) onReady?.();
  });
  return null;
}

// One square: a thin oak plank with its slice of the picture set into it.
function Tile({ r, c, rows, cols, map, dug, heat, found, isStart, onDig }) {
  const group = useRef();
  const item = useRef();
  const glow = useRef();
  const [hover, setHover] = useState(false);
  const icon = useImage(found ? proxied(found.image) : null);
  const plank = useMemo(() => wood('oak', (r * 5 + c * 3) % 4), [r, c]);

  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.95, 0.95);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (c + uv.getX(i)) / cols, (rows - 1 - r + uv.getY(i)) / rows);
    }
    return g;
  }, [r, c, rows, cols]);

  useFrame(({ clock }, dt) => {
    const goal = dug ? -0.05 : hover ? 0.07 : 0;
    group.current.position.y += (goal - group.current.position.y) * Math.min(1, dt * 10);
    if (item.current) {
      const s = item.current.scale.x + (0.85 - item.current.scale.x) * Math.min(1, dt * 4);
      item.current.scale.set(s, s, 1);
      item.current.position.y = 0.55 + Math.sin(clock.elapsedTime * 2 + r + c) * 0.07;
    }
    if (glow.current) glow.current.opacity = 0.35 + Math.sin(clock.elapsedTime * 4) * 0.3;
  });

  const tint = heat ? HEAT[heat] : found ? '#a4e69a' : '#ffffff';

  return (
    <group position={[c - (cols - 1) / 2, 0, r - (rows - 1) / 2]}>
      <group ref={group}>
        <mesh
          position={[0, -0.02, 0]}
          castShadow
          receiveShadow
          onPointerOver={(e) => {
            e.stopPropagation();
            setHover(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHover(false);
            document.body.style.cursor = 'auto';
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta < 8) onDig(r, c); // ignore clicks that end a mouse drag
          }}
        >
          <boxGeometry args={[0.97, 0.04, 0.97]} />
          <meshStandardMaterial map={plank} color={tint} roughness={0.8} />
        </mesh>
        <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} raycast={() => null}>
          {/* matte print: the picture keeps its true colours */}
          <meshBasicMaterial
            key={map ? 'image' : 'plain'}
            map={map}
            color={map ? tint : heat || found ? tint : '#dcb883'}
            toneMapped={false}
          />
        </mesh>
        {isStart && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} raycast={() => null}>
            <ringGeometry args={[0.26, 0.4, 32]} />
            <meshBasicMaterial ref={glow} color="#fff0a0" transparent />
          </mesh>
        )}
      </group>
      {icon && (
        <sprite ref={item} position={[0, 0.55, 0]} scale={[0.01, 0.01, 1]} raycast={() => null}>
          <spriteMaterial map={icon} />
        </sprite>
      )}
      {found && <NumberCoin n={found.id} />}
      {heat && <HeatIcon heat={heat} />}
    </group>
  );
}

function Treasure({ box, rows, cols, image }) {
  const group = useRef();
  const [open, setOpen] = useState(false);
  const cash = useImage(proxied(image));
  useFrame((_, dt) => {
    const g = group.current;
    g.position.y += (1.1 - g.position.y) * Math.min(1, dt * 2);
    g.scale.setScalar(g.scale.x + (1.3 - g.scale.x) * Math.min(1, dt * 2));
    if (!open && g.position.y > 0.9) setOpen(true);
  });
  const x = box[1] - (cols - 1) / 2;
  const z = box[0] - (rows - 1) / 2;
  return (
    <group position={[x, 0, z]}>
      <group ref={group} scale={0.1}>
        <Chest open={open} />
      </group>
      {open && cash && (
        <Float speed={3} floatIntensity={0.6}>
          <sprite position={[0, 2.8, -1.4]} scale={[1.5, 1.5, 1]}>
            <spriteMaterial map={cash} />
          </sprite>
        </Float>
      )}
      <Sparkles count={120} scale={[4, 4, 4]} position={[0, 1.5, 0]} size={8} speed={1.2} color="#ffe27a" />
    </group>
  );
}

// Classic board: dark slab with grooves, walnut frame, brass trim and corner plates.
function Frame({ rows, cols }) {
  const iw = cols + 0.1; // inner opening
  const id = rows + 0.1;
  const bw = 0.5; // beam width
  const long = wood('walnut', 1, { repeat: [(iw + 2 * bw) / 3, 1] });
  const side = wood('walnut', 2, { vertical: true, repeat: [1, id / 3] });
  const slab = wood('slab', 0, { repeat: [cols / 2, rows / 2] });
  const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  return (
    <group>
      <RoundedBox args={[iw + 2 * bw + 0.5, 0.2, id + 2 * bw + 0.5]} radius={0.06} smoothness={2} position={[0, -0.28, 0]} receiveShadow>
        <meshStandardMaterial color="#26150a" roughness={0.9} />
      </RoundedBox>
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <boxGeometry args={[iw, 0.1, id]} />
        <meshStandardMaterial map={slab} roughness={0.9} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <RoundedBox args={[iw + 2 * bw, 0.34, bw]} radius={0.05} smoothness={2} position={[0, -0.03, (s * (id + bw)) / 2]} castShadow receiveShadow>
            <meshStandardMaterial map={long} roughness={0.55} />
          </RoundedBox>
          <RoundedBox args={[bw, 0.34, id]} radius={0.05} smoothness={2} position={[(s * (iw + bw)) / 2, -0.03, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={side} roughness={0.55} />
          </RoundedBox>
          {/* thin brass line along the inner edge */}
          <mesh position={[0, 0.145, (s * (id + 0.05)) / 2]}>
            <boxGeometry args={[iw + 0.05, 0.02, 0.05]} />
            <meshStandardMaterial {...BRASS} />
          </mesh>
          <mesh position={[(s * (iw + 0.05)) / 2, 0.145, 0]}>
            <boxGeometry args={[0.05, 0.02, id + 0.05]} />
            <meshStandardMaterial {...BRASS} />
          </mesh>
        </group>
      ))}
      {corners.map(([x, z]) => (
        <group key={`${x}${z}`} position={[(x * (iw + bw)) / 2, 0.15, (z * (id + bw)) / 2]}>
          <mesh castShadow>
            <boxGeometry args={[bw * 0.86, 0.04, bw * 0.86]} />
            <meshStandardMaterial {...BRASS} />
          </mesh>
          {corners.map(([dx, dz]) => (
            <mesh key={`${dx}${dz}`} position={[dx * 0.14, 0.03, dz * 0.14]}>
              <sphereGeometry args={[0.04, 10, 8]} />
              <meshStandardMaterial {...BRASS} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Board({ level, state, rows, cols, map, onDig, onReady }) {
  const target = currentTarget(level, state);
  return (
    <group>
      <CameraFit rows={rows} cols={cols} />
      <Ready onReady={onReady} />
      <Frame rows={rows} cols={cols} />
      {Array.from({ length: rows * cols }, (_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const found = state.found.find((t) => t.box[0] === r && t.box[1] === c);
        const heat = state.misses[keyOf(r, c)];
        const won = state.status === 'won' && r === level.asset.box[0] && c === level.asset.box[1];
        return (
          <Tile
            key={i}
            {...{ r, c, rows, cols, map, found, heat, onDig }}
            dug={Boolean(found || heat || won)}
            isStart={!state.found.length && r === target.box[0] && c === target.box[1]}
          />
        );
      })}
      {state.status === 'won' && <Treasure box={level.asset.box} image={level.asset.image} rows={rows} cols={cols} />}
    </group>
  );
}

export default function Scene({ level, state, size, map, onDig, onReady }) {
  return (
    <Canvas shadows camera={{ position: [0, 1.6, 5.5], fov: 42 }} dpr={[1, 2]}>
      {state ? (
        <>
          <ambientLight intensity={0.9} />
          <hemisphereLight args={['#fff4dc', '#8a6a40', 0.7]} />
          <directionalLight
            position={[4, 10, 6]}
            intensity={1.6}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.0004}
            shadow-camera-near={1}
            shadow-camera-far={30}
            shadow-camera-left={-9}
            shadow-camera-right={9}
            shadow-camera-top={8}
            shadow-camera-bottom={-8}
          />
          <Board {...{ level, state, map, onDig, onReady }} {...size} />
        </>
      ) : (
        <>
          <ambientLight intensity={0.7} />
          <directionalLight position={[4, 10, 6]} intensity={1.4} castShadow />
          <pointLight position={[0, 1.5, 1]} intensity={6} color="#ffd36b" />
          <StartScene />
        </>
      )}
    </Canvas>
  );
}
