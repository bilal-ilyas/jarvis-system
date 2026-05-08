import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Sphere,
  MeshDistortMaterial,
  OrbitControls,
  Float,
  Points,
  PointMaterial,
  Ring,
  PerspectiveCamera,
  Environment
} from '@react-three/drei';
import * as THREE from 'three';

// --- Components ---

const ParticleField = () => {
  const points = useMemo(() => {
    const p = new Float32Array(1000 * 3);
    for (let i = 0; i < 1000; i++) {
      p[i * 3] = (Math.random() - 0.5) * 20;
      p[i * 3 + 1] = (Math.random() - 0.5) * 20;
      p[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    return p;
  }, []);

  return (
    <Points positions={points}>
      <PointMaterial
        transparent
        color="#00f2ff"
        size={0.02}
        sizeAttenuation={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
};

const HolographicRing = ({ radius, speed, opacity, rotation = [0, 0, 0] }: any) => {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame((state) => {
    ref.current.rotation.z += speed;
    ref.current.rotation.y += speed * 0.5;
  });

  return (
    <group rotation={rotation}>
      <Ring ref={ref} args={[radius, radius + 0.02, 64]}>
        <meshBasicMaterial
          color="#00f2ff"
          transparent
          opacity={opacity}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </Ring>
    </group>
  );
};

const JarvisCore = ({ state }: { state: 'THINKING' | 'RESPONDING' | 'IDLE' }) => {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame((clock) => {
    const t = clock.clock.getElapsedTime();
    if (state === 'THINKING') {
      meshRef.current.rotation.y += 0.08;
      meshRef.current.scale.setScalar(1.2 + Math.sin(t * 15) * 0.05);
    } else if (state === 'RESPONDING') {
      meshRef.current.rotation.y += 0.03;
      meshRef.current.scale.setScalar(1.1 + Math.sin(t * 5) * 0.02);
    } else {
      meshRef.current.rotation.y += 0.01;
      meshRef.current.scale.setScalar(1 + Math.sin(t * 2) * 0.01);
    }
  });

  return (
    <group>
      <Float speed={3} rotationIntensity={0.5} floatIntensity={0.5}>
        <Sphere ref={meshRef} args={[0.8, 64, 64]}>
          <MeshDistortMaterial
            color={state === 'THINKING' ? "#00f2ff" : state === 'RESPONDING' ? "#ff00e1" : "#0044ff"}
            attach="material"
            distort={0.4}
            speed={state === 'THINKING' ? 10 : 2}
            roughness={0}
            metalness={1}
            emissive={state === 'THINKING' ? "#00f2ff" : "#001122"}
            emissiveIntensity={state === 'THINKING' ? 10 : 2}
          />
        </Sphere>

        {/* Complex HUD Rings */}
        <HolographicRing radius={1.2} speed={0.01} opacity={0.6} />
        <HolographicRing radius={1.3} speed={-0.02} opacity={0.3} rotation={[Math.PI / 2, 0, 0]} />
        <HolographicRing radius={1.5} speed={0.005} opacity={0.2} rotation={[0, Math.PI / 4, 0]} />
      </Float>
    </group>
  );
};

const Grid = () => {
  return (
    <gridHelper args={[30, 30, "#002233", "#001122"]} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -5]} />
  );
};

// --- Main App ---

function App() {
  const [status, setStatus] = useState<'THINKING' | 'RESPONDING' | 'IDLE'>('IDLE');

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      backgroundColor: '#000',
      color: '#fff',
      overflow: 'hidden',
      fontFamily: '"Share Tech Mono", monospace'
    }}>
      {/* Background FX */}
      <div style={{
        position: 'absolute', width: '100%', height: '100%',
        background: 'radial-gradient(circle at center, #001a33 0%, #000 80%)',
        opacity: 0.8, pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute', width: '100%', height: '100%',
        backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))',
        backgroundSize: '100% 2px, 3px 100%', pointerEvents: 'none', zIndex: 10
      }} />

      {/* Header UI */}
      <div style={{ position: 'absolute', top: 40, left: 40, zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#00f2ff', boxShadow: '0 0 10px #00f2ff' }} />
          <h1 style={{ fontSize: '28px', letterSpacing: '4px', margin: 0, color: '#00f2ff' }}>J.A.R.V.I.S.</h1>
        </div>
        <div style={{ marginTop: '10px', fontSize: '12px', color: '#00f2ff', opacity: 0.6 }}>
          CORE_OS // V.3.11.7 // SECURE_LINE_ACTIVE
        </div>
      </div>

      {/* Financial Monitor */}
      <div style={{
        position: 'absolute', bottom: 40, left: 40, zIndex: 1,
        padding: '20px', border: '1px solid rgba(0, 242, 255, 0.3)',
        background: 'rgba(0, 20, 40, 0.4)', backdropFilter: 'blur(10px)'
      }}>
        <div style={{ fontSize: '10px', color: '#00f2ff', marginBottom: '5px' }}>REVENUE_FLOW_AUTONOMOUS</div>
        <div style={{ fontSize: '24px', fontWeight: 'bold' }}>$42,910.88</div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <div style={{ width: '50px', height: '2px', backgroundColor: '#00f2ff' }} />
          <div style={{ width: '30px', height: '2px', backgroundColor: '#333' }} />
          <div style={{ width: '80px', height: '2px', backgroundColor: '#00f2ff', opacity: 0.5 }} />
        </div>
      </div>

      {/* Control Panel */}
      <div style={{ position: 'absolute', bottom: 40, right: 40, zIndex: 1, display: 'flex', gap: '10px' }}>
        {['IDLE', 'THINKING', 'RESPONDING'].map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s as any)}
            style={{
              background: status === s ? 'rgba(0, 242, 255, 0.1)' : 'transparent',
              border: `1px solid ${status === s ? '#00f2ff' : '#004455'}`,
              color: status === s ? '#00f2ff' : '#006677',
              padding: '12px 24px',
              cursor: 'pointer',
              fontSize: '11px',
              letterSpacing: '2px',
              transition: 'all 0.4s'
            }}
          >
            {s}
          </button>
        ))}
      </div>

      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 5]} />
        <color attach="background" args={['#000']} />

        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={2} color="#00f2ff" />
        <pointLight position={[-10, -10, -10]} intensity={1} color="#ff00e1" />

        <Grid />
        <ParticleField />
        <JarvisCore state={status} />

        <OrbitControls enableZoom={false} autoRotate={status === 'IDLE'} autoRotateSpeed={0.5} />
      </Canvas>
    </div>
  );
}

export default App;
