"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Progress = {
  open: number;
  lift: number;
  pull: number;
};

const smooth = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};

const TEXTURE_WORLD_SIZE = 2;

// change to "silk" for champagne silk slats instead of walnut wood
const FINISH: "walnut" | "silk" = "walnut";
const LOOK = {
  walnut: {
    base: "#5a3b27",
    dark: "#2a1a10",
    light: "#8a6140",
    rough: 0.68,
    coat: 0.06,
  },
  silk: {
    base: "#d9c7a6",
    dark: "#b39c76",
    light: "#f6ecd6",
    rough: 0.55,
    coat: 0.15,
  },
}[FINISH];
const BRASS = "#c4a15a";

// Textures are drawn in code: sharp on every screen, no image to download.
function paint(
  base: string,
  draw: (g: CanvasRenderingContext2D, r: () => number) => void,
) {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d")!;
  let seed = 7;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.fillStyle = base;
  g.fillRect(0, 0, 1024, 1024);
  draw(g, r);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// long flowing grain (wood) or fine slubbed threads (silk)
const slatTexture = () =>
  paint(LOOK.base, (g, r) => {
    for (let i = 0; i < 900; i++) {
      const y = r() * 1024,
        amp = FINISH === "walnut" ? 2 + r() * 9 : 0.5;
      const phase = r() * 6.28,
        turns = 1 + Math.floor(r() * 3);
      g.strokeStyle = r() > 0.4 ? LOOK.dark : LOOK.light;
      g.globalAlpha = 0.08 + r() * 0.3;
      g.lineWidth = 0.6 + r() * r() * 5;
      g.beginPath();
      for (let x = 0; x <= 1024; x += 16)
        g.lineTo(x, y + Math.sin((x / 1024) * 6.283 * turns + phase) * amp);
      g.stroke();
    }
  });

// turned brass pull
const PULL_PROFILE = [
  [0, 0.06],
  [0.045, 0.05],
  [0.055, -0.02],
  [0.035, -0.07],
  [0.075, -0.13],
  [0.13, -0.42],
  [0.14, -0.5],
  [0.09, -0.54],
  [0, -0.55],
].map(([x, y]) => new THREE.Vector2(x, y));

// Curved venetian blind slat with fabric UVs
// and soft vertex-color shading.
function slatGeometry(
  width: number,
  chord: number,
  thick: number,
  sag: number,
) {
  const hw = chord / 2;
  const s = new THREE.Shape();

  s.moveTo(-hw, 0);
  s.quadraticCurveTo(0, sag, hw, 0);
  s.lineTo(hw, -thick);
  s.quadraticCurveTo(0, sag - thick, -hw, -thick);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: false,
    curveSegments: 28,
  });

  g.translate(0, 0, -width / 2);
  g.rotateY(Math.PI / 2);
  g.computeVertexNormals();

  const pos = g.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  const col = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);

    uv[i * 2] = x / TEXTURE_WORLD_SIZE;
    uv[i * 2 + 1] = z / TEXTURE_WORLD_SIZE;

    const t = THREE.MathUtils.clamp((z + hw) / chord, 0, 1);

    const seam = THREE.MathUtils.smoothstep(t, 0.68, 1);

    const shade = 1.04 - 0.14 * t - 0.52 * Math.pow(seam, 1.2);

    col[i * 3] = shade;
    col[i * 3 + 1] = shade;
    col[i * 3 + 2] = shade;
  }

  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));

  g.setAttribute("color", new THREE.BufferAttribute(col, 3));

  return g;
}

// Environment lighting only.
// No background texture or background color.
function Environment() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);

    const env = pm.fromScene(new RoomEnvironment(), 0.04);

    scene.environment = env.texture;
    scene.environmentIntensity = 0.5;

    // Keep the scene background transparent.
    scene.background = null;

    return () => {
      scene.environment = null;
      env.dispose();
      pm.dispose();
    };
  }, [gl, scene]);

  return null;
}

function Blinds({
  prog,
  onReady,
}: {
  prog: MutableRefObject<Progress>;
  onReady: () => void;
}) {
  const frames = useRef(0);

  const { viewport, size, gl } = useThree();
  const vw = viewport.width;
  const vh = viewport.height;

  // phones: more (thinner) slats, a thinner pull cord and a smaller handle. Desktop is unchanged.
  const small = size.width < 768;
  // phones: 14 slats. desktop: 7 taller slats (slat height = screen height / n, so fewer slats are taller)
  const n = small ? 14 : 7;

  const s = (vh * 1.06) / n;
  const H = s * n;
  const W = vw * 1.12;

  const chord = s * 1.4;
  const gap = s * 0.14;

  const geo = useMemo(
    () => slatGeometry(W, chord, s * 0.08, s * 0.14),
    [W, chord, s],
  );

  useEffect(() => {
    return () => {
      geo.dispose();
    };
  }, [geo]);

  // each slat gets its own slice of grain so no two look the same
  const photo = useLoader(THREE.TextureLoader, "/images/tex-walnut.webp");
  const tex = useMemo(() => {
    const wood = FINISH === "walnut" ? photo.clone() : slatTexture();
    wood.colorSpace = THREE.SRGBColorSpace;
    wood.wrapS = wood.wrapT = THREE.RepeatWrapping;
    wood.needsUpdate = true;
    wood.anisotropy = gl.capabilities.getMaxAnisotropy();
    const slat = Array.from({ length: n }, (_, i) => {
      const t = wood.clone();
      t.offset.set((i * 0.37) % 1, (i * 0.61) % 1);
      return t;
    });
    return { wood, slat };
  }, [gl, n, photo]);

  useEffect(
    () => () => [tex.wood, ...tex.slat].forEach((t) => t.dispose()),
    [tex],
  );

  const valance = useRef<THREE.Group>(null);

  const slats = useRef<(THREE.Mesh | null)[]>([]);

  const rail = useRef<THREE.Mesh>(null);

  const cords = useRef<(THREE.Mesh | null)[]>([]);

  const rope = useRef<THREE.Mesh>(null);

  const knob = useRef<THREE.Group>(null);

  const jitter = useMemo(
    () => Array.from({ length: n }, (_, i) => Math.sin(i * 12.9898) * 0.5),
    [n],
  );

  const closedTilt = 1.2;
  const openTilt = 0.06;

  // phones: sit the pull rope between the right support cord (at 0.336 * viewport width) and the screen edge,
  // so it no longer overlaps that cord. Desktop keeps its original position.
  // Desktop: the rope sits closer to the camera than the blind (perspective pushes it outwards),
  // so it is placed relative to the viewport width (like phones) instead of a fixed offset from the edge.
  // 0.40 keeps it between the right support cord (0.336) and the screen edge (0.5), fully on screen.
  const ropeX = small ? vw * 0.43 : vw * 0.4;

  const ropeRest = -vh * 0.02;
  const ropeTravel = vh * 0.2;

  const L = Math.max(vw, vh) * 0.8;

  useFrame((state) => {
    if (frames.current < 4 && ++frames.current === 4) {
      onReady();
    }

    const { open, lift, pull } = prog.current;

    const t = state.clock.elapsedTime;

    const railY = THREE.MathUtils.lerp(-H / 2, vh / 2 + 0.5, lift);

    // Animate individual blind slats.
    for (let i = 0; i < n; i++) {
      const m = slats.current[i];

      if (!m) continue;

      const k = n - 1 - i;

      const rest = H / 2 - (i + 0.5) * s;

      m.position.y = Math.max(rest, railY + s * 0.3 + (k + 1) * gap);

      const a = smooth(open * 1.7 - (i / (n - 1)) * 0.7);

      let tilt = THREE.MathUtils.lerp(closedTilt, openTilt, a);

      tilt = THREE.MathUtils.lerp(tilt, 0.02, smooth(lift * 2.2));

      m.rotation.x =
        tilt +
        jitter[i] * 0.012 +
        Math.sin(t * 0.7 + i * 0.3) * 0.006 * (1 - a);

      m.rotation.z = Math.sin(t * 0.45 + i * 0.22) * 0.0012 * (1 - lift);
    }

    if (valance.current) {
      valance.current.position.y = smooth((lift - 0.6) / 0.4) * s * 1.5;
    }

    // Move bottom rail.
    if (rail.current) {
      rail.current.position.y = railY;
    }

    const top = H / 2 + 1;

    // Animate support cords.
    cords.current.forEach((c) => {
      if (!c) return;

      const h = Math.max(0.001, top - railY);

      c.scale.y = h;

      c.position.y = top - h / 2;
    });

    // Pull rope sway.
    const sway =
      Math.sin(t * 1.1) * 0.012 * (1 - pull) + Math.sin(t * 5) * 0.004 * pull;

    const knobY = ropeRest - pull * ropeTravel + lift * vh * 0.8;

    if (knob.current) {
      knob.current.position.set(ropeX + sway, knobY, chord * 0.7);

      knob.current.rotation.z = sway * 1.5;
    }

    if (rope.current) {
      const h = Math.max(0.001, top - knobY);

      rope.current.scale.y = h;

      rope.current.position.set(ropeX + sway * 0.5, top - h / 2, chord * 0.7);
    }

    // Subtle cinematic camera movement.
    state.camera.position.x = Math.sin(t * 0.18) * 0.05;

    state.camera.lookAt(0, 0, 0);
  });

  return (
    <>
      {/* 
        No background mesh.
        Empty areas remain fully transparent.
      */}

      {/* Slats */}
      {Array.from({ length: n }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            slats.current[i] = el;
          }}
          geometry={geo}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            map={tex.slat[i]}
            bumpMap={tex.slat[i]}
            bumpScale={0.35}
            vertexColors
            roughness={LOOK.rough}
            clearcoat={LOOK.coat}
            clearcoatRoughness={0.6}
            envMapIntensity={0.18}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Slim ladder cords, toned to the slats */}
      {[-0.3, 0.3].map((x, i) => (
        <mesh
          key={x}
          ref={(el) => {
            cords.current[i] = el;
          }}
          position={[W * x, 0, chord * 0.52]}
          castShadow
        >
          <boxGeometry args={[s * 0.028, 1, 0.02]} />
          <meshStandardMaterial color={LOOK.dark} roughness={0.9} />
        </mesh>
      ))}

      {/* Bottom rail with brass inlay */}
      <mesh ref={rail} castShadow receiveShadow>
        <boxGeometry args={[W, s * 0.34, chord * 0.75]} />
        <meshPhysicalMaterial
          map={tex.wood}
          roughness={LOOK.rough}
          clearcoat={LOOK.coat}
          envMapIntensity={0.18}
        />
        <mesh position={[0, 0, chord * 0.38]}>
          <boxGeometry args={[W, s * 0.04, 0.02]} />
          <meshStandardMaterial color={BRASS} metalness={1} roughness={0.25} />
        </mesh>
      </mesh>

      {/* Top valance */}
      <group ref={valance}>
        <group
          position={[0, (vh * (10 - chord * 0.6)) / 20 - s * 0.2, chord * 0.6]}
        >
          <mesh castShadow>
            <boxGeometry args={[W, s * 0.4, 0.12]} />
            <meshPhysicalMaterial
              map={tex.wood}
              roughness={LOOK.rough}
              clearcoat={LOOK.coat}
              envMapIntensity={0.18}
            />
          </mesh>
          <mesh position={[0, -s * 0.2, 0.065]}>
            <boxGeometry args={[W, s * 0.035, 0.02]} />
            <meshStandardMaterial
              color={BRASS}
              metalness={1}
              roughness={0.25}
            />
          </mesh>
        </group>
      </group>

      {/* Pull cord */}
      <mesh ref={rope} castShadow>
        <cylinderGeometry
          args={[small ? 0.012 : 0.028, small ? 0.012 : 0.028, 1, 12]}
        />
        <meshStandardMaterial color={BRASS} metalness={0.6} roughness={0.45} />
      </mesh>

      {/* Brass pull */}
      <group ref={knob} scale={small ? 0.6 : 1.15}>
        <mesh castShadow>
          <latheGeometry args={[PULL_PROFILE, 40]} />
          <meshStandardMaterial color={BRASS} metalness={1} roughness={0.22} />
        </mesh>
      </group>

      {/* Main lighting */}
      <directionalLight
        position={[-3, 6, 6.5]}
        intensity={2.1}
        color="#FFF0D8"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={5}
        shadow-camera-left={-L}
        shadow-camera-right={L}
        shadow-camera-top={L}
        shadow-camera-bottom={-L}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
      />

      {/* Secondary lighting */}
      <directionalLight
        position={[5, -3, 4]}
        intensity={0.25}
        color="#FFE9CF"
      />

      <ambientLight intensity={0.55} color="#FFF1E0" />
    </>
  );
}

export default function LoaderScene({
  prog,
  onReady,
}: {
  prog: MutableRefObject<Progress>;
  onReady: () => void;
}) {
  return (
    <Canvas
      shadows
      // no filmic tone mapping: it greys out the brown of the wood
      flat
      dpr={[1, 2]}
      camera={{
        position: [0, 0, 10],
        fov: 35,
      }}
      gl={{
        alpha: true,
        antialias: true,
        premultipliedAlpha: false,
      }}
      onCreated={({ gl, scene }) => {
        gl.setClearColor(0x000000, 0);
        scene.background = null;
      }}
      style={{
        background: "transparent",
        width: "100%",
        height: "100%",
        display: "block",
      }}
    >
      <Environment />

      <Blinds prog={prog} onReady={onReady} />
    </Canvas>
  );
}
