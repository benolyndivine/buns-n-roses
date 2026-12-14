import { useRef, useState } from 'react';
import { MapPin, ListChecks, BarChart3, LayoutGrid, Settings } from 'lucide-react';

const CAPSULE_TABS = ['map', 'queue', 'dashboard', 'layout'];

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export default function LiquidTabBar({
  activeTab,
  readyCount,
  lockedCount,
  isMobileLandscape,
  isRotated90,
  onChangeTab,
}) {
  const capsuleRef = useRef(null);
  const pointerStateRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    moved: false,
  });

  const [dragProgress, setDragProgress] = useState(null);

  const tabCount = CAPSULE_TABS.length;
  const maxIdx = tabCount - 1;

  const computeProgress = (clientX, clientY) => {
    const el = capsuleRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();

    let raw;
    if (isRotated90) {
      const span = Math.max(1, rect.width - 8);
      raw = ((rect.right - 4 - clientX) / span) * tabCount - 0.5;
    } else if (isMobileLandscape) {
      const span = Math.max(1, rect.height - 8);
      raw = ((clientY - (rect.top + 4)) / span) * tabCount - 0.5;
    } else {
      const span = Math.max(1, rect.width - 8);
      raw = ((clientX - (rect.left + 4)) / span) * tabCount - 0.5;
    }
    return clamp(raw, 0, maxIdx);
  };

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    pointerStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
  };

  const handlePointerMove = (e) => {
    const st = pointerStateRef.current;
    if (!st.active || st.pointerId !== e.pointerId) return;

    const dist = Math.hypot(e.clientX - st.startX, e.clientY - st.startY);
    if (!st.moved && dist < 5) return;

    if (!st.moved) {
      st.moved = true;
      capsuleRef.current?.setPointerCapture?.(e.pointerId);
    }
    const nextProgress = computeProgress(e.clientX, e.clientY);
    setDragProgress(nextProgress);

    const nearestTab = CAPSULE_TABS[Math.round(nextProgress)];
    if (nearestTab && nearestTab !== activeTab) {
      onChangeTab(nearestTab);
    }
  };

  const finishDrag = (e) => {
    const st = pointerStateRef.current;
    if (!st.active || st.pointerId !== e.pointerId) return;
    if (st.moved) {
      try {
        capsuleRef.current?.releasePointerCapture?.(e.pointerId);
      } catch {
        // Ignore if not captured
      }
      const finalProgress = computeProgress(e.clientX, e.clientY);
      const targetTab = CAPSULE_TABS[Math.round(finalProgress)];
      if (targetTab) {
        onChangeTab(targetTab);
      }
    }

    pointerStateRef.current.active = false;
    setDragProgress(null);
  };

  const activeIdx =
    dragProgress !== null
      ? dragProgress
      : Math.max(0, CAPSULE_TABS.indexOf(activeTab));

  const highlightedTab =
    dragProgress !== null ? CAPSULE_TABS[Math.round(dragProgress)] : activeTab;

  return (
    <nav className="ios-tabbar" aria-label="Main navigation">
      <div
        ref={capsuleRef}
        className={`ios-tabbar-capsule ${dragProgress !== null ? 'is-dragging' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        <span
          className={`tab-lens ${dragProgress !== null ? 'is-dragging' : ''}`}
          aria-hidden="true"
          style={{
            opacity: activeTab === 'settings' && dragProgress === null ? 0 : 1,
            '--tab-idx': activeIdx,
          }}
        />

        <button
          type="button"
          className={`tab-item ${highlightedTab === 'map' ? 'active' : ''}`}
          onClick={() => {
            if (!pointerStateRef.current.moved) onChangeTab('map');
          }}
        >
          <MapPin size={19} />
          <span>Map</span>
        </button>

        <button
          type="button"
          className={`tab-item ${highlightedTab === 'queue' ? 'active' : ''}`}
          onClick={() => {
            if (!pointerStateRef.current.moved) onChangeTab('queue');
          }}
        >
          <ListChecks size={19} />
          <span>Queue</span>
          {(readyCount > 0 || lockedCount > 0) && (
            <span
              className="tab-badge"
              style={readyCount === 0 ? { background: 'var(--ios-amber)' } : undefined}
            >
              {readyCount > 0 ? readyCount : lockedCount}
            </span>
          )}
        </button>

        <button
          type="button"
          className={`tab-item ${highlightedTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => {
            if (!pointerStateRef.current.moved) onChangeTab('dashboard');
          }}
        >
          <BarChart3 size={19} />
          <span>Dashboard</span>
        </button>

        <button
          type="button"
          className={`tab-item ${highlightedTab === 'layout' ? 'active' : ''}`}
          onClick={() => {
            if (!pointerStateRef.current.moved) onChangeTab('layout');
          }}
        >
          <LayoutGrid size={19} />
          <span>Layout</span>
        </button>
      </div>

      <button
        type="button"
        className={`tab-orb-btn ${activeTab === 'settings' ? 'active' : ''}`}
        aria-label="Settings"
        title="Settings & Themes"
        onClick={() => onChangeTab('settings')}
      >
        <Settings size={21} />
      </button>
    </nav>
  );
}
