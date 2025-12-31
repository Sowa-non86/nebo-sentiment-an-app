import React, { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

import FaceRigController from './FaceRigController';

export default function FaceModel({ isSpeaking = false }) {
  const { scene } = useGLTF('/models/face.glb');

  const rigsRef = useRef([]);
  const clockRef = useRef(new THREE.Clock());

  const groupRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const targetRotRef = useRef({ x: 0, y: 0 });

  const blinkRef = useRef({
    timer: 0,
    progress: 0,
    nextBlink: Math.random() * 3 + 2,
    blinking: false,
  });

  const speechRef = useRef({
    t: 0,
    next: 0.12,
    // current
    jaw: 0,
    close: 0,
    funnel: 0,
    pucker: 0,
    smile: 0,
    stretch: 0,
    // targets
    tjaw: 0,
    tclose: 0,
    tfunnel: 0,
    tpucker: 0,
    tsmile: 0,
    tstretch: 0,
  });

  useEffect(() => {
    rigsRef.current = [];
    scene.traverse((child) => {
      if (child?.isMesh && child.morphTargetInfluences) {
        rigsRef.current.push(new FaceRigController(child));
      }
    });
  }, [scene]);

  useEffect(() => {
    const updateFromClientXY = (clientX, clientY) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      // Normalize to [-1, 1]
      const nx = (clientX / w) * 2 - 1;
      const ny = (clientY / h) * 2 - 1;
      pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const onPointerMove = (e) => updateFromClientXY(e.clientX, e.clientY);
    const onTouchMove = (e) => {
      const t = e.touches && e.touches[0];
      if (t) updateFromClientXY(t.clientX, t.clientY);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  useFrame((_, delta) => {
    if (!rigsRef.current.length) return;

    const t = clockRef.current.getElapsedTime();

    const blink = blinkRef.current;
    blink.timer += delta;
    if (!blink.blinking && blink.timer > blink.nextBlink) {
      blink.blinking = true;
      blink.progress = 0;
      blink.timer = 0;
    }

    if (blink.blinking) {
      blink.progress += delta * 8;
      if (blink.progress >= 1) {
        blink.progress = 0;
        blink.blinking = false;
        blink.nextBlink = Math.random() * 3 + 2;
      }
    }

    // Speech animation (viseme-ish). We can't do real audio phonemes without analysis,
    // so we synthesize short "syllable" targets that read like talking (not yawning).
    const speech = speechRef.current;
    const pickSyllableTargets = () => {
      // 80–180ms per syllable change
      speech.next = 0.08 + Math.random() * 0.10;

      const r = Math.random();
      if (r < 0.18) {
        // brief pause / closed mouth consonant
        speech.tjaw = 0.06 + Math.random() * 0.10;
        speech.tclose = 0.55 + Math.random() * 0.35;
        speech.tfunnel = 0.0;
        speech.tpucker = 0.0;
        speech.tsmile = 0.02 + Math.random() * 0.06;
        speech.tstretch = 0.05 + Math.random() * 0.10;
      } else if (r < 0.55) {
        // wide vowel (A/E)
        speech.tjaw = 0.22 + Math.random() * 0.22;
        speech.tclose = 0.05 + Math.random() * 0.10;
        speech.tfunnel = 0.02 + Math.random() * 0.12;
        speech.tpucker = 0.0;
        speech.tsmile = 0.06 + Math.random() * 0.12;
        speech.tstretch = 0.08 + Math.random() * 0.16;
      } else {
        // rounded vowel (O/U)
        speech.tjaw = 0.16 + Math.random() * 0.18;
        speech.tclose = 0.06 + Math.random() * 0.12;
        speech.tfunnel = 0.12 + Math.random() * 0.30;
        speech.tpucker = 0.10 + Math.random() * 0.28;
        speech.tsmile = 0.0 + Math.random() * 0.06;
        speech.tstretch = 0.0 + Math.random() * 0.10;
      }
    };

    speech.t += delta;
    if (isSpeaking) {
      if (speech.t >= speech.next) {
        speech.t = 0;
        pickSyllableTargets();
      }

      // Faster interpolation reads like speech
      const speakLerp = 1 - Math.pow(0.00005, delta);
      speech.jaw = THREE.MathUtils.lerp(speech.jaw, speech.tjaw, speakLerp);
      speech.close = THREE.MathUtils.lerp(speech.close, speech.tclose, speakLerp);
      speech.funnel = THREE.MathUtils.lerp(speech.funnel, speech.tfunnel, speakLerp);
      speech.pucker = THREE.MathUtils.lerp(speech.pucker, speech.tpucker, speakLerp);
      speech.smile = THREE.MathUtils.lerp(speech.smile, speech.tsmile, speakLerp);
      speech.stretch = THREE.MathUtils.lerp(speech.stretch, speech.tstretch, speakLerp);

      // tiny jitter so it doesn't feel robotic
      const jitter = (Math.sin(t * 23) + Math.sin(t * 37)) * 0.008;
      speech.jaw = THREE.MathUtils.clamp(speech.jaw + jitter, 0, 1);

      // Lip-clip prevention: don't drive "closed mouth" while jaw is open.
      // Many rigs will self-intersect if mouthClose is high with a big jawOpen.
      speech.jaw = THREE.MathUtils.clamp(speech.jaw, 0, 0.55);

      // As jaw opens, cap mouthClose down toward 0.
      // jaw=0.0 -> cap ~0.9, jaw=0.55 -> cap ~0.02
      const closeCap = THREE.MathUtils.clamp(0.9 - speech.jaw * 1.6, 0.02, 0.9);
      speech.close = Math.min(speech.close, closeCap);

      // Also keep rounded shapes from getting extreme at the same time.
      const roundCap = THREE.MathUtils.clamp(0.85 - speech.jaw * 0.8, 0.35, 0.85);
      speech.funnel = THREE.MathUtils.clamp(speech.funnel, 0, roundCap);
      speech.pucker = THREE.MathUtils.clamp(speech.pucker, 0, roundCap);
    } else {
      // Return to neutral smoothly
      const restLerp = 1 - Math.pow(0.002, delta);
      speech.jaw = THREE.MathUtils.lerp(speech.jaw, 0, restLerp);
      speech.close = THREE.MathUtils.lerp(speech.close, 0, restLerp);
      speech.funnel = THREE.MathUtils.lerp(speech.funnel, 0, restLerp);
      speech.pucker = THREE.MathUtils.lerp(speech.pucker, 0, restLerp);
      speech.smile = THREE.MathUtils.lerp(speech.smile, 0, restLerp);
      speech.stretch = THREE.MathUtils.lerp(speech.stretch, 0, restLerp);
      speech.t = 0;
    }

    rigsRef.current.forEach((rig) => {
      rig.apply({
        eyeBlinkLeft: blink.progress,
        eyeBlinkRight: blink.progress,
        jawOpen: speech.jaw,
        mouthClose: speech.close,
        mouthFunnel: speech.funnel,
        mouthPucker: speech.pucker,
        mouthSmileLeft: speech.smile,
        mouthSmileRight: speech.smile,
        mouthStretchLeft: speech.stretch,
        mouthStretchRight: speech.stretch,
      });
    });

    // Cursor look-at (simple head turn)
    // x: left/right, y: up/down (invert so moving mouse up looks up)
    const nx = pointerRef.current.x;
    const ny = pointerRef.current.y;
    targetRotRef.current.y = nx * 0.35;
    targetRotRef.current.x = (-ny) * 0.18;

    const g = groupRef.current;
    if (g) {
      // Smooth damp
      const smoothing = 1 - Math.pow(0.001, delta);
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRotRef.current.y, smoothing);
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetRotRef.current.x, smoothing);
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={scene} scale={1.25} position={[0, -0.52, 0]} />
    </group>
  );
}

useGLTF.preload('/models/face.glb');
