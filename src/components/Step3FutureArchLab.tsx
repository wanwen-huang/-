import { ChangeEvent, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Expand,
  ExternalLink,
  HelpCircle,
  ImagePlus,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  buildChineseAiPrompt,
  DIM2_SPATIAL_OPTIONS,
  DIM3_FORM_OPTIONS,
  DIM4_OLDNEW_OPTIONS,
  DIM5_MATERIAL_OPTIONS,
  DIM6_IMAGERY_OPTIONS,
  evaluateTriPartyGovernance,
  LANDMARK_LIST,
  LANDMARKS,
} from '../data/guishanData';
import type { GroupState, LandmarkId } from '../types/project';
import { compressImageFile } from '../utils/imageUpload';

interface Step3FutureArchLabProps {
  group: GroupState;
  isReadOnly: boolean;
  onPatchGroup: (patch: Partial<GroupState>) => void;
}

export function Step3FutureArchLab({
  group,
  isReadOnly,
  onPatchGroup,
}: Step3FutureArchLabProps) {
  const [panelTab, setPanelTab] = useState<'heritage' | 'future'>('future');
  const [simPlaying, setSimPlaying] = useState(true);
  const [showHint, setShowHint] = useState(false);
  const [copied, setCopied] = useState(false);
  const [aiPreviewOpen, setAiPreviewOpen] = useState(false);

  const verdict = evaluateTriPartyGovernance(group);
  const promptText = buildChineseAiPrompt(group.dimensions, group.tripoPromptMode);
  const isNight = group.dimensions.dim6Imagery === '夜航低干擾守護模式';
  const currentLandmark = LANDMARKS[group.dimensions.dim1Env];

  const updateDimensions = (patch: Partial<GroupState['dimensions']>) => {
    if (isReadOnly) return;
    onPatchGroup({
      dimensions: { ...group.dimensions, ...patch },
      ...(patch.dim1Env ? { selectedLandmark: patch.dim1Env } : {}),
    });
  };

  const toggleMaterial = (mat: string) => {
    if (isReadOnly) return;
    const current = group.dimensions.dim5Materials;
    if (current.includes(mat)) {
      updateDimensions({ dim5Materials: current.filter((m) => m !== mat) });
    } else if (current.length < 3) {
      updateDimensions({ dim5Materials: [...current, mat] });
    }
  };

  const updateFutureLab = (patch: Partial<GroupState['futureLab']>) => {
    if (isReadOnly) return;
    onPatchGroup({
      futureLab: { ...group.futureLab, ...patch },
    });
  };

  const handleAiImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly) return;
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, { maxWidth: 1024 });
      onPatchGroup({
        uploadedAiImageUrl: compressed,
        uploadedAiImageName: file.name,
        arChecklist: { ...group.arChecklist, downloadedWhiteBg: true },
      });
    } catch {
      // ignore invalid image
    }
  };

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const resetSimulation = () => {
    setSimPlaying(true);
    setShowHint(false);
    if (!isReadOnly) {
      updateFutureLab({ windSpeedLevel: 10, tideHeightMeters: 2.2, populationCapacity: 150 });
    }
  };

  // Dynamic massing geometry parameters for left 55% Terrain & Section SVG
  const moduleCount = Math.max(1, Math.min(6, Math.round(group.futureLab.populationCapacity / 85)));
  const isElevated =
    group.dimensions.dim2Spatial === '高腳架空防洪' ||
    group.futureLab.structureType === 'elevated_wave';
  const isFloating =
    group.dimensions.dim2Spatial === '半潛式漂浮基座' ||
    group.futureLab.structureType === 'modular_floating';
  const isTower = group.dimensions.dim2Spatial === '垂直燈塔地標';
  const tideOffsetY = (group.futureLab.tideHeightMeters - 1.5) * 14;
  const baseElevationY = isFloating ? 254 - tideOffsetY : isElevated ? 214 : 258;

  return (
    <div className="flex flex-col gap-6 lg:flex-row items-start">
      {/* Left 55%: Dynamic Terrain Plan & Cross-Section Visualizer with Vertical Scroll Track */}
      <div className="w-full lg:w-[55%] lg:h-[calc(100vh-140px)] lg:overflow-y-auto lg:pr-2 gs-scroll-track space-y-4">
        <div className="overflow-hidden rounded-2xl border border-[#0F2942]/18 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0F2942]/12 bg-[#F3F8FB] px-5 py-3">
            <div>
              <span className="text-xs font-semibold text-[#2A9D8F]">
                步驟 3 · 新建築實驗室動態地形與剖面視覺區
              </span>
              <h2 className="font-display text-lg font-bold text-[#0F2942]">
                {currentLandmark.name} — {group.dimensions.dim2Spatial}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isReadOnly}
                onClick={() =>
                  updateDimensions({
                    dim6Imagery: isNight ? '日間生態共生模式' : '夜航低干擾守護模式',
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F2942]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#0F2942] hover:bg-[#F3F8FB] disabled:opacity-60"
              >
                {isNight ? (
                  <>
                    <Moon className="h-3.5 w-3.5 text-[#0F2942]" /> 夜航模式
                  </>
                ) : (
                  <>
                    <Sun className="h-3.5 w-3.5 text-[#F4A261]" /> 日間模式
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setSimPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F2942]/20 bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F2942]"
              >
                {simPlaying ? (
                  <Pause className="h-3.5 w-3.5 text-[#2A9D8F]" />
                ) : (
                  <Play className="h-3.5 w-3.5 text-[#2A9D8F]" />
                )}
                {simPlaying ? '暫停' : '播放'}
              </button>
              <button
                type="button"
                onClick={resetSimulation}
                className="rounded-lg border border-[#0F2942]/20 bg-white p-1.5 text-[#0F2942] hover:bg-[#F3F8FB]"
                title="重置環境參數"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="rounded-lg border border-[#0F2942]/20 bg-white p-1.5 text-[#0F2942] hover:bg-[#F3F8FB]"
                title="顯示操作提示"
              >
                <HelpCircle className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Dynamic Section & Site Plan SVG */}
          <div className="relative">
            <svg viewBox="0 0 720 430" className="w-full h-auto block">
              <defs>
                <linearGradient id="skySection" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={isNight ? '#0F2942' : '#F3F8FB'} />
                  <stop offset="100%" stopColor={isNight ? '#1D3E5E' : '#DCECF4'} />
                </linearGradient>
                <pattern id="secBlueprintGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path
                    d="M 24 0 L 0 0 0 24"
                    fill="none"
                    stroke={isNight ? '#2A9D8F' : '#0F2942'}
                    strokeOpacity={isNight ? '0.16' : '0.06'}
                    strokeWidth="1"
                  />
                </pattern>
              </defs>

              <rect width="720" height="430" fill="url(#skySection)" />
              <rect width="720" height="430" fill="url(#secBlueprintGrid)" />

              {/* Sun or Crescent Moon */}
              {isNight ? (
                <g transform="translate(610,72)">
                  <circle cx="0" cy="0" r="24" fill="#F4A261" opacity="0.92" />
                  <circle cx="9" cy="-5" r="20" fill="#0F2942" />
                </g>
              ) : (
                <circle cx="610" cy="72" r="28" fill="#F4A261" opacity="0.92" />
              )}

              {/* Canopy Height Line Limit (樹冠線參考) */}
              <line
                x1="40"
                y1="158"
                x2="680"
                y2="158"
                stroke={isNight ? '#F4A261' : '#0F2942'}
                strokeOpacity="0.65"
                strokeWidth="1.3"
                strokeDasharray="6 6"
              />
              <text
                x="48"
                y="151"
                fontSize="11"
                fontWeight="700"
                fill={isNight ? '#F3F8FB' : '#0F2942'}
              >
                樹冠限高參考線（微氣候通風基準）
              </text>

              {/* Dynamic Northeast Monsoon Wind Streamlines */}
              <g opacity={simPlaying ? 0.82 : 0.35}>
                {[95, 130, 175].map((yPos, idx) => (
                  <path
                    key={yPos}
                    d={`M 690 ${yPos} Q 520 ${yPos - 18} 370 ${yPos + 10} T 40 ${yPos + 24}`}
                    fill="none"
                    stroke={isNight ? '#2A9D8F' : '#0F2942'}
                    strokeOpacity={isNight ? 0.9 : 0.45}
                    strokeWidth={group.futureLab.windSpeedLevel >= 12 ? 3 : 2}
                    strokeDasharray="14 10"
                  >
                    {simPlaying && (
                      <animate
                        attributeName="stroke-dashoffset"
                        from="0"
                        to="-48"
                        dur={`${Math.max(0.55, 2.4 - group.futureLab.windSpeedLevel * 0.12)}s`}
                        begin={`${idx * 0.2}s`}
                        repeatCount="indefinite"
                      />
                    )}
                  </path>
                ))}
                <text
                  x="530"
                  y="112"
                  fontSize="11.5"
                  fontWeight="700"
                  fill={isNight ? '#F4A261' : '#0F2942'}
                >
                  東北季風 {group.futureLab.windSpeedLevel} 級 ↙
                </text>
              </g>

              {/* Volcanic Island Terrain Cross-Section */}
              <path
                d="M0 320 L130 230 L260 285 L520 285 L620 335 L720 350 L720 430 L0 430 Z"
                fill={isNight ? '#253342' : '#4A5568'}
              />
              {/* Historic Stone Wall / Ruins Base */}
              {(group.dimensions.dim4OldNew === '老石牆作為防風屏障' ||
                group.dimensions.dim4OldNew === '架空跨越保留遺址') && (
                <g transform="translate(265, 250)">
                  <rect x="0" y="0" width="220" height="35" fill="#4A5568" stroke="#F4A261" strokeWidth="1.5" rx="3" />
                  <line x1="0" y1="12" x2="220" y2="12" stroke="#F3F8FB" strokeOpacity="0.4" strokeWidth="1.2" />
                  <line x1="0" y1="24" x2="220" y2="24" stroke="#F3F8FB" strokeOpacity="0.4" strokeWidth="1.2" />
                  <text x="110" y="23" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
                    保留歷史遺址與老石牆地基
                  </text>
                </g>
              )}

              {/* Tide / Wave Water Level */}
              <path
                d={`M0 ${305 - tideOffsetY} Q180 ${295 - tideOffsetY} 360 ${306 - tideOffsetY} T720 ${
                  300 - tideOffsetY
                } L720 430 L0 430 Z`}
                fill="#2A9D8F"
                opacity="0.72"
              />
              <text
                x="565"
                y={324 - tideOffsetY}
                fontSize="11"
                fontWeight="700"
                fill="#FFFFFF"
              >
                模擬潮位 {group.futureLab.tideHeightMeters.toFixed(1)}m
              </text>

              {/* Parametric Architectural Massing (Responds Live to Selections!) */}
              <g transform={`translate(250, ${baseElevationY})`}>
                {/* Stilts / Floating Pontoons */}
                {isElevated && (
                  <g stroke="#0F2942" strokeWidth="5">
                    <line x1="25" y1="30" x2="25" y2="75" />
                    <line x1="90" y1="30" x2="90" y2="75" />
                    <line x1="155" y1="30" x2="155" y2="75" />
                    <line x1="220" y1="30" x2="220" y2="75" />
                  </g>
                )}
                {isFloating && (
                  <rect
                    x="10"
                    y="30"
                    width="230"
                    height="16"
                    rx="8"
                    fill="#0F2942"
                    stroke="#F4A261"
                    strokeWidth="2"
                  />
                )}

                {/* Modular Cluster Units (Population 50~500) */}
                {Array.from({ length: moduleCount }).map((_, idx) => {
                  const mx = idx * 38 + 14;
                  const mh = isTower ? 78 : 38;
                  const my = isTower ? -44 : 0;
                  return (
                    <g key={idx}>
                      <rect
                        x={mx}
                        y={my}
                        width="32"
                        height={mh}
                        rx="4"
                        fill={
                          group.dimensions.dim5Materials.includes('在地安山岩與咕咾石')
                            ? '#718096'
                            : '#F8FAFC'
                        }
                        stroke="#0F2942"
                        strokeWidth="1.5"
                      />
                      {/* Anti-Salt Louvers */}
                      {group.futureLab.antiSaltLouvers && (
                        <g stroke="#2A9D8F" strokeWidth="1.4">
                          <line x1={mx + 5} y1={my + 10} x2={mx + 27} y2={my + 10} />
                          <line x1={mx + 5} y1={my + 17} x2={mx + 27} y2={my + 17} />
                          <line x1={mx + 5} y1={my + 24} x2={mx + 27} y2={my + 24} />
                        </g>
                      )}
                      {/* Bird-Safe Low-Reflectance Warm Interior Glow at Night */}
                      {isNight && (
                        <rect
                          x={mx + 8}
                          y={my + 8}
                          width="16"
                          height="12"
                          rx="2"
                          fill="#F4A261"
                          opacity={
                            group.dimensions.dim5Materials.includes('低反射防鳥撞玻璃')
                              ? 0.55
                              : 0.95
                          }
                        />
                      )}
                    </g>
                  );
                })}

                {/* Dynamic Roof Form (Dim 3) */}
                {group.dimensions.dim3Form === '流線型抗風曲面屋頂' && (
                  <path
                    d="M 4 2 Q 125 -34 246 2 L 246 8 L 4 8 Z"
                    fill="#0F2942"
                  />
                )}
                {group.dimensions.dim3Form === '模組化穿透格柵' && (
                  <g fill="#0F2942">
                    <rect x="8" y="-8" width="234" height="10" rx="2" />
                    <line x1="25" y1="-8" x2="25" y2="2" stroke="#2A9D8F" strokeWidth="3" />
                    <line x1="75" y1="-8" x2="75" y2="2" stroke="#2A9D8F" strokeWidth="3" />
                    <line x1="125" y1="-8" x2="125" y2="2" stroke="#2A9D8F" strokeWidth="3" />
                    <line x1="175" y1="-8" x2="175" y2="2" stroke="#2A9D8F" strokeWidth="3" />
                  </g>
                )}
                {group.dimensions.dim3Form === '折板幾何採光天井' && (
                  <polygon
                    points="8,2 58,-22 105,2 155,-22 205,2 246,-14 246,4 8,4"
                    fill="#0F2942"
                  />
                )}
                {group.dimensions.dim3Form === '傳統斜屋頂現代轉譯' && (
                  <polygon points="4,2 125,-28 246,2" fill="#F4A261" stroke="#0F2942" strokeWidth="1.5" />
                )}

                {/* Sustainable Modules Visuals */}
                {group.futureLab.waveWindMicrogrid && (
                  <g transform="translate(262, -26)">
                    <line x1="0" y1="0" x2="0" y2="56" stroke="#4A5568" strokeWidth="3" />
                    <circle cx="0" cy="0" r="4" fill="#F4A261" />
                    <g>
                      <line x1="0" y1="0" x2="0" y2="-18" stroke="#FFFFFF" strokeWidth="2.5" />
                      <line x1="0" y1="0" x2="15" y2="10" stroke="#FFFFFF" strokeWidth="2.5" />
                      <line x1="0" y1="0" x2="-15" y2="10" stroke="#FFFFFF" strokeWidth="2.5" />
                      {simPlaying && (
                        <animateTransform
                          attributeName="transform"
                          type="rotate"
                          from="0 0 0"
                          to="360 0 0"
                          dur="2s"
                          repeatCount="indefinite"
                        />
                      )}
                    </g>
                  </g>
                )}
              </g>

              {showHint && (
                <foreignObject x="28" y="346" width="664" height="68">
                  <div className="rounded-xl bg-white/95 p-3 text-xs text-[#4A5568] shadow border border-[#0F2942]/15">
                    調整右側「六大建築維度」與「未來實驗室滑桿」，畫布會即時重繪高腳／漂浮基座、屋頂幾何、人口模組與風浪壓力，並可於右下角上傳 AI 生圖概念圖！
                  </div>
                </foreignObject>
              )}
            </svg>
          </div>
        </div>

        {/* Live Metrics Readout Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-[#0F2942]/15 bg-white p-3.5">
            <div className="text-xs text-[#4A5568]">文化保存度</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-mono-nums text-xl font-bold text-[#0F2942]">
                {verdict.culturalScore}
              </span>
              <span
                className={`text-xs font-semibold ${
                  verdict.culturalScore >= 80 ? 'text-[#2A9D8F]' : 'text-[#B45309]'
                }`}
              >
                {verdict.culturalScore >= 80 ? '達標安全' : '需強化'}
              </span>
            </div>
          </div>
          <div className="rounded-xl border border-[#0F2942]/15 bg-white p-3.5">
            <div className="text-xs text-[#4A5568]">生態友善度</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-mono-nums text-xl font-bold text-[#0F2942]">
                {verdict.ecologicalScore}
              </span>
              <span
                className={`text-xs font-semibold ${
                  verdict.ecologicalScore >= 80 ? 'text-[#2A9D8F]' : 'text-[#B45309]'
                }`}
              >
                {verdict.ecologicalScore >= 80 ? '達標安全' : '需強化'}
              </span>
            </div>
          </div>
          <div className="rounded-xl border border-[#0F2942]/15 bg-white p-3.5">
            <div className="text-xs text-[#4A5568]">結構安全指數</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-mono-nums text-xl font-bold text-[#0F2942]">
                {verdict.structuralScore}
              </span>
              <span
                className={`text-xs font-semibold ${
                  verdict.structuralScore >= 80 ? 'text-[#2A9D8F]' : 'text-red-700'
                }`}
              >
                {verdict.structuralScore >= 80 ? '綠燈安全' : '風險警告'}
              </span>
            </div>
          </div>
          <div className="rounded-xl border border-[#0F2942]/15 bg-white p-3.5">
            <div className="text-xs text-[#4A5568]">能源自給率</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-mono-nums text-xl font-bold text-[#2A9D8F]">
                {verdict.energySelfSufficiency}%
              </span>
              <span className="text-xs text-[#4A5568]">微電網</span>
            </div>
          </div>
        </div>

        {/* Tri-Party AI Governance Dashboard */}
        <div className="rounded-2xl border border-[#0F2942]/18 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0F2942]">
              AI 三方治理評核儀表板（80 分以上綠燈達標）
            </h3>
            <span
              className={`inline-flex items-center gap-1 text-xs font-bold ${
                verdict.overallPass ? 'text-[#2A9D8F]' : 'text-[#B45309]'
              }`}
            >
              {verdict.overallPass ? (
                <>
                  <CheckCircle2 className="h-4 w-4" /> 三方共同核可
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4" /> 仍有治理待改善項
                </>
              )}
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {[
              {
                title: '🏛️ 文化記憶守護者',
                score: verdict.culturalScore,
                warnings: verdict.culturalWarnings,
                okMsg: '妥善保存龜山島百年遺址與先民防風智慧。',
              },
              {
                title: '🌿 海洋生態保育員',
                score: verdict.ecologicalScore,
                warnings: verdict.ecologicalWarnings,
                okMsg: '符合護鳥低光害與海流演替生態永續原則。',
              },
              {
                title: '🛡️ 結構防災工程師',
                score: verdict.structuralScore,
                warnings: verdict.structuralWarnings,
                okMsg: '抗風耐鹽與防洪構造足以抵禦東北季風。',
              },
            ].map((item) => {
              const pass = item.score >= 80;
              return (
                <div
                  key={item.title}
                  className={`rounded-xl border p-3.5 text-xs ${
                    pass
                      ? 'border-[#2A9D8F]/35 bg-[#2A9D8F]/8'
                      : 'border-[#F4A261] bg-[#F4A261]/14'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-[#0F2942]">
                    <span>{item.title}</span>
                    <span className="font-mono-nums">{item.score} 分</span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[#4A5568]">
                    {item.warnings.length > 0 ? item.warnings.join(' ') : item.okMsg}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right 45%: Dual-Tab Controls + Six Dimensions + Prompt Assembler with Vertical Scroll Track */}
      <aside className="w-full lg:w-[45%] lg:h-[calc(100vh-140px)] lg:overflow-y-auto gs-scroll-track space-y-5 rounded-2xl border border-[#0F2942]/18 bg-white p-5 shadow-sm">
        {/* Dual-Mode Tabs */}
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F3F8FB] p-1 border border-[#0F2942]/10">
          <button
            type="button"
            onClick={() => setPanelTab('heritage')}
            className={`rounded-lg py-2 text-xs font-bold transition-colors ${
              panelTab === 'heritage'
                ? 'bg-[#0F2942] text-white shadow-sm'
                : 'text-[#4A5568] hover:text-[#0F2942]'
            }`}
          >
            分頁 A【重返聚落】
          </button>
          <button
            type="button"
            onClick={() => setPanelTab('future')}
            className={`rounded-lg py-2 text-xs font-bold transition-colors ${
              panelTab === 'future'
                ? 'bg-[#0F2942] text-white shadow-sm'
                : 'text-[#4A5568] hover:text-[#0F2942]'
            }`}
          >
            分頁 B【未來實驗室】
          </button>
        </div>

        {panelTab === 'heritage' ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#0F2942]/15 bg-[#F3F8FB] p-4 text-xs leading-relaxed text-[#4A5568]">
              <div className="font-bold text-[#0F2942]">
                目前探索基地：{currentLandmark.name}
              </div>
              <p className="mt-1.5">{currentLandmark.culturalContext}</p>
              <p className="mt-2 font-semibold text-[#2A9D8F]">
                設計關鍵字：{currentLandmark.designKeywords.join(' · ')}
              </p>
            </div>

            <div>
              <div className="mb-1.5 text-xs font-bold text-[#0F2942]">
                維度 1｜切換地標與自然環境
              </div>
              <div className="grid grid-cols-2 gap-2">
                {LANDMARK_LIST.map((lm) => (
                  <button
                    key={lm.id}
                    type="button"
                    disabled={isReadOnly}
                    onClick={() => updateDimensions({ dim1Env: lm.id as LandmarkId })}
                    className={`rounded-lg border p-2.5 text-left text-xs font-medium ${
                      group.dimensions.dim1Env === lm.id
                        ? 'border-[#2A9D8F] bg-[#2A9D8F]/14 text-[#0F2942]'
                        : 'border-[#0F2942]/15 text-[#4A5568]'
                    }`}
                  >
                    {lm.name.split('（')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-xs font-bold text-[#0F2942]">
                維度 4｜新舊建築關係（文史保存策略）
              </div>
              <div className="space-y-1.5">
                {DIM4_OLDNEW_OPTIONS.map((opt) => (
                  <label
                    key={opt}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#0F2942]/15 px-3 py-2 text-xs hover:bg-[#F3F8FB]"
                  >
                    <input
                      type="radio"
                      name="dim4-heritage"
                      disabled={isReadOnly}
                      checked={group.dimensions.dim4OldNew === opt}
                      onChange={() => updateDimensions({ dim4OldNew: opt })}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Dim 1 */}
            <div>
              <div className="mb-1.5 text-xs font-bold text-[#0F2942]">
                維度 1｜自然環境（單選）
              </div>
              <div className="grid grid-cols-2 gap-2">
                {LANDMARK_LIST.map((lm) => (
                  <button
                    key={lm.id}
                    type="button"
                    disabled={isReadOnly}
                    onClick={() => updateDimensions({ dim1Env: lm.id })}
                    className={`rounded-lg border px-3 py-2 text-left text-xs font-medium ${
                      group.dimensions.dim1Env === lm.id
                        ? 'border-[#2A9D8F] bg-[#2A9D8F]/14 text-[#0F2942]'
                        : 'border-[#0F2942]/15 bg-white text-[#4A5568]'
                    }`}
                  >
                    {lm.name.split('（')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Dim 2 */}
            <div>
              <div className="mb-1.5 text-xs font-bold text-[#0F2942]">
                維度 2｜空間探索（單選）
              </div>
              <div className="grid grid-cols-2 gap-2">
                {DIM2_SPATIAL_OPTIONS.map((opt) => (
                  <label
                    key={opt}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-xs ${
                      group.dimensions.dim2Spatial === opt
                        ? 'border-[#2A9D8F] bg-[#2A9D8F]/12 font-semibold text-[#0F2942]'
                        : 'border-[#0F2942]/15 text-[#4A5568]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="dim2"
                      disabled={isReadOnly}
                      checked={group.dimensions.dim2Spatial === opt}
                      onChange={() => updateDimensions({ dim2Spatial: opt })}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Dim 3 */}
            <div>
              <div className="mb-1.5 text-xs font-bold text-[#0F2942]">
                維度 3｜建築形式（單選）
              </div>
              <div className="grid grid-cols-2 gap-2">
                {DIM3_FORM_OPTIONS.map((opt) => (
                  <label
                    key={opt}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-xs ${
                      group.dimensions.dim3Form === opt
                        ? 'border-[#2A9D8F] bg-[#2A9D8F]/12 font-semibold text-[#0F2942]'
                        : 'border-[#0F2942]/15 text-[#4A5568]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="dim3"
                      disabled={isReadOnly}
                      checked={group.dimensions.dim3Form === opt}
                      onChange={() => updateDimensions({ dim3Form: opt })}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Dim 4 */}
            <div>
              <div className="mb-1.5 text-xs font-bold text-[#0F2942]">
                維度 4｜新舊建築關係（單選）
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {DIM4_OLDNEW_OPTIONS.map((opt) => (
                  <label
                    key={opt}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                      group.dimensions.dim4OldNew === opt
                        ? 'border-[#2A9D8F] bg-[#2A9D8F]/12 font-semibold text-[#0F2942]'
                        : 'border-[#0F2942]/15 text-[#4A5568]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="dim4"
                      disabled={isReadOnly}
                      checked={group.dimensions.dim4OldNew === opt}
                      onChange={() => updateDimensions({ dim4OldNew: opt })}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Dim 5: Max 3 Checkboxes */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-[#0F2942]">
                <span>維度 5｜建築材料（複選，上限 3 項）</span>
                <span className="font-mono-nums text-[#2A9D8F]">
                  {group.dimensions.dim5Materials.length} / 3
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {DIM5_MATERIAL_OPTIONS.map((mat) => {
                  const checked = group.dimensions.dim5Materials.includes(mat);
                  const locked = !checked && group.dimensions.dim5Materials.length >= 3;
                  return (
                    <label
                      key={mat}
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs ${
                        checked
                          ? 'border-[#2A9D8F] bg-[#2A9D8F]/12 font-semibold text-[#0F2942]'
                          : locked
                          ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                          : 'border-[#0F2942]/15 text-[#4A5568] cursor-pointer'
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={isReadOnly || locked}
                        checked={checked}
                        onChange={() => toggleMaterial(mat)}
                      />
                      <span>{mat}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Dim 6 */}
            <div>
              <div className="mb-1.5 text-xs font-bold text-[#0F2942]">
                維度 6｜建築意象（單選）
              </div>
              <div className="grid grid-cols-2 gap-2">
                {DIM6_IMAGERY_OPTIONS.map((opt) => (
                  <label
                    key={opt}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-xs ${
                      group.dimensions.dim6Imagery === opt
                        ? 'border-[#2A9D8F] bg-[#2A9D8F]/12 font-semibold text-[#0F2942]'
                        : 'border-[#0F2942]/15 text-[#4A5568]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="dim6"
                      disabled={isReadOnly}
                      checked={group.dimensions.dim6Imagery === opt}
                      onChange={() => updateDimensions({ dim6Imagery: opt })}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Future Lab Structure & Climate Sliders */}
            <div className="space-y-3 rounded-xl border border-[#0F2942]/15 bg-[#F3F8FB] p-4">
              <div className="text-xs font-bold text-[#0F2942]">
                未來建築結構形式與環境模擬參數
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'traditional_stone' as const, label: '傳統防風石屋' },
                  { id: 'elevated_wave' as const, label: '現代架高抗浪屋' },
                  { id: 'modular_floating' as const, label: '模組化漂浮聚落' },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    disabled={isReadOnly}
                    onClick={() => updateFutureLab({ structureType: st.id })}
                    className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold ${
                      group.futureLab.structureType === st.id
                        ? 'border-[#0F2942] bg-[#0F2942] text-white'
                        : 'border-[#0F2942]/15 bg-white text-[#4A5568]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 text-xs text-[#0F2942]">
                {[
                  { key: 'antiSaltLouvers' as const, label: '啟用「抗鹽害防風百葉」' },
                  { key: 'rainwaterDesalination' as const, label: '啟用「雨水回收與海水淡化屋頂」' },
                  { key: 'waveWindMicrogrid' as const, label: '啟用「波浪能／風力微電網」' },
                ].map((sw) => (
                  <label key={sw.key} className="flex items-center justify-between">
                    <span>{sw.label}</span>
                    <input
                      type="checkbox"
                      disabled={isReadOnly}
                      checked={group.futureLab[sw.key]}
                      onChange={(e) => updateFutureLab({ [sw.key]: e.target.checked })}
                    />
                  </label>
                ))}
              </div>

              <div className="space-y-2.5 pt-1 text-[#0F2942]">
                <div>
                  <div className="flex justify-between text-xs">
                    <span>聚落人口容量</span>
                    <span className="font-mono-nums font-bold text-[#2A9D8F]">
                      {group.futureLab.populationCapacity} 人
                    </span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={500}
                    step={10}
                    disabled={isReadOnly}
                    value={group.futureLab.populationCapacity}
                    onChange={(e) =>
                      updateFutureLab({ populationCapacity: Number(e.target.value) })
                    }
                    className="gs-slider w-full"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs">
                    <span>東北季風風速</span>
                    <span className="font-mono-nums font-bold text-[#2A9D8F]">
                      {group.futureLab.windSpeedLevel} 級
                    </span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={15}
                    step={1}
                    disabled={isReadOnly}
                    value={group.futureLab.windSpeedLevel}
                    onChange={(e) =>
                      updateFutureLab({ windSpeedLevel: Number(e.target.value) })
                    }
                    className="gs-slider w-full"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs">
                    <span>暴潮潮位高度</span>
                    <span className="font-mono-nums font-bold text-[#2A9D8F]">
                      {group.futureLab.tideHeightMeters.toFixed(1)} m
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={4.5}
                    step={0.1}
                    disabled={isReadOnly}
                    value={group.futureLab.tideHeightMeters}
                    onChange={(e) =>
                      updateFutureLab({ tideHeightMeters: Number(e.target.value) })
                    }
                    className="gs-slider w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Live Chinese AI Prompt Assembler + AI Generated Image Upload */}
        <div className="rounded-xl border border-[#0F2942]/18 bg-[#F3F8FB] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0F2942]">
              中文 AI 生圖提示詞即時組裝
            </span>
            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[#2A9D8F] cursor-pointer">
              <input
                type="checkbox"
                disabled={isReadOnly}
                checked={group.tripoPromptMode}
                onChange={(e) => onPatchGroup({ tripoPromptMode: e.target.checked })}
              />
              Tripo 3D 純白去背模式
            </label>
          </div>
          <p className="rounded-lg bg-white p-3 text-xs leading-relaxed text-[#4A5568] border border-[#0F2942]/12 select-all">
            {promptText}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={copyPrompt}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#0F2942]/25 bg-white px-3 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#2A9D8F]/10"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#2A9D8F]" /> 已複製指令
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#2A9D8F]" /> 一鍵複製指令
                </>
              )}
            </button>
            <a
              href="https://google.com"
              target="_blank"
              rel="noopener noreferrer"
              onClick={copyPrompt}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F2942] px-3 py-2 text-xs font-semibold text-white hover:bg-[#193d61]"
            >
              複製並前往 Gemini 生圖
              <ExternalLink className="h-3.5 w-3.5 text-[#F4A261]" />
            </a>
          </div>

          {/* Upload AI Generated Image Button */}
          <div className="border-t border-[#0F2942]/12 pt-3 space-y-2.5">
            <label
              className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#2A9D8F] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#238276] ${
                isReadOnly ? 'pointer-events-none opacity-55' : ''
              }`}
            >
              <ImagePlus className="h-4 w-4 text-white" />
              <span>上傳 AI 生圖圖片</span>
              <input
                type="file"
                accept="image/*"
                disabled={isReadOnly}
                onChange={handleAiImageUpload}
                className="hidden"
              />
            </label>

            {group.uploadedAiImageUrl && (
              <div className="rounded-lg border border-[#0F2942]/15 bg-white p-2.5">
                <div className="flex items-center justify-between gap-2 mb-2 text-[11px]">
                  <span className="truncate font-semibold text-[#0F2942]">
                    {group.uploadedAiImageName || '已上傳 AI 生圖圖片'}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setAiPreviewOpen(true)}
                      className="inline-flex items-center gap-1 font-semibold text-[#2A9D8F] hover:underline"
                    >
                      <Expand className="h-3 w-3" /> 放大檢視
                    </button>
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() =>
                          onPatchGroup({ uploadedAiImageUrl: null, uploadedAiImageName: null })
                        }
                        className="inline-flex items-center gap-1 font-semibold text-[#4A5568] hover:text-red-700"
                      >
                        <Trash2 className="h-3 w-3" /> 移除
                      </button>
                    )}
                  </div>
                </div>
                <img
                  src={group.uploadedAiImageUrl}
                  alt={group.uploadedAiImageName || 'AI 生成建築概念圖'}
                  onClick={() => setAiPreviewOpen(true)}
                  className="h-36 w-full cursor-pointer rounded-md object-contain bg-[#F3F8FB]"
                />
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* AI Image Lightbox Modal */}
      {aiPreviewOpen && group.uploadedAiImageUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2942]/85 p-6">
          <div className="relative max-w-3xl w-full rounded-2xl bg-white p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-bold text-[#0F2942]">
                AI 生圖成果檢視 · {group.uploadedAiImageName}
              </span>
              <button
                type="button"
                onClick={() => setAiPreviewOpen(false)}
                className="rounded-lg p-1.5 text-[#4A5568] hover:bg-[#F3F8FB]"
                aria-label="關閉預覽"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={group.uploadedAiImageUrl}
              alt={group.uploadedAiImageName || 'AI 生圖成果'}
              className="max-h-[75vh] w-full rounded-xl object-contain bg-[#F3F8FB]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
