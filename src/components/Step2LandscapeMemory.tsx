import { ChangeEvent, useEffect, useState } from 'react';
import {
  Expand,
  Globe,
  HelpCircle,
  ImagePlus,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { LANDMARKS } from '../data/guishanData';
import type { GroupState } from '../types/project';
import { compressImageFile } from '../utils/imageUpload';

interface Step2LandscapeMemoryProps {
  group: GroupState;
  isReadOnly: boolean;
  onPatchGroup: (patch: Partial<GroupState>) => void;
  onFieldFocus: (field: string | null) => void;
}

export function Step2LandscapeMemory({
  group,
  isReadOnly,
  onPatchGroup,
  onFieldFocus,
}: Step2LandscapeMemoryProps) {
  const landmark = LANDMARKS[group.selectedLandmark];
  const [autoCompare, setAutoCompare] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [fullscreenBackdrop, setFullscreenBackdrop] = useState(false);
  const [localSlider, setLocalSlider] = useState(group.timeSliderPos);
  const [localOpacity, setLocalOpacity] = useState(group.oldPhotoOpacity);

  useEffect(() => {
    setLocalSlider(group.timeSliderPos);
  }, [group.timeSliderPos]);

  useEffect(() => {
    setLocalOpacity(group.oldPhotoOpacity);
  }, [group.oldPhotoOpacity]);

  useEffect(() => {
    if (!autoCompare) return;
    let dir = 1;
    const timer = window.setInterval(() => {
      setLocalSlider((prev) => {
        const next = prev + dir * 2;
        if (next >= 92) dir = -1;
        if (next <= 8) dir = 1;
        return next;
      });
    }, 50);
    return () => clearInterval(timer);
  }, [autoCompare]);

  const activeOldPhoto = group.uploadedOldPhotoUrl || landmark.defaultOldPhoto;
  const activeOldLabel = group.uploadedOldPhotoName || landmark.defaultOldPhotoLabel;
  const activeModernPhoto = group.uploadedModernPhotoUrl || landmark.default2026Photo;
  const activeModernLabel = group.uploadedModernPhotoName
    ? `Google Earth 現況：${group.uploadedModernPhotoName}`
    : '2026 年現況空拍';

  const handleOldPhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly) return;
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, { maxWidth: 1024 });
      onPatchGroup({
        uploadedOldPhotoUrl: compressed,
        uploadedOldPhotoName: file.name,
      });
    } catch {
      // ignore invalid image files
    }
  };

  const handleModernPhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly) return;
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, { maxWidth: 1200 });
      onPatchGroup({
        uploadedModernPhotoUrl: compressed,
        uploadedModernPhotoName: file.name,
      });
    } catch {
      // ignore invalid image files
    }
  };

  const handleReset = () => {
    setAutoCompare(false);
    setLocalSlider(50);
    setLocalOpacity(85);
    if (!isReadOnly) {
      onPatchGroup({ timeSliderPos: 50, oldPhotoOpacity: 85 });
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      {/* Main Interactive Comparison Canvas (70%+) */}
      <div className="lg:col-span-8 space-y-4">
        <div className="overflow-hidden rounded-2xl border border-[#0F2942]/18 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0F2942]/12 bg-[#F3F8FB] px-5 py-3">
            <div>
              <span className="text-xs font-semibold text-[#2A9D8F]">
                步驟 2 · 時空對位疊合（AR / 2D Time-Slider Overlay）
              </span>
              <h2 className="font-display text-lg font-bold text-[#0F2942]">
                半世紀前聚落影像 × Google Earth 現況衛星圖
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F2942]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#0F2942] hover:bg-[#F3F8FB]"
              >
                <Expand className="h-3.5 w-3.5 text-[#2A9D8F]" />
                老照片燈箱
              </button>
              <button
                type="button"
                onClick={() => setFullscreenBackdrop(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2942] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#193d61]"
              >
                <Maximize2 className="h-3.5 w-3.5 text-[#F4A261]" />
                全螢幕基地實景底圖
              </button>
              <button
                type="button"
                onClick={() => setAutoCompare((a) => !a)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F2942]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#0F2942] hover:bg-[#F3F8FB]"
              >
                {autoCompare ? (
                  <Pause className="h-3.5 w-3.5 text-[#2A9D8F]" />
                ) : (
                  <Play className="h-3.5 w-3.5 text-[#2A9D8F]" />
                )}
                {autoCompare ? '暫停巡檢' : '自動對比'}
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
                提示
              </button>
            </div>
          </div>

          {/* Interactive Split & Opacity Viewport */}
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0F2942] select-none">
            {/* Base Layer: Modern Aerial / Google Earth View */}
            <img
              src={activeModernPhoto}
              alt={activeModernLabel}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute top-3 right-3 rounded-md bg-[#0F2942]/85 px-2.5 py-1 text-xs font-medium text-white border border-white/15">
              {activeModernLabel}
            </div>

            {/* Overlay Layer: Historical Photo clipped by slider & opacity */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{
                clipPath: `inset(0 ${100 - localSlider}% 0 0)`,
                opacity: localOpacity / 100,
              }}
            >
              <img
                src={activeOldPhoto}
                alt={activeOldLabel}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="absolute top-3 left-3 rounded-md bg-[#0F2942]/85 px-2.5 py-1 text-xs font-medium text-white border border-white/15">
              {activeOldLabel}
            </div>

            {/* Vertical Split Handle */}
            <div
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#F4A261] shadow-[0_0_12px_rgba(15,41,66,0.7)]"
              style={{ left: `${localSlider}%` }}
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#0F2942] px-2.5 py-1 text-[11px] font-bold text-[#F4A261] shadow">
                今昔
              </div>
            </div>

            {showHint && (
              <div className="absolute bottom-3 left-3 right-3 rounded-xl border border-[#0F2942]/20 bg-white/95 p-3 text-xs text-[#4A5568] shadow-lg">
                <strong className="text-[#0F2942]">對比操作提示：</strong>
                上傳「老照片」與「Google Earth 現今照片」後，拖曳「今昔對比拉桿」或調整透明度，觀察聚落遺址與現代海岸線的變遷！
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Control Panel */}
      <aside className="lg:col-span-4 space-y-5 rounded-2xl border border-[#0F2942]/18 bg-white p-5 shadow-sm">
        <div>
          <h3 className="text-sm font-bold text-[#0F2942]">雙時空圖資上傳與疊合參數</h3>
          <p className="mt-1 text-xs text-[#4A5568]">
            分別上傳歷史老照片與 Google Earth 現今空拍圖，立即進行時空對位分析。
          </p>
        </div>

        {/* Dual Upload Buttons */}
        <div className="space-y-3">
          {/* 1. Upload Old Photo */}
          <div className="rounded-xl border border-[#0F2942]/15 bg-[#F3F8FB] p-3">
            <label
              className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0F2942] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#193d61] ${
                isReadOnly ? 'pointer-events-none opacity-55' : ''
              }`}
            >
              <ImagePlus className="h-4 w-4 text-[#F4A261]" />
              <span>上傳老照片</span>
              <input
                type="file"
                accept="image/*"
                disabled={isReadOnly}
                onChange={handleOldPhotoUpload}
                className="hidden"
              />
            </label>
            <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#4A5568]">
              <span className="truncate">
                {group.uploadedOldPhotoName
                  ? `已載入：${group.uploadedOldPhotoName}`
                  : `預設：${landmark.defaultOldPhotoLabel}`}
              </span>
              {group.uploadedOldPhotoUrl && !isReadOnly && (
                <button
                  type="button"
                  onClick={() =>
                    onPatchGroup({ uploadedOldPhotoUrl: null, uploadedOldPhotoName: null })
                  }
                  className="inline-flex items-center gap-1 shrink-0 font-semibold text-[#2A9D8F] hover:text-[#0F2942]"
                >
                  <Trash2 className="h-3 w-3" />
                  恢復預設
                </button>
              )}
            </div>
          </div>

          {/* 2. Upload Modern Photo (Google Earth) */}
          <div className="rounded-xl border border-[#2A9D8F]/35 bg-[#2A9D8F]/8 p-3">
            <label
              className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#2A9D8F] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#238276] ${
                isReadOnly ? 'pointer-events-none opacity-55' : ''
              }`}
            >
              <Globe className="h-4 w-4 text-white" />
              <span>上傳現今照片（GOOGLE EARTH）</span>
              <input
                type="file"
                accept="image/*"
                disabled={isReadOnly}
                onChange={handleModernPhotoUpload}
                className="hidden"
              />
            </label>
            <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#4A5568]">
              <span className="truncate">
                {group.uploadedModernPhotoName
                  ? `已載入：${group.uploadedModernPhotoName}`
                  : '預設：2026 年龜山島空拍現況'}
              </span>
              {group.uploadedModernPhotoUrl && !isReadOnly && (
                <button
                  type="button"
                  onClick={() =>
                    onPatchGroup({ uploadedModernPhotoUrl: null, uploadedModernPhotoName: null })
                  }
                  className="inline-flex items-center gap-1 shrink-0 font-semibold text-[#0F2942] hover:underline"
                >
                  <Trash2 className="h-3 w-3" />
                  恢復預設
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Sliders */}
        <div className="space-y-4 rounded-xl border border-[#0F2942]/15 bg-[#F3F8FB] p-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-[#0F2942]">今昔對比拉桿（Before / After）</span>
              <span className="font-mono-nums font-bold text-[#2A9D8F]">{localSlider}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              disabled={isReadOnly}
              value={localSlider}
              onChange={(e) => {
                const val = Number(e.target.value);
                setLocalSlider(val);
              }}
              onMouseUp={() => !isReadOnly && onPatchGroup({ timeSliderPos: localSlider })}
              onTouchEnd={() => !isReadOnly && onPatchGroup({ timeSliderPos: localSlider })}
              className="gs-slider w-full"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-[#0F2942]">老照片疊合透明度</span>
              <span className="font-mono-nums font-bold text-[#2A9D8F]">{localOpacity}%</span>
            </div>
            <input
              type="range"
              min={15}
              max={100}
              disabled={isReadOnly}
              value={localOpacity}
              onChange={(e) => {
                const val = Number(e.target.value);
                setLocalOpacity(val);
              }}
              onMouseUp={() => !isReadOnly && onPatchGroup({ oldPhotoOpacity: localOpacity })}
              onTouchEnd={() => !isReadOnly && onPatchGroup({ oldPhotoOpacity: localOpacity })}
              className="gs-slider w-full"
            />
          </div>
        </div>

        {/* Landscape observation notes */}
        <div>
          <label htmlFor="landscape-note" className="block text-xs font-semibold text-[#0F2942] mb-1.5">
            今昔地貌差異觀察筆記
          </label>
          <textarea
            id="landscape-note"
            rows={4}
            disabled={isReadOnly}
            value={group.landscapeNote}
            onFocus={() => onFieldFocus('landscapeNote')}
            onBlur={() => onFieldFocus(null)}
            onChange={(e) => onPatchGroup({ landscapeNote: e.target.value })}
            placeholder="例如：對比發現昔日拱蘭宮廟埕緊鄰漁船泊地，如今僅餘基座痕跡與茂密海岸植栽..."
            className="w-full rounded-lg border border-[#0F2942]/20 bg-white p-2.5 text-xs text-[#0F2942] focus:border-[#2A9D8F] focus:outline-none disabled:bg-[#F3F8FB]"
          />
        </div>
      </aside>

      {/* Old Photo Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2942]/85 p-6">
          <div className="relative max-w-4xl w-full rounded-2xl bg-white p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-bold text-[#0F2942]">{activeOldLabel}</span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="rounded-lg p-1.5 text-[#4A5568] hover:bg-[#F3F8FB]"
                aria-label="關閉老照片燈箱"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={activeOldPhoto}
              alt={activeOldLabel}
              referrerPolicy="no-referrer"
              className="max-h-[75vh] w-full rounded-xl object-contain bg-[#F3F8FB]"
            />
          </div>
        </div>
      )}

      {/* Fullscreen Base Real-Scene Backdrop for Tablet AR */}
      {fullscreenBackdrop && (
        <div className="fixed inset-0 z-50 bg-black">
          <img
            src={activeModernPhoto}
            alt="全螢幕基地實景底圖"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
            <div className="rounded-lg bg-[#0F2942]/85 px-3.5 py-2 text-xs font-medium text-white border border-white/15">
              全螢幕基地實景底圖模式 · {activeModernLabel}（{landmark.name}）
            </div>
            <button
              type="button"
              onClick={() => setFullscreenBackdrop(false)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-bold text-[#0F2942] shadow"
            >
              <X className="h-4 w-4" />
              結束全螢幕底圖
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
