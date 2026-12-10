import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function MiniHexIslandNav() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = 54;
    const height = 44;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 30);
    camera.position.set(2.5, 2.2, 2.8);
    camera.lookAt(0, 0.25, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xf3f8fb, 0x0f2942, 1.15);
    const dir = new THREE.DirectionalLight(0xfff1dc, 1.45);
    dir.position.set(3, 5, 3);
    scene.add(hemi, dir);

    const island = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.18, 0.36, 6),
      new THREE.MeshStandardMaterial({ color: 0xf6e3ba, roughness: 0.85, flatShading: true })
    );
    const grass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.0, 0.28, 6),
      new THREE.MeshStandardMaterial({ color: 0x0f2942, roughness: 0.7, flatShading: true })
    );
    grass.position.y = 0.28;
    const peakGeo = new THREE.ConeGeometry(0.55, 0.65, 6);
    peakGeo.computeBoundingBox();
    const pos = peakGeo.attributes.position as THREE.BufferAttribute;
    const minY = peakGeo.boundingBox?.min.y ?? -0.325;
    const maxY = peakGeo.boundingBox?.max.y ?? 0.325;
    const colors = new Float32Array(pos.count * 3);
    const cBot = new THREE.Color(0x0f2942);
    const cTop = new THREE.Color(0x7dd3fc);
    const cTmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const t = Math.max(0, Math.min(1, (pos.getY(i) - minY) / (maxY - minY || 1)));
      cTmp.copy(cBot).lerp(cTop, t);
      colors[i * 3] = cTmp.r;
      colors[i * 3 + 1] = cTmp.g;
      colors[i * 3 + 2] = cTmp.b;
    }
    peakGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const peak = new THREE.Mesh(
      peakGeo,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.68, flatShading: true })
    );
    peak.position.set(-0.15, 0.7, -0.1);
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.12, 0.55, 6),
      new THREE.MeshStandardMaterial({ color: 0xff85a1, roughness: 0.4 })
    );
    tower.position.set(0.45, 0.68, 0.25);

    island.add(base, grass, peak, tower);
    scene.add(island);

    let frameId = 0;
    let last = performance.now();
    let disposed = false;

    function tick(now: number) {
      if (disposed) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      island.rotation.y += dt * 0.9; // Medium-speed rotation
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(tick);
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="h-[44px] w-[54px] shrink-0" aria-hidden="true" />;
}
