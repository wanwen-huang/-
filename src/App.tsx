import { useCallback, useEffect, useState } from 'react';
import { DioramaLanding } from './components/DioramaLanding';
import { GroupWorkspace } from './components/GroupWorkspace';
import { OutpostPortal } from './components/OutpostPortal';
import { createDefaultGroupState, DEFAULT_AVATAR } from './data/guishanData';
import type { AvatarConfig, GroupId, GroupState, LandmarkId, UserSession } from './types/project';

type AppView = 'landing' | 'outpost' | 'workspace';

const SESSION_KEY = 'guishan_pbl_session_v1';

function loadSession(): UserSession {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as UserSession;
      return {
        ...parsed,
        avatar: parsed.avatar ? { ...DEFAULT_AVATAR, ...parsed.avatar } : DEFAULT_AVATAR,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    animalId: 'explorer',
    groupId: 'group1',
    role: 'repA',
    displayName: '登島探索員',
    passcodeVerified: false,
    avatar: DEFAULT_AVATAR,
  };
}

function createInitialGroups(): Record<GroupId, GroupState> {
  return {
    group1: createDefaultGroupState('group1'),
    group2: createDefaultGroupState('group2'),
    group3: createDefaultGroupState('group3'),
    group4: createDefaultGroupState('group4'),
  };
}

export default function App() {
  const [view, setView] = useState<AppView>('landing');
  const [session, setSession] = useState<UserSession>(() => loadSession());
  const [groups, setGroups] = useState<Record<GroupId, GroupState>>(createInitialGroups);

  // Save session to sessionStorage on change
  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // ignore
    }
  }, [session]);

  // Connect to SSE real-time classroom sync stream
  useEffect(() => {
    let active = true;

    fetch('/api/groups')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setGroups(data as Record<GroupId, GroupState>);
        }
      })
      .catch(() => {});

    const es = new EventSource('/api/stream');
    es.addEventListener('init', (evt) => {
      if (!active) return;
      try {
        const parsed = JSON.parse((evt as MessageEvent).data) as Record<GroupId, GroupState>;
        setGroups(parsed);
      } catch {
        // ignore
      }
    });

    es.addEventListener('group-update', (evt) => {
      if (!active) return;
      try {
        const updated = JSON.parse((evt as MessageEvent).data) as GroupState;
        setGroups((prev) => ({
          ...prev,
          [updated.groupId]: updated,
        }));
      } catch {
        // ignore
      }
    });

    return () => {
      active = false;
      es.close();
    };
  }, []);

  const handlePatchGroup = useCallback(
    (groupId: GroupId, patch: Partial<GroupState>) => {
      setGroups((prev) => {
        const current = prev[groupId];
        const optimistic: GroupState = {
          ...current,
          ...patch,
          dimensions: patch.dimensions
            ? { ...current.dimensions, ...patch.dimensions }
            : current.dimensions,
          futureLab: patch.futureLab
            ? { ...current.futureLab, ...patch.futureLab }
            : current.futureLab,
          arChecklist: patch.arChecklist
            ? { ...current.arChecklist, ...patch.arChecklist }
            : current.arChecklist,
          updatedAt: Date.now(),
        };
        return { ...prev, [groupId]: optimistic };
      });

      fetch(`/api/groups/${groupId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      }).catch(() => {});
    },
    []
  );

  const handleFieldFocus = useCallback(
    (groupId: GroupId, field: string | null) => {
      if (session.role === 'viewer') return;
      fetch(`/api/groups/${groupId}/lock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slot: session.role,
          field,
          holderName: session.displayName,
        }),
      }).catch(() => {});
    },
    [session.role, session.displayName]
  );

  if (view === 'landing') {
    return (
      <DioramaLanding
        groups={groups}
        activeGroupId={session.groupId}
        explorerName={session.displayName}
        avatarConfig={session.avatar || DEFAULT_AVATAR}
        onUpdateExplorerName={(displayName) =>
          setSession((s) => ({ ...s, displayName }))
        }
        onUpdateAvatar={(avatar: AvatarConfig) =>
          setSession((s) => ({ ...s, avatar }))
        }
        onSelectGroup={(groupId) => setSession((s) => ({ ...s, groupId }))}
        onGoToOutpost={() => setView('outpost')}
        onQuickEnterMap={(landmark?: LandmarkId) => {
          if (landmark) {
            handlePatchGroup(session.groupId, {
              selectedLandmark: landmark,
              dimensions: {
                ...groups[session.groupId].dimensions,
                dim1Env: landmark,
              },
            });
          }
          setView('workspace');
        }}
      />
    );
  }

  if (view === 'outpost') {
    return (
      <OutpostPortal
        groups={groups}
        session={session}
        onCompleteOutpost={(nextSession) => {
          setSession(nextSession);
          setView('workspace');
        }}
        onBackHome={() => setView('landing')}
      />
    );
  }

  return (
    <GroupWorkspace
      groups={groups}
      session={session}
      onPatchGroup={handlePatchGroup}
      onFieldFocus={handleFieldFocus}
      onChangeSessionGroup={(groupId) => setSession((s) => ({ ...s, groupId }))}
      onBackHome={() => setView('landing')}
      onGoOutpost={() => setView('outpost')}
    />
  );
}
