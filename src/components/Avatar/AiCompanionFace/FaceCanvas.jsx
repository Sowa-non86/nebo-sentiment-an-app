import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ContactShadows, Environment } from '@react-three/drei';

import FaceModel from './FaceModel';
import CameraController from './CameraController';

function SceneSetup() {
  const { camera } = useThree();
  const cameraControllerRef = useRef(null);

  useEffect(() => {
    cameraControllerRef.current = new CameraController(camera);
    cameraControllerRef.current.init();
  }, [camera]);

  useFrame((_, delta) => {
    cameraControllerRef.current?.update(delta);
  });

  return null;
}

export default function FaceCanvas({ isSpeaking = false }) {
  return (
    <Canvas
      camera={{ fov: 32 }}
      style={{ width: '100%', height: '100%' }}
      dpr={[1, 2]}
      shadows
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => {
        // Cinematic tonemapping while keeping the canvas transparent
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.setClearColor(0x000000, 0);
      }}
    >
      {/* Soft studio lighting */}
      <ambientLight intensity={0.35} />

      {/* Key light */}
      <spotLight
        position={[0.6, 2.6, 1.8]}
        angle={0.38}
        penumbra={1}
        intensity={1.25}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0002}
      />

      {/* Fill light */}
      <directionalLight position={[-2.2, 1.4, 1.2]} intensity={0.55} />

      {/* Rim light */}
      <directionalLight position={[1.6, 1.4, -2.2]} intensity={0.45} />

      <Suspense fallback={null}>
        <Environment preset="studio" />
        <SceneSetup />
        <FaceModel isSpeaking={isSpeaking} />
        <ContactShadows
          position={[0, 0.12, 0]}
          opacity={0.22}
          scale={4}
          blur={2.4}
          far={2.2}
        />
      </Suspense>
    </Canvas>
  );
}
