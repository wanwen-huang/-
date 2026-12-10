import { ChangeEvent, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  Box,
  Camera,
  Check,
  Copy,
  Expand,
  ExternalLink,
  FileJson,
  FileText,
  HelpCircle,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  AERIAL_2026_IMAGE,
  buildChineseAiPrompt,
  LANDMARKS,
} from '../data/guishanData';
import type { ArChecklistState, GroupId, GroupState } from '../types/project';
import { exportGroupsA4Html, exportGroupsJson } from '../utils/exportHelpers';
import { compressImageFile } from '../utils/imageUpload';

interface Step4ArProposalProps {
  group: GroupState;
  allGroups: Record<GroupId, GroupState>;
  isReadOnly: boolean;
  onPatchGroup: (patch: Partial<GroupState>) => void;
  onFieldFocus: (field: string | null) => void;
}

type ArBackdropMode = 'studio' | 'aerial' | 'camera';

function buildParametricProposalModel(group: GroupState): THREE.Group {
  const root = new THREE.Group();
  const isFloating = group.dimensions.dim2Spatial === '半潛式漂浮基座';
  const isElevated = group.dimensions.dim2Spatial === '高腳架空防洪';
  const isTower = group.dimensions.dim2Spatial === '垂直燈塔地標';

  // Plinth / Base
  const baseMat = new THREE.MeshStandardMaterial({
    color: isFloating ? 0x0f2942 : 0x4a5568,
    roughness: 0.78,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.9, 0.25, 6), baseMat);
  base.position.y = 0.125;
  base.receiveShadow = true;
  root.add(base);

  const floorY = isElevated ? 0.78 : isFloating ? 0.45 : 0.25;

  if (isElevated) {
    const stiltMat = new THREE.MeshStandardMaterial({ color: 0x0f2942, metalness: 0.45, roughness: 0.4 });
    [
      [-0.9, -0.6],
      [0.9, -0.6],
      [-0.9, 0.6],
      [0.9, 0.6],
    ].forEach(([sx, sz]) => {
      const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.6, 8), stiltMat);
      stilt.position.set(sx, 0.5, sz);
      stilt.castShadow = true;
      root.add(stilt);
    });
  }

  const bodyMat = new THREE.MeshStandardMaterial({
    color: group.dimensions.dim5Materials.includes('CLT 結構集成材') ? 0xf4a261 : 0xf8fafc,
    roughness: 0.55,
  });

  const bodyHeight = isTower ? 1.95 : 0.78;
  const bodyWidth = isTower ? 0.95 : 2.1;
  const bodyDepth = isTower ? 0.95 : 1.45;
  const body = new THREE.Mesh(new THREE.BoxGeometry(bodyWidth, bodyHeight, bodyDepth), bodyMat);
  body.position.y = floorY + bodyHeight / 2;
  body.castShadow = true;
  root.add(body);

  // Glass facade
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(bodyWidth * 0.85, bodyHeight * 0.55, bodyDepth + 0.03),
    new THREE.MeshStandardMaterial({
      color: 0x2a9d8f,
      roughness: 0.15,
      metalness: 0.2,
      transparent: true,
      opacity: 0.72,
    })
  );
  glass.position.y = floorY + bodyHeight * 0.52;
  root.add(glass);

  // Roof
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x0f2942,
    roughness: 0.45,
    metalness: 0.25,
    flatShading: true,
  });
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(isTower ? 0.85 : 1.55, 0.55, 4),
    roofMat
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = floorY + bodyHeight + 0.275;
  roof.castShadow = true;
  root.add(roof);

  return root;
}

export function Step4ArProposal({
  group,
  allGroups,
  isReadOnly,
  onPatchGroup,
  onFieldFocus,
}: Step4ArProposalProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const customModelGroupRef = useRef<THREE.Group | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const autoRotateRef = useRef(true);
  const modelScaleRef = useRef(1);

  const [backdropMode, setBackdropMode] = useState<ArBackdropMode>('aerial');
  const [autoRotate, setAutoRotate] = useState(true);
  const [modelScale, setModelScale] = useState(1);
  const [showHint, setShowHint] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [copiedTripo, setCopiedTripo] = useState(false);
  const [hasCustomGlb, setHasCustomGlb] = useState(false);
  const [overlay2dActive, setOverlay2dActive] = useState(false);
  const [previewModal, setPreviewModal] = useState<{ title: string; url: string } | null>(null);

  const tripoPrompt = buildChineseAiPrompt(group.dimensions, true);
  const landmark = LANDMARKS[group.selectedLandmark];
  const aerialBackdropUrl = group.uploadedModernPhotoUrl || AERIAL_2026_IMAGE;

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    modelScaleRef.current = modelScale;
    if (customModelGroupRef.current) {
      customModelGroupRef.current.scale.setScalar(modelScale);
    }
  }, [modelScale]);

  // Camera AR stream handler
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (backdropMode === 'camera') {
      setCameraError(null);
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('此瀏覽器不支援實景相機存取，已維持空拍實景疊合。');
        return;
      }
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: 'environment' }, audio: false })
        .then((s) => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
            videoRef.current.play().catch(() => {});
          }
        })
        .catch(() => {
          setCameraError('無法取得相機權限或裝置無攝影機，可改用「空拍實景 AR 疊合」。');
        });
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [backdropMode]);

  // Initialize Three.js Viewport once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 440;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(4.2, 3.2, 4.6);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 0.7, 0);

    const hemi = new THREE.HemisphereLight(0xf3f8fb, 0x0f2942, 0.95);
    const dir = new THREE.DirectionalLight(0xfff1dc, 1.5);
    dir.position.set(5, 8, 4);
    scene.add(hemi, dir);

    const holder = new THREE.Group();
    customModelGroupRef.current = holder;
    holder.add(buildParametricProposalModel(group));
    scene.add(holder);

    const onResize = () => {
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let last = performance.now();
    let disposed = false;

    function tick(now: number) {
      if (disposed) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (autoRotateRef.current && customModelGroupRef.current) {
        customModelGroupRef.current.rotation.y += dt * 0.45;
      }
      controls.update();
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(tick);
    }
    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update parametric model if user has not uploaded a custom GLB
  useEffect(() => {
    if (hasCustomGlb || !customModelGroupRef.current) return;
    const holder = customModelGroupRef.current;
    while (holder.children.length > 0) {
      holder.remove(holder.children[0]);
    }
    holder.add(buildParametricProposalModel(group));
  }, [group.dimensions, hasCustomGlb, group]);

  const handleCutout2dUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly) return;
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 1024,
        preserveAlpha: true,
      });
      onPatchGroup({
        uploadedCutout2dUrl: compressed,
        uploadedCutout2dName: file.name,
        arChecklist: { ...group.arChecklist, removedBgPng: true },
      });
      setOverlay2dActive(true);
    } catch {
      // ignore invalid file
    }
  };

  const handleStructure3dUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly) return;
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, { maxWidth: 1200 });
      onPatchGroup({
        uploadedStructure3dUrl: compressed,
        uploadedStructure3dName: file.name,
        arChecklist: { ...group.arChecklist, importedTripo3D: true },
      });
    } catch {
      // ignore invalid file
    }
  };

  const handleGlbUpload = (e: ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly) return;
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const loader = new GLTFLoader();
    loader.load(
      url,
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        model.position.sub(center);
        model.position.y += (size.y / 2) * (2.2 / maxDim);
        model.scale.setScalar(2.2 / maxDim);

        if (customModelGroupRef.current) {
          while (customModelGroupRef.current.children.length > 0) {
            customModelGroupRef.current.remove(customModelGroupRef.current.children[0]);
          }
          customModelGroupRef.current.add(model);
        }
        setHasCustomGlb(true);
        setOverlay2dActive(false);
        onPatchGroup({
          uploadedGlbName: file.name,
          arChecklist: { ...group.arChecklist, exportedGlbToAr: true },
        });
        URL.revokeObjectURL(url);
      },
      undefined,
      () => {
        URL.revokeObjectURL(url);
      }
    );
  };

  const toggleChecklist = (key: keyof ArChecklistState) => {
    if (isReadOnly) return;
    onPatchGroup({
      arChecklist: {
        ...group.arChecklist,
        [key]: !group.arChecklist[key],
      },
    });
  };

  const copyTripoPrompt = async () => {
    try {
      await navigator.clipboard.writeText(tripoPrompt);
      setCopiedTripo(true);
      setTimeout(() => setCopiedTripo(false), 2000);
    } catch {
      setCopiedTripo(false);
    }
  };

  const handleResetView = () => {
    setModelScale(1);
    setAutoRotate(true);
    setHasCustomGlb(false);
    setOverlay2dActive(false);
    if (!isReadOnly && hasCustomGlb) {
      onPatchGroup({ uploadedGlbName: null });
    }
  };

  const show2dCutoutOnStage = overlay2dActive && Boolean(group.uploadedCutout2dUrl);

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      {/* Main Interactive 3D & AR Canvas (70%+) with Vertical Scroll Track */}
      <div className="lg:col-span-8 lg:h-[calc(100vh-140px)] lg:overflow-y-auto lg:pr-2 gs-scroll-track space-y-4">
        <div className="overflow-hidden rounded-2xl border border-[#0F2942]/18 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0F2942]/12 bg-[#F3F8FB] px-5 py-3">
            <div>
              <span className="text-xs font-semibold text-[#2A9D8F]">
                步驟 4 · 龜山島實景 AR 建築提案舞台
              </span>
              <h2 className="font-display text-lg font-bold text-[#0F2942]">
                {show2dCutoutOnStage
                  ? `2D 去背圖 AR 實景疊合：${group.uploadedCutout2dName}`
                  : group.uploadedGlbName
                  ? `已載入 Tripo 3D 模型：${group.uploadedGlbName}`
                  : `參數化 3D 預覽 — ${landmark.name.split('（')[0]}`}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-lg bg-white p-0.5 border border-[#0F2942]/20 text-xs">
                {[
                  { id: 'studio' as const, label: '純白 3D 檢視' },
                  { id: 'aerial' as const, label: '空拍實景 AR 疊合' },
                  { id: 'camera' as const, label: '相機實景 AR' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setBackdropMode(m.id)}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                      backdropMode === m.id
                        ? 'bg-[#0F2942] text-white'
                        : 'text-[#4A5568] hover:text-[#0F2942]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              {group.uploadedCutout2dUrl && (
                <button
                  type="button"
                  onClick={() => setOverlay2dActive((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                    show2dCutoutOnStage
                      ? 'border-[#F4A261] bg-[#F4A261] text-[#0F2942]'
                      : 'border-[#0F2942]/20 bg-white text-[#0F2942]'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  {show2dCutoutOnStage ? '顯示 3D 模型' : '疊合 2D 去背圖'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setAutoRotate((r) => !r)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#0F2942]/20 bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F2942]"
              >
                {autoRotate ? (
                  <Pause className="h-3.5 w-3.5 text-[#2A9D8F]" />
                ) : (
                  <Play className="h-3.5 w-3.5 text-[#2A9D8F]" />
                )}
                {autoRotate ? '暫停旋轉' : '旋轉'}
              </button>
              <button
                type="button"
                onClick={handleResetView}
                className="rounded-lg border border-[#0F2942]/20 bg-white p-1.5 text-[#0F2942]"
                title="重置模型"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="rounded-lg border border-[#0F2942]/20 bg-white p-1.5 text-[#0F2942]"
                title="操作說明"
              >
                <HelpCircle className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* 3D + AR Viewport */}
          <div
            className={`relative h-[440px] w-full overflow-hidden ${
              backdropMode === 'studio' ? 'bg-white' : 'bg-[#0F2942]'
            }`}
          >
            {backdropMode === 'aerial' && (
              <img
                src={aerialBackdropUrl}
                alt="龜山島實景 AR 底圖"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover opacity-90"
              />
            )}
            {backdropMode === 'camera' && (
              <video
                ref={videoRef}
                playsInline
                muted
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}

            {/* Three.js 3D Stage */}
            <div
              ref={mountRef}
              className={`relative z-10 h-full w-full ${show2dCutoutOnStage ? 'opacity-0 pointer-events-none' : ''}`}
            />

            {/* Optional 2D Transparent PNG Cutout AR Overlay */}
            {show2dCutoutOnStage && group.uploadedCutout2dUrl && (
              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-6">
                <img
                  src={group.uploadedCutout2dUrl}
                  alt={group.uploadedCutout2dName || '2D 去背圖疊合預覽'}
                  style={{ transform: `scale(${modelScale})` }}
                  className="max-h-[82%] max-w-[82%] object-contain drop-shadow-[0_14px_24px_rgba(15,41,66,0.45)] transition-transform duration-150"
                />
              </div>
            )}

            {cameraError && (
              <div className="absolute top-3 left-3 z-20 flex items-center gap-2 rounded-lg bg-[#F4A261]/95 px-3 py-2 text-xs font-semibold text-[#0F2942] shadow">
                <Camera className="h-4 w-4 shrink-0" />
                <span>{cameraError}</span>
              </div>
            )}

            {showHint && (
              <div className="absolute bottom-3 left-3 right-3 z-20 rounded-xl border border-[#0F2942]/15 bg-white/95 p-3.5 text-xs text-[#4A5568] shadow-lg">
                <strong className="text-[#0F2942]">2D 去背與 3D AR 疊合流程：</strong>
                可在右側上傳「2D 去背圖（透明 PNG）」、「3D 架構圖」或「.glb 3D 模型」，並切換空拍底圖或相機實景直接調整建築尺度與角度！
              </div>
            )}
          </div>
        </div>

        {/* 4-Step Visual Pipeline */}
        <div className="grid gap-3 sm:grid-cols-4">
          {[
            { step: '01', title: 'Gemini 生圖', desc: '純白底 45° 等角實體模型' },
            { step: '02', title: '圖片去背', desc: '去除白底存為透明 PNG' },
            { step: '03', title: 'Tripo AI 轉 3D', desc: '生成架構圖與 .glb 3D 檔' },
            { step: '04', title: '實景 AR 疊合', desc: '上傳置入島嶼實景檢視' },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-[#0F2942]/15 bg-white p-3.5"
            >
              <div className="font-mono-nums text-xs font-bold text-[#2A9D8F]">
                {item.step}
              </div>
              <div className="mt-0.5 text-sm font-bold text-[#0F2942]">{item.title}</div>
              <div className="mt-1 text-xs text-[#4A5568]">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Control Panel with Vertical Scroll Track */}
      <aside className="lg:col-span-4 lg:h-[calc(100vh-140px)] lg:overflow-y-auto gs-scroll-track space-y-5 rounded-2xl border border-[#0F2942]/18 bg-white p-5 shadow-sm">
        {/* Upload 2D Cutout & 3D Architecture Diagram & GLB Model */}
        <div className="space-y-3">
          <div>
            <h3 className="text-sm font-bold text-[#0F2942]">上傳 2D 去背圖、3D 架構圖與模型</h3>
            <p className="mt-1 text-xs text-[#4A5568]">
              支援上傳透明去背 PNG、3D 架構圖及 Tripo AI 匯出的 .glb 模型進行實景疊合。
            </p>
          </div>

          {/* 1. Upload 2D Cutout PNG */}
          <div className="rounded-xl border border-[#2A9D8F]/35 bg-[#2A9D8F]/8 p-3 space-y-2">
            <label
              className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#2A9D8F] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#238276] ${
                isReadOnly ? 'pointer-events-none opacity-55' : ''
              }`}
            >
              <Layers className="h-4 w-4" />
              <span>上傳 2D 去背圖</span>
              <input
                type="file"
                accept="image/png,image/*"
                disabled={isReadOnly}
                onChange={handleCutout2dUpload}
                className="hidden"
              />
            </label>
            {group.uploadedCutout2dUrl && (
              <div className="rounded-lg border border-[#0F2942]/15 bg-white p-2 text-[11px]">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="truncate font-semibold text-[#0F2942]">
                    {group.uploadedCutout2dName}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewModal({
                          title: `2D 去背圖 · ${group.uploadedCutout2dName}`,
                          url: group.uploadedCutout2dUrl!,
                        })
                      }
                      className="text-[#2A9D8F] font-semibold hover:underline inline-flex items-center gap-0.5"
                    >
                      <Expand className="h-3 w-3" /> 檢視
                    </button>
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => {
                          setOverlay2dActive(false);
                          onPatchGroup({ uploadedCutout2dUrl: null, uploadedCutout2dName: null });
                        }}
                        className="text-[#4A5568] hover:text-red-700"
                        aria-label="移除 2D 去背圖"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
                <img
                  src={group.uploadedCutout2dUrl}
                  alt={group.uploadedCutout2dName || '2D 去背圖'}
                  className="h-20 w-full rounded bg-[linear-gradient(45deg,#e2e8f0_25%,transparent_25%),linear-gradient(-45deg,#e2e8f0_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e2e8f0_75%),linear-gradient(-45deg,transparent_75%,#e2e8f0_75%)] bg-[length:14px_14px] bg-[position:0_0,0_7px,7px_-7px,-7px_0] object-contain"
                />
              </div>
            )}
          </div>

          {/* 2. Upload 3D Architecture Diagram */}
          <div className="rounded-xl border border-[#0F2942]/18 bg-[#F3F8FB] p-3 space-y-2">
            <label
              className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0F2942] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#193d61] ${
                isReadOnly ? 'pointer-events-none opacity-55' : ''
              }`}
            >
              <Box className="h-4 w-4 text-[#F4A261]" />
              <span>上傳 3D 架構圖</span>
              <input
                type="file"
                accept="image/*"
                disabled={isReadOnly}
                onChange={handleStructure3dUpload}
                className="hidden"
              />
            </label>
            {group.uploadedStructure3dUrl && (
              <div className="rounded-lg border border-[#0F2942]/15 bg-white p-2 text-[11px]">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="truncate font-semibold text-[#0F2942]">
                    {group.uploadedStructure3dName}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewModal({
                          title: `3D 架構圖 · ${group.uploadedStructure3dName}`,
                          url: group.uploadedStructure3dUrl!,
                        })
                      }
                      className="text-[#2A9D8F] font-semibold hover:underline inline-flex items-center gap-0.5"
                    >
                      <Expand className="h-3 w-3" /> 檢視
                    </button>
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() =>
                          onPatchGroup({
                            uploadedStructure3dUrl: null,
                            uploadedStructure3dName: null,
                          })
                        }
                        className="text-[#4A5568] hover:text-red-700"
                        aria-label="移除 3D 架構圖"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
                <img
                  src={group.uploadedStructure3dUrl}
                  alt={group.uploadedStructure3dName || '3D 架構圖'}
                  className="h-24 w-full rounded bg-[#F3F8FB] object-contain"
                />
              </div>
            )}
          </div>

          {/* 3. Upload .glb / .gltf 3D Model */}
          <label
            className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#0F2942]/35 bg-[#F3F8FB] px-4 py-2.5 text-xs font-semibold text-[#0F2942] hover:bg-[#2A9D8F]/10 ${
              isReadOnly ? 'pointer-events-none opacity-55' : ''
            }`}
          >
            <Upload className="h-4 w-4 text-[#2A9D8F]" />
            <span>{group.uploadedGlbName || '上傳 3D 模型（.glb / .gltf）'}</span>
            <input
              type="file"
              accept=".glb,.gltf"
              disabled={isReadOnly}
              onChange={handleGlbUpload}
              className="hidden"
            />
          </label>

          <div className="pt-1">
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-semibold text-[#0F2942]">AR 模型 / 2D 圖層比例尺調整</span>
              <span className="font-mono-nums font-bold text-[#2A9D8F]">
                {modelScale.toFixed(1)}x
              </span>
            </div>
            <input
              type="range"
              min={0.4}
              max={2.2}
              step={0.1}
              value={modelScale}
              onChange={(e) => setModelScale(Number(e.target.value))}
              className="gs-slider w-full"
            />
          </div>
        </div>

        {/* Tripo 3D Prompt Mode */}
        <div className="rounded-xl border border-[#0F2942]/15 bg-[#F3F8FB] p-3.5 space-y-2.5">
          <div className="text-xs font-bold text-[#0F2942]">
            Tripo 3D 建模專用提示詞（自動去雜質強化）
          </div>
          <p className="rounded-lg bg-white p-2.5 text-[11px] leading-relaxed text-[#4A5568] border border-[#0F2942]/12">
            {tripoPrompt}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={copyTripoPrompt}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#0F2942]/25 bg-white px-2.5 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#2A9D8F]/10"
            >
              {copiedTripo ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#2A9D8F]" /> 已複製
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#2A9D8F]" /> 複製專用指令
                </>
              )}
            </button>
            <a
              href="https://www.tripo3d.ai/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#0F2942] px-2.5 py-2 text-xs font-semibold text-white hover:bg-[#193d61]"
            >
              開啟 Tripo AI 工作台
              <ExternalLink className="h-3.5 w-3.5 text-[#F4A261]" />
            </a>
          </div>
        </div>

        {/* 4-Item Interactive Checklist */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-[#0F2942]">
            2D 轉 3D 互動檢核清單（Checklist）
          </div>
          {[
            { key: 'downloadedWhiteBg' as const, label: '1. 從 Gemini 下載純白底圖' },
            { key: 'removedBgPng' as const, label: '2. 圖片去背存為透明 PNG' },
            { key: 'importedTripo3D' as const, label: '3. 匯入 Tripo AI 生成模型' },
            { key: 'exportedGlbToAr' as const, label: '4. 匯出 .glb 檔案置入實景 AR' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#0F2942]/15 px-3 py-2 text-xs hover:bg-[#F3F8FB]"
            >
              <input
                type="checkbox"
                disabled={isReadOnly}
                checked={group.arChecklist[item.key]}
                onChange={() => toggleChecklist(item.key)}
              />
              <span
                className={
                  group.arChecklist[item.key]
                    ? 'font-semibold text-[#2A9D8F] line-through'
                    : 'text-[#0F2942]'
                }
              >
                {item.label}
              </span>
            </label>
          ))}
        </div>

        {/* AR Summary Note */}
        <div>
          <label htmlFor="ar-summary" className="block text-xs font-semibold text-[#0F2942] mb-1.5">
            AR 實景建築提案最終總結
          </label>
          <textarea
            id="ar-summary"
            rows={3}
            disabled={isReadOnly}
            value={group.arProposalSummary}
            onFocus={() => onFieldFocus('arProposalSummary')}
            onBlur={() => onFieldFocus(null)}
            onChange={(e) => onPatchGroup({ arProposalSummary: e.target.value })}
            placeholder="整理貴組實景疊合後的尺度檢討、防風防洪亮點與給龜山島的一句話..."
            className="w-full rounded-lg border border-[#0F2942]/20 bg-white p-2.5 text-xs text-[#0F2942] focus:border-[#2A9D8F] focus:outline-none disabled:bg-[#F3F8FB]"
          />
        </div>

        {/* Direct Export Actions */}
        <div className="grid grid-cols-2 gap-2 border-t border-[#0F2942]/12 pt-4">
          <button
            type="button"
            onClick={() => exportGroupsA4Html(allGroups, group.groupId)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F2942] px-3 py-2 text-xs font-semibold text-white hover:bg-[#193d61]"
          >
            <FileText className="h-3.5 w-3.5 text-[#F4A261]" />
            匯出本組 A4 報告
          </button>
          <button
            type="button"
            onClick={() => exportGroupsJson(allGroups)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#0F2942]/25 bg-white px-3 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#F3F8FB]"
          >
            <FileJson className="h-3.5 w-3.5 text-[#2A9D8F]" />
            全班四組 JSON
          </button>
        </div>
      </aside>

      {/* Inspection Lightbox Modal for 2D Cutout / 3D Architecture Diagram */}
      {previewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2942]/85 p-6">
          <div className="relative max-w-3xl w-full rounded-2xl bg-white p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-bold text-[#0F2942]">{previewModal.title}</span>
              <button
                type="button"
                onClick={() => setPreviewModal(null)}
                className="rounded-lg p-1.5 text-[#4A5568] hover:bg-[#F3F8FB]"
                aria-label="關閉圖資檢視"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={previewModal.url}
              alt={previewModal.title}
              className="max-h-[75vh] w-full rounded-xl object-contain bg-[#F3F8FB]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
