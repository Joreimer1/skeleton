import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import {
  BONES,
  getBoneByMeshName,
  isSkeletalMeshName,
  sanitizeMeshName,
  type BoneEntry,
  type BoneRegion,
} from '../data/bones';

interface SkeletonViewportProps {
  region: BoneRegion | 'all';
  xrayMode: boolean;
  highlightedBoneId: string | null;
  highlightTone: 'target' | 'correct' | 'wrong' | 'mnemonic';
  showHoverTooltip: boolean;
  focusTrigger: number;
  onBoneClick: (meshName: string, bone: BoneEntry | undefined) => void;
}

const BASE_COLOR = new THREE.Color('#e6dccb');
const HOVER_COLOR = new THREE.Color('#60a5fa');
const TARGET_COLOR = new THREE.Color('#f59e0b');
const CORRECT_COLOR = new THREE.Color('#22c55e');
const WRONG_COLOR = new THREE.Color('#ef4444');
const MNEMONIC_COLOR = new THREE.Color('#a855f7');

export function SkeletonViewport({
  region,
  xrayMode,
  highlightedBoneId,
  highlightTone,
  showHoverTooltip,
  focusTrigger,
  onBoneClick,
}: SkeletonViewportProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loadingPct, setLoadingPct] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [hoverInfo, setHoverInfo] = useState<{
    meshName: string;
    bone?: BoneEntry;
    x: number;
    y: number;
  } | null>(null);

  // Refs to share live state with Three.js animation loop & event handlers
  const meshesRef = useRef<THREE.Mesh[]>([]);
  const hoveredMeshRef = useRef<string | null>(null);
  const propsRef = useRef({
    region,
    xrayMode,
    highlightedBoneId,
    highlightTone,
    showHoverTooltip,
    onBoneClick,
  });
  propsRef.current = {
    region,
    xrayMode,
    highlightedBoneId,
    highlightTone,
    showHoverTooltip,
    onBoneClick,
  };

  const cameraAnimRef = useRef<{
    active: boolean;
    targetPos: THREE.Vector3;
    targetLook: THREE.Vector3;
  }>({
    active: false,
    targetPos: new THREE.Vector3(0, 1, 2.5),
    targetLook: new THREE.Vector3(0, 0.9, 0),
  });

  const sceneCenterRef = useRef<{
    center: THREE.Vector3;
    size: THREE.Vector3;
  } | null>(null);

  // Helper to compute camera framing for a set of meshes
  const frameMeshes = (
    targetMeshes: THREE.Mesh[],
    padding = 1.65,
    angleOffset = new THREE.Vector3(0.25, 0.12, 1)
  ) => {
    if (targetMeshes.length === 0) return;
    const box = new THREE.Box3();
    for (const m of targetMeshes) {
      box.expandByObject(m);
    }
    if (box.isEmpty()) return;
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    const maxDim = Math.max(size.x, size.y, size.z, 0.08);
    const dist = maxDim * padding;
    const dir = angleOffset.clone().normalize();
    cameraAnimRef.current = {
      active: true,
      targetLook: center,
      targetPos: center.clone().addScaledVector(dir, dist),
    };
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090d16');

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      0.01,
      50
    );
    camera.position.set(0.3, 1.0, 2.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 0.08;
    controls.maxDistance = 6;
    controls.target.set(0, 0.9, 0);

    // Stop auto-framing if user manually grabs the camera
    const stopCamAnim = () => {
      cameraAnimRef.current.active = false;
    };
    controls.addEventListener('start', stopCamAnim);

    // Studio lighting for bone surface detail
    const hemi = new THREE.HemisphereLight('#f8fafc', '#1e293b', 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fffbeb', 1.4);
    keyLight.position.set(2.5, 4, 3);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#bae6fd', 0.55);
    fillLight.position.set(-3, 2, -2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#fde68a', 0.4);
    rimLight.position.set(0, 3, -3.5);
    scene.add(rimLight);

    // Subtle floor grid
    const grid = new THREE.GridHelper(3, 24, '#1e293b', '#111827');
    scene.add(grid);

    // Load Z-Anatomy GLB
    const base = import.meta.env.BASE_URL;
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(`${base}draco/`);

    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    let disposed = false;

    gltfLoader.load(
      `${base}body.glb`,
      (gltf) => {
        if (disposed) return;
        const root = gltf.scene;
        const skeletalMeshes: THREE.Mesh[] = [];

        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            if (!isSkeletalMeshName(mesh.name)) {
              mesh.visible = false;
              return;
            }
            mesh.material = new THREE.MeshStandardMaterial({
              color: BASE_COLOR.clone(),
              roughness: 0.55,
              metalness: 0.05,
            });
            skeletalMeshes.push(mesh);
          }
        });

        scene.add(root);

        // Normalize skeleton so feet sit at Y=0 and centered at X=0, Z=0
        const box = new THREE.Box3();
        for (const m of skeletalMeshes) box.expandByObject(m);
        const center = new THREE.Vector3();
        const size = new THREE.Vector3();
        box.getCenter(center);
        box.getSize(size);

        root.position.x -= center.x;
        root.position.z -= center.z;
        root.position.y -= box.min.y;
        root.updateMatrixWorld(true);

        meshesRef.current = skeletalMeshes;
        sceneCenterRef.current = {
          center: new THREE.Vector3(0, size.y * 0.5, 0),
          size,
        };

        frameMeshes(skeletalMeshes, 1.55, new THREE.Vector3(0.15, 0.08, 1));
        setLoaded(true);
      },
      (evt) => {
        if (evt.total > 0) {
          setLoadingPct(Math.round((evt.loaded / evt.total) * 100));
        }
      },
      (err) => {
        console.error(err);
        setLoadError('Kunde inte ladda 3D-modellen (/body.glb).');
      }
    );

    // Raycasting for hover & click
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const getHitMesh = (clientX: number, clientY: number): THREE.Mesh | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(meshesRef.current, false);
      const visibleHit = hits.find((h) => h.object.visible);
      return visibleHit ? (visibleHit.object as THREE.Mesh) : null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const hit = getHitMesh(e.clientX, e.clientY);
      hoveredMeshRef.current = hit ? hit.name : null;
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';

      if (hit && propsRef.current.showHoverTooltip) {
        setHoverInfo({
          meshName: hit.name,
          bone: getBoneByMeshName(hit.name),
          x: e.clientX,
          y: e.clientY,
        });
      } else {
        setHoverInfo(null);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - downPos.x;
      const dy = e.clientY - downPos.y;
      if (Math.hypot(dx, dy) > 5) return; // user dragged to rotate
      const hit = getHitMesh(e.clientX, e.clientY);
      if (hit) {
        propsRef.current.onBoneClick(hit.name, getBoneByMeshName(hit.name));
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    // Render loop: update materials & smooth camera transitions
    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);

      if (cameraAnimRef.current.active) {
        camera.position.lerp(cameraAnimRef.current.targetPos, 0.09);
        controls.target.lerp(cameraAnimRef.current.targetLook, 0.09);
        if (
          camera.position.distanceTo(cameraAnimRef.current.targetPos) < 0.005 &&
          controls.target.distanceTo(cameraAnimRef.current.targetLook) < 0.005
        ) {
          cameraAnimRef.current.active = false;
        }
      }

      const {
        xrayMode: xray,
        highlightedBoneId: hiId,
        highlightTone: tone,
      } = propsRef.current;

      const highlightedBone = hiId
        ? BONES.find((b) => b.id === hiId)
        : undefined;
      const highlightedMeshSet = new Set(
        (highlightedBone?.meshNames ?? []).flatMap((n) => [n, sanitizeMeshName(n)])
      );
      const hoveredName = hoveredMeshRef.current;
      const hoveredBone = hoveredName ? getBoneByMeshName(hoveredName) : undefined;
      const hoveredMeshSet = new Set(
        hoveredBone
          ? hoveredBone.meshNames.flatMap((n) => [n, sanitizeMeshName(n)])
          : hoveredName
            ? [hoveredName]
            : []
      );

      for (const mesh of meshesRef.current) {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        const isHighlighted = highlightedMeshSet.has(mesh.name);
        const isHovered = hoveredMeshSet.has(mesh.name);

        if (isHighlighted) {
          const c =
            tone === 'correct'
              ? CORRECT_COLOR
              : tone === 'wrong'
                ? WRONG_COLOR
                : tone === 'mnemonic'
                  ? MNEMONIC_COLOR
                  : TARGET_COLOR;
          mat.color.copy(c);
          mat.emissive.copy(c);
          mat.emissiveIntensity = 0.35;
          mat.transparent = false;
          mat.opacity = 1;
          mat.depthWrite = true;
        } else if (isHovered) {
          mat.color.copy(HOVER_COLOR);
          mat.emissive.copy(HOVER_COLOR);
          mat.emissiveIntensity = 0.25;
          mat.transparent = false;
          mat.opacity = 1;
          mat.depthWrite = true;
        } else {
          mat.color.copy(BASE_COLOR);
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity = 0;
          if (xray) {
            mat.transparent = true;
            mat.opacity = 0.14;
            mat.depthWrite = false;
          } else {
            mat.transparent = false;
            mat.opacity = 1;
            mat.depthWrite = true;
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', stopCamAnim);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      dracoLoader.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Re-frame camera when region or focusTrigger changes
  useEffect(() => {
    if (!loaded || meshesRef.current.length === 0) return;

    if (region === 'all') {
      frameMeshes(meshesRef.current, 1.55, new THREE.Vector3(0.15, 0.08, 1));
      return;
    }

    const regionMeshesNames = new Set(
      BONES.filter((b) => b.region === region).flatMap((b) =>
        b.meshNames.flatMap((n) => [n, sanitizeMeshName(n)])
      )
    );
    // Focus on one side (x >= 0) when hand/foot so camera zooms tightly on ONE hand/foot
    let targetMeshes = meshesRef.current.filter((m) =>
      regionMeshesNames.has(m.name)
    );
    if (region === 'hand' || region === 'foot') {
      const oneSide = targetMeshes.filter((m) => {
        const b = new THREE.Box3().setFromObject(m);
        const c = new THREE.Vector3();
        b.getCenter(c);
        return c.x >= 0;
      });
      if (oneSide.length > 0) targetMeshes = oneSide;
    }

    const angle =
      region === 'hand'
        ? new THREE.Vector3(0.5, 0.3, 0.8)
        : region === 'foot'
          ? new THREE.Vector3(0.6, 0.5, 0.7)
          : new THREE.Vector3(0.2, 0.15, 1);

    frameMeshes(targetMeshes, region === 'hand' || region === 'foot' ? 2.4 : 1.7, angle);
  }, [region, focusTrigger, loaded]);

  return (
    <div ref={containerRef} className="relative h-full w-full select-none">
      {!loaded && !loadError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-sm">
          <div className="mb-3 h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
          <p className="text-sm font-medium text-slate-200">
            Laddar Z-Anatomy 3D-skelett... {loadingPct > 0 ? `${loadingPct}%` : ''}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            CC BY-SA 4.0 · Över 350 anatomiska meshes
          </p>
        </div>
      )}

      {loadError && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950 p-6 text-center text-red-400">
          {loadError}
        </div>
      )}

      {hoverInfo && showHoverTooltip && (
        <div
          className="pointer-events-none fixed z-30 rounded-lg border border-slate-700 bg-slate-900/95 px-3 py-1.5 text-xs shadow-xl backdrop-blur"
          style={{ left: hoverInfo.x + 14, top: hoverInfo.y + 14 }}
        >
          {hoverInfo.bone ? (
            <>
              <div className="font-semibold text-amber-300">
                {hoverInfo.bone.latin}
              </div>
              <div className="text-slate-300">{hoverInfo.bone.swedish}</div>
            </>
          ) : (
            <div className="text-slate-300">{hoverInfo.meshName}</div>
          )}
        </div>
      )}
    </div>
  );
}
