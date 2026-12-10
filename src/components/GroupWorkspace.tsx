import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  FileText,
  Home,
  Pencil,
  UserCheck,
} from 'lucide-react';
import { ANIMALS, GROUP_META } from '../data/guishanData';
import type {
  GroupId,
  GroupState,
  StepNumber,
  UserSession,
} from '../types/project';
import { exportGroupsA4Html } from '../utils/exportHelpers';
import { MiniHexIslandNav } from './MiniHexIslandNav';
import { Step1SiteSelection } from './Step1SiteSelection';
import { Step2LandscapeMemory } from './Step2LandscapeMemory';
import { Step3FutureArchLab } from './Step3FutureArchLab';
import { Step4ArProposal } from './Step4ArProposal';

interface GroupWorkspaceProps {
  groups: Record<GroupId, GroupState>;
  session: UserSession;
  onPatchGroup: (groupId: GroupId, patch: Partial<GroupState>) => void;
  onFieldFocus: (groupId: GroupId, field: string | null) => void;
  onChangeSessionGroup: (groupId: GroupId) => void;
  onBackHome: () => void;
  onGoOutpost: () => void;
}

const STEP_TABS: { step: StepNumber; label: string }[] = [
  { step: 1, label: '步驟 1｜基地選址' },
  { step: 2, label: '步驟 2｜地景記憶解析' },
  { step: 3, label: '步驟 3｜新建築實驗室' },
  { step: 4, label: '步驟 4｜實景 AR 建築提案' },
];

export function GroupWorkspace({
  groups,
  session,
  onPatchGroup,
  onFieldFocus,
  onChangeSessionGroup,
  onBackHome,
  onGoOutpost,
}: GroupWorkspaceProps) {
  const [hintExpanded, setHintExpanded] = useState(true);
  const currentGroup = groups[session.groupId];
  const isReadOnly = session.role === 'viewer';
  const animal = ANIMALS[session.animalId];

  const [localStep, setLocalStep] = useState<StepNumber>(currentGroup.activeStep || 1);
  const activeStep = isReadOnly ? currentGroup.activeStep : localStep;

  const handleStepSelect = (step: StepNumber) => {
    setLocalStep(step);
    if (!isReadOnly) {
      onPatchGroup(session.groupId, { activeStep: step });
    }
  };

  return (
    <div className="min-h-screen bg-[#0F2942] text-[#0F2942]">
      {/* Compact Top Bar with Rotating 3D Hex Mini-Island */}
      <header className="sticky top-0 z-30 border-b border-[#0F2942]/20 bg-[#F4A261] px-4 py-2.5 shadow-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <MiniHexIslandNav />
            <div className="min-w-0">
              <div className="truncate font-display text-sm font-bold text-[#0F2942] md:text-base">
                重返龜山島：消逝聚落與 AR 未來建築實驗室
              </div>
              <div className="flex items-center gap-2 text-xs text-[#0F2942]">
                <span className="rounded bg-[#0F2942]/12 px-1.5 py-0.5 font-bold text-[#0F2942]">
                  {currentGroup.groupName}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-medium">
                  {isReadOnly ? (
                    <>
                      <Eye className="h-3 w-3 text-[#0F2942]" /> 組員檢視模式（即時同步）
                    </>
                  ) : (
                    <>
                      <Pencil className="h-3 w-3 text-[#0F2942]" />{' '}
                      {session.role === 'repA' ? '代表 A 編輯中' : '代表 B 編輯中'}
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Step 1 ~ 4 Navigation */}
          <nav className="flex items-center gap-1.5 overflow-x-auto" aria-label="探究步驟導覽">
            {STEP_TABS.map((tab) => {
              const active = activeStep === tab.step;
              return (
                <button
                  key={tab.step}
                  type="button"
                  onClick={() => handleStepSelect(tab.step)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0F2942] text-white shadow-sm'
                      : 'text-[#0F2942] hover:bg-[#0F2942]/12'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Actions: Group Switch, Outpost, Export, Home */}
          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label="切換瀏覽組別"
              value={session.groupId}
              onChange={(e) => onChangeSessionGroup(e.target.value as GroupId)}
              className="rounded-lg border border-[#0F2942]/25 bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-[#0F2942]"
            >
              {GROUP_META.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onGoOutpost}
              className="inline-flex items-center gap-1 rounded-lg border border-[#0F2942]/25 bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-white whitespace-nowrap"
            >
              <UserCheck className="h-3.5 w-3.5 text-[#2A9D8F]" />
              切換身分
            </button>
            <button
              type="button"
              onClick={() => exportGroupsA4Html(groups)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#0F2942]/25 bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-white whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5 text-[#2A9D8F]" />
              學習歷程匯出
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0F2942] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#193d61] whitespace-nowrap"
            >
              <Home className="h-3.5 w-3.5 text-[#F4A261]" />
              返回首頁
            </button>
          </div>
        </div>
      </header>

      {/* Active Step Content */}
      <main className="mx-auto max-w-[1440px] px-5 py-6 pb-24">
        {activeStep === 1 && (
          <Step1SiteSelection
            group={currentGroup}
            allGroups={groups}
            isReadOnly={isReadOnly}
            onPatchGroup={(patch) => onPatchGroup(session.groupId, patch)}
            onFieldFocus={(field) => onFieldFocus(session.groupId, field)}
          />
        )}
        {activeStep === 2 && (
          <Step2LandscapeMemory
            group={currentGroup}
            isReadOnly={isReadOnly}
            onPatchGroup={(patch) => onPatchGroup(session.groupId, patch)}
            onFieldFocus={(field) => onFieldFocus(session.groupId, field)}
          />
        )}
        {activeStep === 3 && (
          <Step3FutureArchLab
            group={currentGroup}
            isReadOnly={isReadOnly}
            onPatchGroup={(patch) => onPatchGroup(session.groupId, patch)}
          />
        )}
        {activeStep === 4 && (
          <Step4ArProposal
            group={currentGroup}
            allGroups={groups}
            isReadOnly={isReadOnly}
            onPatchGroup={(patch) => onPatchGroup(session.groupId, patch)}
            onFieldFocus={(field) => onFieldFocus(session.groupId, field)}
          />
        )}
      </main>

      {/* Bottom-Right Animal Task Hint Bubble */}
      <div className="fixed right-5 bottom-5 z-30 max-w-xs">
        <div className="rounded-2xl border border-[#0F2942]/20 bg-white/95 shadow-lg">
          <button
            type="button"
            onClick={() => setHintExpanded((e) => !e)}
            className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left"
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">{animal.emoji}</span>
              <div>
                <div className="text-xs font-bold text-[#0F2942]">
                  {animal.name} · {animal.title}
                </div>
                <div className="text-[11px] text-[#2A9D8F] font-semibold">專屬動物任務提示</div>
              </div>
            </div>
            {hintExpanded ? (
              <ChevronDown className="h-4 w-4 text-[#4A5568]" />
            ) : (
              <ChevronUp className="h-4 w-4 text-[#4A5568]" />
            )}
          </button>
          {hintExpanded && (
            <div className="border-t border-[#0F2942]/12 px-4 py-3 text-xs leading-relaxed text-[#4A5568]">
              {animal.hintBubble}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
