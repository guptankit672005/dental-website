import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function ToothScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0.45, 8.2);

    const group = new THREE.Group();
    scene.add(group);

    const material = new THREE.MeshPhysicalMaterial({
      color: 0xf8f3ff,
      roughness: 0.26,
      clearcoat: 0.75,
      clearcoatRoughness: 0.18,
      iridescence: 0.18,
      iridescenceIOR: 1.7
    });

    const crownShape = new THREE.Shape();
    crownShape.moveTo(-1.36, 0.58);
    crownShape.bezierCurveTo(-1.44, 1.18, -1.02, 1.82, -0.48, 1.72);
    crownShape.bezierCurveTo(-0.18, 2.08, 0.26, 2.08, 0.5, 1.72);
    crownShape.bezierCurveTo(1.06, 1.82, 1.47, 1.14, 1.34, 0.48);
    crownShape.bezierCurveTo(1.2, -0.3, 0.86, -0.72, 0.54, -1.02);
    crownShape.bezierCurveTo(0.3, -1.24, -0.3, -1.24, -0.54, -1.02);
    crownShape.bezierCurveTo(-0.94, -0.66, -1.26, -0.2, -1.36, 0.58);

    const crownGeo = new THREE.ExtrudeGeometry(crownShape, {
      depth: 0.9,
      bevelEnabled: true,
      bevelThickness: 0.18,
      bevelSize: 0.18,
      bevelSegments: 14,
      curveSegments: 34
    });
    crownGeo.center();
    const crown = new THREE.Mesh(crownGeo, material);
    crown.scale.set(1.13, 1.18, 0.82);
    group.add(crown);

    const rootGeo = new THREE.CapsuleGeometry(0.3, 1.5, 10, 24);
    const leftRoot = new THREE.Mesh(rootGeo, material);
    leftRoot.position.set(-0.42, -1.85, 0);
    leftRoot.rotation.z = -0.18;
    leftRoot.scale.set(0.8, 0.95, 0.62);
    const rightRoot = leftRoot.clone();
    rightRoot.position.x = 0.42;
    rightRoot.rotation.z = 0.18;
    group.add(leftRoot, rightRoot);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(1.12, 0.012, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0xd8b4fe, transparent: true, opacity: 0.34 })
    );
    rim.position.y = 0.18;
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(0.95, 0.62, 1);
    group.add(rim);

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 3.2);
    key.position.set(3, 4, 6);
    const fill = new THREE.PointLight(0xd8b4fe, 2.9, 11);
    fill.position.set(-3, -1, 3);
    const back = new THREE.PointLight(0x8b5cf6, 4, 12);
    back.position.set(0, 2, -4);
    scene.add(key, fill, back);

    let targetX = 0;
    let targetY = 0;
    let baseRotation = 0;
    let frame = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      renderer.setSize(Math.floor(rect.width), Math.floor(rect.height), false);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      targetY = ((event.clientX - rect.left) / rect.width - 0.5) * 0.45;
      targetX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.24;
      if (event.buttons === 1) baseRotation += event.movementX * 0.008;
    };

    const animate = (time: number) => {
      const spin = reduced.matches ? 0 : time * 0.00018;
      group.rotation.y += (baseRotation + targetY + spin - group.rotation.y) * 0.045;
      group.rotation.x += (targetX + Math.sin(time * 0.001) * 0.035 - group.rotation.x) * 0.05;
      group.position.y = reduced.matches ? 0 : Math.sin(time * 0.0012) * 0.16;
      rim.rotation.z = time * 0.00042;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    };

    resize();
    window.addEventListener("resize", resize);
    canvas.addEventListener("pointermove", onPointerMove);
    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", onPointerMove);
      renderer.dispose();
      crownGeo.dispose();
      rootGeo.dispose();
    };
  }, []);

  return <canvas className="tooth-canvas" ref={canvasRef} aria-label="Interactive floating 3D tooth model" />;
}
