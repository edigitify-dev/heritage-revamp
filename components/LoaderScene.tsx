"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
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

  const [fabric, setFabric] = useState<THREE.Texture | null>(null);

  const texTried = useRef(false);

  // Load blind fabric texture.
  useEffect(() => {
    let alive = true;

    const loader = new THREE.TextureLoader();

    loader.load(
      "/textures/blind-fabric.webp",

      (texture) => {
        if (!alive) {
          texture.dispose();
          return;
        }

        texture.colorSpace = THREE.SRGBColorSpace;

        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;

        texture.anisotropy = gl.capabilities.getMaxAnisotropy();

        texture.needsUpdate = true;

        setFabric(texture);
        texTried.current = true;
      },

      undefined,

      () => {
        if (!alive) return;

        console.warn("Blind fabric texture not found. Using plain fabric.");

        texTried.current = true;
      },
    );

    return () => {
      alive = false;
    };
  }, [gl]);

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
    () => slatGeometry(W, chord, s * 0.05, s * 0.5),
    [W, chord, s],
  );

  useEffect(() => {
    return () => {
      geo.dispose();
    };
  }, [geo]);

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
    if (texTried.current && frames.current < 4 && ++frames.current === 4) {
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

      {/* Fabric blind slats */}
      {Array.from({ length: n }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            slats.current[i] = el;
          }}
          geometry={geo}
          receiveShadow
        >
          <meshStandardMaterial
            key={fabric ? "tex" : "plain"}
            map={fabric ?? undefined}
            bumpMap={fabric ?? undefined}
            bumpScale={0.8}
            vertexColors
            color="#FFF8EC"
            roughness={0.85}
            metalness={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Vertical support cords */}
      {[-0.3, 0.3].map((x, i) => (
        <mesh
          key={x}
          ref={(el) => {
            cords.current[i] = el;
          }}
          position={[W * x, 0, chord * 0.32]}
          castShadow
        >
          <boxGeometry args={[s * 0.03, 1, s * 0.02]} />

          <meshStandardMaterial color="#3A372F" roughness={0.9} />
        </mesh>
      ))}

      {/* Bottom rail */}
      <mesh ref={rail} castShadow>
        <boxGeometry args={[W, s * 0.34, chord * 0.55]} />

        <meshStandardMaterial
          color="#9A8264"
          roughness={0.45}
          metalness={0.25}
        />
      </mesh>

      {/* Pull rope */}
      <mesh ref={rope} castShadow>
        <cylinderGeometry
          args={[small ? 0.014 : 0.04, small ? 0.014 : 0.04, 1, 12]}
        />

        <meshStandardMaterial color="#4A3E2E" roughness={0.8} />
      </mesh>

      {/* Pull knob */}
      <group ref={knob} scale={small ? 0.45 : 1}>
        <mesh position={[0, -0.04, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.085, 0.2, 20]} />

          <meshStandardMaterial
            color="#6B573E"
            roughness={0.45}
            metalness={0.4}
          />
        </mesh>

        <mesh position={[0, -0.34, 0]} scale={[1, 1.45, 1]} castShadow>
          <sphereGeometry args={[0.15, 32, 32]} />

          <meshPhysicalMaterial
            color="#9A8264"
            roughness={0.3}
            metalness={0.55}
            clearcoat={0.7}
          />
        </mesh>
      </group>

      {/* Main lighting */}
      <directionalLight
        position={[-3, 6, 6.5]}
        intensity={2.6}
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
      <directionalLight position={[5, -3, 4]} intensity={0.5} color="#DCE6F2" />

      <ambientLight intensity={0.28} />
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
