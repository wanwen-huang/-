import { useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, Eye, KeyRound, Lock, Pencil, RotateCcw } from 'lucide-react';
import { ANIMALS, GROUP_META, LANDMARKS, QUIZ_QUESTIONS } from '../data/guishanData';
import type { AnimalId, GroupId, GroupState, UserSession } from '../types/project';
import { AnimalBadgeSvg } from './AnimalBadgeSvg';

interface OutpostPortalProps {
  groups: Record<GroupId, GroupState>;
  session: UserSession;
  onCompleteOutpost: (nextSession: UserSession) => void;
  onBackHome: () => void;
}

export function OutpostPortal({
  groups,
  session,
  onCompleteOutpost,
  onBackHome,
}: OutpostPortalProps) {
  const [phase, setPhase] = useState<'quiz' | 'role'>(
    session.animalId !== 'explorer' ? 'role' : 'quiz'
  );
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [assignedAnimal, setAssignedAnimal] = useState<AnimalId>(session.animalId);
  const [selectedGroup, setSelectedGroup] = useState<GroupId>(session.groupId);
  const [roleMode, setRoleMode] = useState<'edit' | 'viewer'>(
    session.role === 'viewer' ? 'viewer' : 'edit'
  );
  const [repSlot, setRepSlot] = useState<'repA' | 'repB'>(
    session.role === 'repB' ? 'repB' : 'repA'
  );
  const [passcode, setPasscode] = useState('');
  const [studentName, setStudentName] = useState(session.displayName || '');
  const [authError, setAuthError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === QUIZ_QUESTIONS.length;

  const computeQuizResult = () => {
    const scores: Partial<Record<AnimalId, number>> = {};
    QUIZ_QUESTIONS.forEach((q) => {
      const idx = answers[q.id];
      if (idx === undefined) return;
      const opt = q.options[idx];
      Object.entries(opt.weights).forEach(([animalKey, weight]) => {
        const key = animalKey as AnimalId;
        scores[key] = (scores[key] || 0) + (weight || 0);
      });
    });

    let best: AnimalId = 'green_turtle';
    let maxScore = -1;
    (Object.keys(scores) as AnimalId[]).forEach((k) => {
      if ((scores[k] || 0) > maxScore) {
        maxScore = scores[k] || 0;
        best = k;
      }
    });
    setAssignedAnimal(best);
    setPhase('role');
  };

  const skipQuiz = () => {
    setAssignedAnimal('explorer');
    setPhase('role');
  };

  const handleEnterMap = async () => {
    setAuthError(null);
    const fallbackName = studentName.trim() || `${ANIMALS[assignedAnimal].name}`;

    if (roleMode === 'viewer') {
      onCompleteOutpost({
        animalId: assignedAnimal,
        groupId: selectedGroup,
        role: 'viewer',
        displayName: fallbackName,
        passcodeVerified: false,
      });
      return;
    }

    setVerifying(true);
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          groupId: selectedGroup,
          passcode,
          slot: repSlot,
          holderName: fallbackName,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setAuthError(data.error || '通行碼驗證失敗');
        setVerifying(false);
        return;
      }

      onCompleteOutpost({
        animalId: assignedAnimal,
        groupId: selectedGroup,
        role: repSlot,
        displayName: fallbackName,
        passcodeVerified: true,
      });
    } catch {
      const expected = GROUP_META.find((g) => g.id === selectedGroup)?.defaultPasscode;
      if (passcode.trim() !== expected) {
        setAuthError(
          `通行碼不正確（${GROUP_META.find((g) => g.id === selectedGroup)?.name}預設為 ${expected}）`
        );
        setVerifying(false);
        return;
      }
      onCompleteOutpost({
        animalId: assignedAnimal,
        groupId: selectedGroup,
        role: repSlot,
        displayName: fallbackName,
        passcodeVerified: true,
      });
    } finally {
      setVerifying(false);
    }
  };

  const currentGroupState = groups[selectedGroup];

  return (
    <div className="min-h-screen bg-[#0F2942] text-[#0F2942]">
      <header className="border-b border-[#0F2942]/20 bg-[#F4A261] px-6 py-4 shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            <Compass className="h-5 w-5 text-[#0F2942]" />
            <span className="font-display text-lg font-bold tracking-tight text-[#0F2942] whitespace-nowrap">
              登島前哨站：生態快測與雙軌權限門戶
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPhase('quiz')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                phase === 'quiz'
                  ? 'bg-[#0F2942] text-white shadow-sm'
                  : 'text-[#0F2942] hover:bg-[#0F2942]/12'
              }`}
            >
              第一階段：動物快測
            </button>
            <button
              type="button"
              onClick={() => setPhase('role')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                phase === 'role'
                  ? 'bg-[#0F2942] text-white shadow-sm'
                  : 'text-[#0F2942] hover:bg-[#0F2942]/12'
              }`}
            >
              第二階段：組別與權限綁定
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="rounded-lg border border-[#0F2942]/25 bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-white whitespace-nowrap"
            >
              返回 3D 小島首頁
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {phase === 'quiz' ? (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/20 pb-5">
              <div>
                <p className="text-xs font-semibold text-[#F4A261]">
                  第一階段 · 龜山島生態動物快測（5 題情境單選）
                </p>
                <h1 className="mt-1 font-display text-2xl font-bold text-white">
                  測出你的登島守護物種與 PBL 任務分工
                </h1>
                <p className="mt-1 text-sm text-[#DCECF4]">
                  依據龜山島 7 大生態物種特性匹配你的研究專長，生成專屬數位登島識別證。
                </p>
              </div>
              <button
                type="button"
                onClick={skipQuiz}
                className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white px-4 py-2 text-sm font-semibold text-[#0F2942] transition-colors hover:bg-[#F3F8FB] whitespace-nowrap"
              >
                略過測驗直接報到
                <ArrowRight className="h-4 w-4 text-[#2A9D8F]" />
              </button>
            </div>

            <div className="space-y-5">
              {QUIZ_QUESTIONS.map((q, qIdx) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-[#0F2942]/15 bg-white p-5 shadow-sm"
                >
                  <div className="mb-3 flex items-baseline gap-3">
                    <span className="font-mono-nums text-xs font-bold text-[#2A9D8F]">
                      0{qIdx + 1} / 05
                    </span>
                    <h2 className="font-sans text-base font-semibold text-[#0F2942]">
                      {q.scenario}
                    </h2>
                  </div>
                  <div className="grid gap-2.5 md:grid-cols-2">
                    {q.options.map((opt, oIdx) => {
                      const selected = answers[q.id] === oIdx;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                          }
                          className={`flex items-start gap-3 rounded-lg border p-3.5 text-left text-sm transition-colors ${
                            selected
                              ? 'border-[#2A9D8F] bg-[#2A9D8F]/12 text-[#0F2942] font-medium'
                              : 'border-[#0F2942]/12 bg-[#F3F8FB]/75 text-[#4A5568] hover:border-[#2A9D8F]/50 hover:bg-[#F3F8FB]'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                              selected
                                ? 'border-[#2A9D8F] bg-[#2A9D8F] text-white'
                                : 'border-[#4A5568]/40'
                            }`}
                          >
                            {selected && <CheckCircle2 className="h-3 w-3" />}
                          </span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#0F2942]/15 bg-white px-6 py-4">
              <div className="text-sm text-[#4A5568]">
                已完成作答：
                <span className="font-mono-nums font-semibold text-[#0F2942]">
                  {answeredCount} / {QUIZ_QUESTIONS.length}
                </span>
              </div>
              <button
                type="button"
                disabled={!allAnswered}
                onClick={computeQuizResult}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F2942] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#193d61] disabled:cursor-not-allowed disabled:opacity-45"
              >
                領取數位登島動物識別證
                <ArrowRight className="h-4 w-4 text-[#F4A261]" />
              </button>
            </div>
          </section>
        ) : (
          <section className="grid gap-8 lg:grid-cols-12 items-start">
            {/* Left: Animal ID Card & Role Reminder */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-xl border border-[#0F2942]/15 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#2A9D8F]">
                    專屬數位登島動物識別證
                  </span>
                  <button
                    type="button"
                    onClick={() => setPhase('quiz')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0F2942] hover:underline"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#2A9D8F]" />
                    重新快測
                  </button>
                </div>
                <AnimalBadgeSvg
                  animalId={assignedAnimal}
                  groupName={GROUP_META.find((g) => g.id === selectedGroup)?.name}
                />
                <div className="mt-4 rounded-lg border border-[#F4A261]/35 bg-[#F4A261]/10 p-3.5 text-xs text-[#4A5568] leading-relaxed">
                  <div className="font-semibold text-[#0F2942]">
                    棲地背景：{ANIMALS[assignedAnimal].habitat}
                  </div>
                  <div className="mt-1">
                    團隊提示：{ANIMALS[assignedAnimal].hintBubble}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Group Binding & Dual-Track Role Control */}
            <div className="lg:col-span-7 rounded-xl border border-[#0F2942]/15 bg-white p-6 shadow-sm space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#2A9D8F]">
                  第二階段 · 組別綁定與雙軌權限控管
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#0F2942]">
                  選擇組別與本次登島操作模式
                </h2>
              </div>

              {/* Group Selector */}
              <div>
                <label className="block text-sm font-semibold text-[#0F2942] mb-2">
                  1. 選擇所屬組別
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {GROUP_META.map((g) => {
                    const gState = groups[g.id];
                    const active = selectedGroup === g.id;
                    const lm = LANDMARKS[gState.selectedLandmark];
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          setSelectedGroup(g.id);
                          setAuthError(null);
                        }}
                        className={`rounded-lg border p-3 text-left transition-colors ${
                          active
                            ? 'border-[#2A9D8F] bg-[#2A9D8F]/14 text-[#0F2942]'
                            : 'border-[#0F2942]/15 bg-[#F3F8FB] text-[#4A5568] hover:border-[#2A9D8F]/50'
                        }`}
                      >
                        <div className="text-sm font-bold">{g.name}</div>
                        <div className="mt-1 truncate text-xs text-[#2A9D8F] font-medium">
                          {lm.name.split('（')[0]}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Nickname */}
              <div>
                <label
                  htmlFor="student-name-input"
                  className="block text-sm font-semibold text-[#0F2942] mb-1.5"
                >
                  2. 登島姓名或代號（選填，預設顯示物種稱號）
                </label>
                <input
                  id="student-name-input"
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder={`例如：林小龜（${ANIMALS[assignedAnimal].name}）`}
                  className="w-full rounded-lg border border-[#0F2942]/20 bg-white px-3.5 py-2 text-sm text-[#0F2942] focus:border-[#2A9D8F] focus:outline-none"
                />
              </div>

              {/* Role Mode Tabs */}
              <div>
                <label className="block text-sm font-semibold text-[#0F2942] mb-2">
                  3. 選擇任務身分（存入 sessionStorage 防重整遺失）
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRoleMode('edit');
                      setAuthError(null);
                    }}
                    className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors ${
                      roleMode === 'edit'
                        ? 'border-[#2A9D8F] bg-[#2A9D8F]/10'
                        : 'border-[#0F2942]/15 bg-white hover:bg-[#F3F8FB]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-[#0F2942]">
                      <Pencil className="h-4 w-4 text-[#2A9D8F]" />
                      小組代表編輯模式（每組限 2 名）
                    </div>
                    <p className="mt-1.5 text-xs text-[#4A5568] leading-relaxed">
                      輸入教師通行碼解鎖（預設 1111～4444），可編輯選址、調整六維度與上傳 AR 圖資，具備欄位級編輯鎖定防衝突。
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRoleMode('viewer');
                      setAuthError(null);
                    }}
                    className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors ${
                      roleMode === 'viewer'
                        ? 'border-[#2A9D8F] bg-[#2A9D8F]/10'
                        : 'border-[#0F2942]/15 bg-white hover:bg-[#F3F8FB]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-[#0F2942]">
                      <Eye className="h-4 w-4 text-[#2A9D8F]" />
                      組員檢視模式（免密碼直接進入）
                    </div>
                    <p className="mt-1.5 text-xs text-[#4A5568] leading-relaxed">
                      即時同步代表操作畫面！保留地圖縮放、老照片燈箱與全螢幕基地實景底圖權限，並於右下角顯示動物討論提示。
                    </p>
                  </button>
                </div>
              </div>

              {roleMode === 'edit' && (
                <div className="rounded-xl border border-[#0F2942]/15 bg-[#F3F8FB] p-4 space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setRepSlot('repA')}
                      className={`rounded-lg border px-3.5 py-2.5 text-left text-sm ${
                        repSlot === 'repA'
                          ? 'border-[#2A9D8F] bg-white font-semibold text-[#0F2942]'
                          : 'border-[#0F2942]/15 bg-white/70 text-[#4A5568]'
                      }`}
                    >
                      <div>代表 A 席位</div>
                      <div className="mt-0.5 text-xs text-[#2A9D8F]">
                        {currentGroupState.activeLocks.repA
                          ? `目前使用者：${currentGroupState.activeLocks.repA.holderName}`
                          : '目前空位（可進駐）'}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRepSlot('repB')}
                      className={`rounded-lg border px-3.5 py-2.5 text-left text-sm ${
                        repSlot === 'repB'
                          ? 'border-[#2A9D8F] bg-white font-semibold text-[#0F2942]'
                          : 'border-[#0F2942]/15 bg-white/70 text-[#4A5568]'
                      }`}
                    >
                      <div>代表 B 席位</div>
                      <div className="mt-0.5 text-xs text-[#2A9D8F]">
                        {currentGroupState.activeLocks.repB
                          ? `目前使用者：${currentGroupState.activeLocks.repB.holderName}`
                          : '目前空位（可進駐）'}
                      </div>
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="group-passcode-input"
                      className="flex items-center gap-1.5 text-xs font-semibold text-[#0F2942] mb-1.5"
                    >
                      <KeyRound className="h-3.5 w-3.5 text-[#F4A261]" />
                      小組通行碼（{GROUP_META.find((g) => g.id === selectedGroup)?.name}預設：
                      {GROUP_META.find((g) => g.id === selectedGroup)?.defaultPasscode}）
                    </label>
                    <input
                      id="group-passcode-input"
                      type="password"
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="請輸入 4 位數小組通行碼"
                      className="w-full rounded-lg border border-[#0F2942]/20 bg-white px-3.5 py-2 text-sm font-mono-nums tracking-widest text-[#0F2942] focus:border-[#2A9D8F] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {authError && (
                <div className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  <Lock className="h-4 w-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={verifying}
                  onClick={handleEnterMap}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0F2942] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#193d61] disabled:opacity-50"
                >
                  {verifying ? '驗證通行碼中...' : '進入各組網頁地圖'}
                  <ArrowRight className="h-4 w-4 text-[#F4A261]" />
                </button>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
