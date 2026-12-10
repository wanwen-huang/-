import { useState } from 'react';
import { HelpCircle, Lock, Pause, Play, RotateCcw, Users, ZoomIn, ZoomOut } from 'lucide-react';
import { GROUP_META, LANDMARK_LIST, LANDMARKS } from '../data/guishanData';
import type { GroupId, GroupState, LandmarkId } from '../types/project';

interface Step1SiteSelectionProps {
  group: GroupState;
  allGroups: Record<GroupId, GroupState>;
  isReadOnly: boolean;
  onPatchGroup: (patch: Partial<GroupState>) => void;
  onFieldFocus: (field: string | null) => void;
}

export function Step1SiteSelection({
  group,
  allGroups,
  isReadOnly,
  onPatchGroup,
  onFieldFocus,
}: Step1SiteSelectionProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [showHint, setShowHint] = useState(false);
  const [zoom, setZoom] = useState(1);

  const selected = LANDMARKS[group.selectedLandmark];

  const handleSelectLandmark = (id: LandmarkId) => {
    if (isReadOnly) return;
    onPatchGroup({
      selectedLandmark: id,
      dimensions: {
        ...group.dimensions,
        dim1Env: id,
      },
    });
  };

  const handleReset = () => {
    setZoom(1);
    setIsPlaying(true);
    setShowHint(false);
  };

  const otherLockNote = (fieldName: string) => {
    const a = group.activeLocks.repA;
    const b = group.activeLocks.repB;
    if (a?.field === fieldName) return `${a.holderName} 正在編輯中`;
    if (b?.field === fieldName) return `${b.holderName} 正在編輯中`;
    return null;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      {/* Main Interactive Canvas (70%+ -> 8 of 12 cols) */}
      <div className="lg:col-span-8 space-y-4">
        <div className="relative overflow-hidden rounded-2xl border border-[#0F2942]/18 bg-white shadow-sm">
          {/* Canvas Top Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0F2942]/12 bg-[#F3F8FB] px-5 py-3">
            <div>
              <span className="text-xs font-semibold text-[#2A9D8F]">
                步驟 1 · 基地選址與環境脈絡互動圖台
              </span>
              <h2 className="font-display text-lg font-bold text-[#0F2942]">
                {selected.name} — {selected.subName}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.15).toFixed(2)))}
                className="rounded-lg border border-[#0F2942]/20 bg-white p-2 text-[#0F2942] hover:bg-[#F3F8FB]"
                title="縮小地圖"
                aria-label="縮小地圖"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.45, +(z + 0.15).toFixed(2)))}
                className="rounded-lg border border-[#0F2942]/20 bg-white p-2 text-[#0F2942] hover:bg-[#F3F8FB]"
                title="放大地圖"
                aria-label="放大地圖"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F2942]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#0F2942] hover:bg-[#F3F8FB]"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5 text-[#2A9D8F]" /> : <Play className="h-3.5 w-3.5 text-[#2A9D8F]" />}
                {isPlaying ? '暫停模擬' : '播放模擬'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F2942]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#0F2942] hover:bg-[#F3F8FB]"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#2A9D8F]" />
                重置
              </button>
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  showHint
                    ? 'border-[#0F2942] bg-[#0F2942] text-white'
                    : 'border-[#0F2942]/20 bg-white text-[#0F2942] hover:bg-[#F3F8FB]'
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5" />
                顯示提示
              </button>
            </div>
          </div>

          {/* Animated Illustrated Island Map SVG */}
          <div className="relative h-[410px] w-full overflow-hidden bg-[#0F2942]">
            <div
              className="h-full w-full transition-transform duration-300"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
            >
              <svg viewBox="0 0 880 440" className="h-full w-full">
                <defs>
                  <linearGradient id="oceanMapGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#0F2942" />
                    <stop offset="100%" stopColor="#1A4D6D" />
                  </linearGradient>
                  <pattern id="mapBlueprintGrid" width="28" height="28" patternUnits="userSpaceOnUse">
                    <path
                      d="M 28 0 L 0 0 0 28"
                      fill="none"
                      stroke="#2A9D8F"
                      strokeOpacity="0.18"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="880" height="440" fill="url(#oceanMapGrad)" />
                <rect width="880" height="440" fill="url(#mapBlueprintGrid)" />

                {/* Animated Northeast Monsoon Wind Ribbons */}
                <g opacity={isPlaying ? 0.8 : 0.35}>
                  <path
                    d="M780 48 Q640 92 500 84 T220 124"
                    fill="none"
                    stroke="#F4A261"
                    strokeWidth="2.5"
                    strokeDasharray="10 8"
                  >
                    {isPlaying && (
                      <animate
                        attributeName="stroke-dashoffset"
                        from="0"
                        to="-36"
                        dur="1.6s"
                        repeatCount="indefinite"
                      />
                    )}
                  </path>
                  <path
                    d="M840 120 Q690 154 540 144 T270 185"
                    fill="none"
                    stroke="#2A9D8F"
                    strokeWidth="2"
                    strokeDasharray="8 10"
                  >
                    {isPlaying && (
                      <animate
                        attributeName="stroke-dashoffset"
                        from="0"
                        to="-36"
                        dur="2.1s"
                        repeatCount="indefinite"
                      />
                    )}
                  </path>
                  <text x="690" y="42" fontSize="12" fontWeight="700" fill="#F4A261">
                    東北季風主風向 ↙
                  </text>
                </g>

                {/* Turtle Island Terrain Silhouette */}
                <path
                  d="M150 250 Q210 140 340 130 Q470 115 560 190 Q645 250 755 215 Q795 225 770 258 Q695 295 570 278 Q440 335 280 325 Q165 315 150 250 Z"
                  fill="#2A9D8F"
                  fillOpacity="0.88"
                  stroke="#F3F8FB"
                  strokeWidth="2"
                />
                {/* Turtle Tail Pebble Sandbar (神龜擺尾) */}
                <path
                  d="M570 238 Q680 235 760 218 Q785 232 758 250 Q670 272 568 258 Z"
                  fill="#F4A261"
                  fillOpacity="0.82"
                />
                {/* Guishan Lake (龜尾潭) */}
                <ellipse cx="375" cy="205" rx="48" ry="26" fill="#0F2942" opacity="0.72" />
                <text x="358" y="209" fontSize="11" fontWeight="700" fill="#F3F8FB">
                  龜尾潭
                </text>

                {/* Connecting Bridges to 4 Landmarks */}
                <g stroke="#F3F8FB" strokeWidth="3.5" strokeDasharray="5 4" strokeLinecap="round" opacity="0.8">
                  <line x1="420" y1="225" x2="305" y2="165" />
                  <line x1="420" y1="225" x2="250" y2="285" />
                  <line x1="420" y1="225" x2="565" y2="292" />
                  <line x1="420" y1="225" x2="685" y2="178" />
                </g>

                {/* Central Hub Marker */}
                <circle cx="420" cy="225" r="13" fill="#0F2942" stroke="#F4A261" strokeWidth="2.5" />
                <text x="387" y="252" fontSize="11" fontWeight="700" fill="#F3F8FB">
                  聚落中央樞紐
                </text>

                {/* 4 Interactive Landmark Nodes */}
                {[
                  { id: 'school' as LandmarkId, cx: 305, cy: 165, short: '1. 龜山學校' },
                  { id: 'temple' as LandmarkId, cx: 250, cy: 285, short: '2. 拱蘭宮' },
                  { id: 'stonehouse' as LandmarkId, cx: 565, cy: 292, short: '3. 石頭屋聚落' },
                  { id: 'lighthouse' as LandmarkId, cx: 685, cy: 178, short: '4. 沙洲燈塔' },
                ].map((node) => {
                  const active = group.selectedLandmark === node.id;
                  const groupsHere = GROUP_META.filter(
                    (g) => allGroups[g.id].selectedLandmark === node.id
                  );

                  return (
                    <g
                      key={node.id}
                      onClick={() => handleSelectLandmark(node.id)}
                      style={{ cursor: isReadOnly ? 'default' : 'pointer' }}
                    >
                      {active && (
                        <circle
                          cx={node.cx}
                          cy={node.cy}
                          r="32"
                          fill="#F4A261"
                          opacity="0.32"
                        />
                      )}
                      <circle
                        cx={node.cx}
                        cy={node.cy}
                        r={active ? 22 : 17}
                        fill={active ? '#F4A261' : '#FFFFFF'}
                        stroke="#0F2942"
                        strokeWidth="3"
                      />
                      <text
                        x={node.cx}
                        y={node.cy + 4}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill="#0F2942"
                      >
                        {LANDMARKS[node.id].code}
                      </text>
                      <rect
                        x={node.cx - 56}
                        y={node.cy + 24}
                        width="112"
                        height="22"
                        rx="6"
                        fill="#FFFFFF"
                        opacity="0.96"
                      />
                      <text
                        x={node.cx}
                        y={node.cy + 39}
                        textAnchor="middle"
                        fontSize="11.5"
                        fontWeight="700"
                        fill="#0F2942"
                      >
                        {node.short}
                      </text>
                      {groupsHere.length > 0 && (
                        <text
                          x={node.cx}
                          y={node.cy - 28}
                          textAnchor="middle"
                          fontSize="10.5"
                          fontWeight="700"
                          fill="#F3F8FB"
                        >
                          {groupsHere.map((g) => g.name).join('・')}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {showHint && (
              <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-[#0F2942]/20 bg-white/95 p-3.5 text-xs text-[#4A5568] shadow-md">
                <strong className="text-[#0F2942]">操作提示：</strong>
                點選地圖上的地標圓點或右側列表即可切換基地。上方可即時查看全班四組目前的選址分布，方便各組協調研究不重複！
              </div>
            )}
          </div>
        </div>

        {/* Selected Landmark Details Matrix */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#0F2942]/15 bg-white p-4">
            <div className="text-xs font-bold text-[#2A9D8F]">基地環境特性</div>
            <p className="mt-2 text-sm leading-relaxed text-[#4A5568]">{selected.envTraits}</p>
          </div>
          <div className="rounded-xl border border-[#0F2942]/15 bg-white p-4">
            <div className="text-xs font-bold text-[#2A9D8F]">文化與歷史脈絡</div>
            <p className="mt-2 text-sm leading-relaxed text-[#4A5568]">{selected.culturalContext}</p>
          </div>
          <div className="rounded-xl border border-[#F4A261]/50 bg-[#F4A261]/12 p-4">
            <div className="text-xs font-bold text-[#0F2942]">未來建築改造任務</div>
            <p className="mt-2 text-sm leading-relaxed font-medium text-[#0F2942]">
              {selected.futureTask}
            </p>
          </div>
        </div>
      </div>

      {/* Right Control Panel (4 of 12 cols) */}
      <aside className="lg:col-span-4 space-y-5 rounded-2xl border border-[#0F2942]/18 bg-white p-5 shadow-sm">
        <div>
          <h3 className="text-sm font-bold text-[#0F2942]">四大歷史地標選擇</h3>
          <p className="mt-1 text-xs text-[#4A5568]">
            {isReadOnly
              ? '目前為組員檢視模式，由小組代表決定基地後將即時同步。'
              : '請代表與組員討論後選擇貴組負責改造的基地。'}
          </p>
        </div>

        <div className="space-y-2.5">
          {LANDMARK_LIST.map((lm) => {
            const active = group.selectedLandmark === lm.id;
            return (
              <button
                key={lm.id}
                type="button"
                disabled={isReadOnly}
                onClick={() => handleSelectLandmark(lm.id)}
                className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-[#2A9D8F] bg-[#2A9D8F]/12'
                    : 'border-[#0F2942]/15 bg-[#F3F8FB]/75 hover:border-[#2A9D8F]/50'
                } disabled:cursor-not-allowed`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#0F2942]">
                    {lm.code}. {lm.name}
                  </span>
                  {active && (
                    <span className="text-xs font-semibold text-[#2A9D8F]">已選定</span>
                  )}
                </div>
                <div className="mt-1 text-xs text-[#4A5568]">{lm.subName}</div>
              </button>
            );
          })}
        </div>

        {/* Cross-Group Selection Visibility */}
        <div className="rounded-xl border border-[#0F2942]/15 bg-[#F3F8FB] p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F2942] mb-2">
            <Users className="h-3.5 w-3.5 text-[#2A9D8F]" />
            全班各組選址即時動態
          </div>
          <div className="space-y-1.5 text-xs">
            {GROUP_META.map((g) => {
              const gState = allGroups[g.id];
              return (
                <div key={g.id} className="flex items-center justify-between text-[#4A5568]">
                  <span className="font-semibold text-[#0F2942]">{g.name}</span>
                  <span>{LANDMARKS[gState.selectedLandmark].name.split('（')[0]}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Notes with field-level lock */}
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="site-note" className="text-xs font-semibold text-[#0F2942]">
                基地選址理由筆記
              </label>
              {otherLockNote('siteSelectionNote') && (
                <span className="inline-flex items-center gap-1 text-[11px] text-[#0F2942] bg-[#F4A261]/25 px-1.5 py-0.5 rounded">
                  <Lock className="h-3 w-3" /> {otherLockNote('siteSelectionNote')}
                </span>
              )}
            </div>
            <textarea
              id="site-note"
              rows={3}
              disabled={isReadOnly}
              value={group.siteSelectionNote}
              onFocus={() => onFieldFocus('siteSelectionNote')}
              onBlur={() => onFieldFocus(null)}
              onChange={(e) => onPatchGroup({ siteSelectionNote: e.target.value })}
              placeholder="記錄貴組選擇這座基地的地形、風向與歷史考量..."
              className="w-full rounded-lg border border-[#0F2942]/20 bg-white p-2.5 text-xs text-[#0F2942] focus:border-[#2A9D8F] focus:outline-none disabled:bg-[#F3F8FB]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="aesthetic-note" className="text-xs font-semibold text-[#0F2942]">
                美學觀察與空間筆記
              </label>
              {otherLockNote('aestheticNote') && (
                <span className="inline-flex items-center gap-1 text-[11px] text-[#0F2942] bg-[#F4A261]/25 px-1.5 py-0.5 rounded">
                  <Lock className="h-3 w-3" /> {otherLockNote('aestheticNote')}
                </span>
              )}
            </div>
            <textarea
              id="aesthetic-note"
              rows={3}
              disabled={isReadOnly}
              value={group.aestheticNote}
              onFocus={() => onFieldFocus('aestheticNote')}
              onBlur={() => onFieldFocus(null)}
              onChange={(e) => onPatchGroup({ aestheticNote: e.target.value })}
              placeholder="記錄聚落色彩、材質肌理與自然環境的美學靈感..."
              className="w-full rounded-lg border border-[#0F2942]/20 bg-white p-2.5 text-xs text-[#0F2942] focus:border-[#2A9D8F] focus:outline-none disabled:bg-[#F3F8FB]"
            />
          </div>
        </div>
      </aside>
    </div>
  );
}
