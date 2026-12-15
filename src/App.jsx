import { useEffect, useMemo, useState } from 'react';
import {
  MapPin,
  LayoutGrid,
  Settings,
  Search,
  Lock,
  Plus,
  RotateCcw,
  Maximize2,
  Minimize2,
  Unlock,
  Coffee,
  ZoomIn,
  ZoomOut,
  X,
  RotateCw,
  UtensilsCrossed,
  BarChart3,
} from 'lucide-react';
import {
  TABLE_NUMBERS,
  STATUS_META,
  areTablesShortDistance,
  computeExtraChairsForGuests,
  createDefaultCafeState,
} from './data/floorPlan';
import { calculateBill, formatOrderSummary } from './data/menu';
import { getIndiaDateParts, resolveIndianTheme } from './data/indianThemes';
import { persistCafeState, subscribeCafeState } from './firebase';
import FloorMap from './components/FloorMap';
import TableActionSheet from './components/TableActionSheet';
import ServeQueuePanel from './components/ServeQueuePanel';
import SettingsPanel from './components/SettingsPanel';
import LiquidTabBar from './components/LiquidTabBar';
import MenuBillModal from './components/MenuBillModal';
import DashboardView from './components/DashboardView';

const THEME_STORAGE_KEY = 'bnr_theme_mode';
const INDIAN_THEME_PREF_KEY = 'bnr_indian_theme_pref';
const DEVICE_STORAGE_KEY = 'bnr_device_name';
const MOBILE_LANDSCAPE_KEY = 'bnr_mobile_landscape';

export default function App() {
  const [cafeState, setCafeState] = useState(() => createDefaultCafeState());
  const [syncStatus, setSyncStatus] = useState({
    mode: 'local',
    connected: false,
    label: 'Local Mode',
    detail: 'Syncing locally',
  });
  const [syncRevision, setSyncRevision] = useState(0);

  const [activeTab, setActiveTab] = useState('map'); // 'map' | 'queue' | 'dashboard' | 'layout' | 'settings'
  const [activeFloor, setActiveFloor] = useState('main'); // 'main' | 'cafe'
  const [selectedTableId, setSelectedTableId] = useState(null);
  const [menuModalTableId, setMenuModalTableId] = useState(null);
  const [returnToTableAfterMenu, setReturnToTableAfterMenu] = useState(false);
  const [spottedTableId, setSpottedTableId] = useState(null);
  const [toast, setToast] = useState(null);

  const [fitMobile, setFitMobile] = useState(true);
  const [zoomScale, setZoomScale] = useState(1);
  const [mobileLocatorOpen, setMobileLocatorOpen] = useState(false);

  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  const [mobileLandscape, setMobileLandscape] = useState(() => {
    const saved = localStorage.getItem(MOBILE_LANDSCAPE_KEY);
    return saved === null ? true : saved === 'true';
  });

  const [themeMode, setThemeMode] = useState(
    () => localStorage.getItem(THEME_STORAGE_KEY) || 'light'
  );
  const [indianThemePref, setIndianThemePref] = useState(
    () => localStorage.getItem(INDIAN_THEME_PREF_KEY) || 'auto'
  );
  const [deviceName, setDeviceName] = useState(
    () => localStorage.getItem(DEVICE_STORAGE_KEY) || 'Service Staff'
  );
  const [tickNow, setTickNow] = useState(() => Date.now());

  const resolvedIndianTheme = useMemo(
    () => resolveIndianTheme(indianThemePref, new Date(tickNow)),
    [indianThemePref, tickNow]
  );
  const autoDetectedTheme = useMemo(
    () => resolveIndianTheme('auto', new Date(tickNow)),
    [tickNow]
  );

  // Apply Light / Dark / System + Indian Season/Festival Liquid Glass palette
  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    localStorage.setItem(INDIAN_THEME_PREF_KEY, indianThemePref);

    const apply = () => {
      const resolvedBrightness =
        themeMode === 'system'
          ? window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light'
          : themeMode;
      document.documentElement.setAttribute('data-theme', resolvedBrightness);

      const palette = resolvedIndianTheme.theme[resolvedBrightness] || resolvedIndianTheme.theme.light;
      const rootStyle = document.documentElement.style;
      rootStyle.setProperty('--rose', palette.accent);
      rootStyle.setProperty('--rose-deep', palette.accentDeep);
      rootStyle.setProperty('--rose-soft', `color-mix(in srgb, ${palette.accent} 17%, transparent)`);
      rootStyle.setProperty('--theme-secondary', palette.secondary);
      rootStyle.setProperty('--bg-app', palette.bgApp);
      rootStyle.setProperty('--bg-canvas', palette.bgCanvas);
      rootStyle.setProperty('--orb-1', palette.orb1);
      rootStyle.setProperty('--orb-2', palette.orb2);
      rootStyle.setProperty('--orb-3', palette.orb3);
    };
    apply();
    if (themeMode === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener?.('change', apply);
      return () => mq.removeEventListener?.('change', apply);
    }
  }, [themeMode, indianThemePref, resolvedIndianTheme]);

  useEffect(() => {
    localStorage.setItem(DEVICE_STORAGE_KEY, deviceName);
  }, [deviceName]);

  useEffect(() => {
    localStorage.setItem(MOBILE_LANDSCAPE_KEY, String(mobileLandscape));
  }, [mobileLandscape]);

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    const onVisChange = () => {
      if (document.visibilityState === 'visible') setTickNow(Date.now());
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, []);

  // Refresh waiting timers & auto-check Indian season/festival date every 30s
  useEffect(() => {
    const id = setInterval(() => setTickNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  // Subscribe to Firebase Firestore or Local Sync
  useEffect(() => {
    const unsub = subscribeCafeState(
      (data) => setCafeState(data),
      (status) => setSyncStatus(status)
    );
    return unsub;
  }, [syncRevision]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  };

  const commitState = async (updater, actionDesc = '', historyUpdater = null) => {
    setCafeState((prev) => {
      const nextTables = typeof updater === 'function' ? updater(prev.tables) : updater;
      const prevHistory = prev.orderHistory || [];
      const nextHistory = historyUpdater
        ? typeof historyUpdater === 'function'
          ? historyUpdater(prevHistory)
          : historyUpdater
        : prevHistory;
      const nextState = {
        version: (prev.version || 2) + 1,
        lastAction: actionDesc,
        tables: nextTables,
        orderHistory: nextHistory,
      };
      persistCafeState(nextState).catch((err) => {
        console.error('Persist error:', err);
        showToast('Saved locally (check Firebase connection)');
      });
      return nextState;
    });
  };

  const tables = useMemo(() => cafeState.tables || [], [cafeState.tables]);
  const orderHistory = useMemo(() => cafeState.orderHistory || [], [cafeState.orderHistory]);
  const selectedTable = tables.find((t) => t.id === selectedTableId) || null;
  const spottedTable = tables.find((t) => t.id === spottedTableId) || null;
  const editLayoutMode = activeTab === 'layout';

  // Map tableNumber -> table object for quick lookup (ignore hidden merged children)
  const numberToTable = useMemo(() => {
    const map = new Map();
    tables.forEach((t) => {
      if (!t.mergedInto && t.tableNumber !== null && t.tableNumber !== undefined) {
        map.set(t.tableNumber, t);
      }
    });
    return map;
  }, [tables]);

  const readyCount = tables.filter((t) => !t.mergedInto && t.locked && t.status === 'ready').length;
  const lockedCount = tables.filter((t) => !t.mergedInto && t.locked).length;

  const locateAndSwitchFloor = (tableId) => {
    const tbl = tables.find((t) => t.id === tableId);
    if (tbl) {
      setActiveFloor(tbl.floor || 'main');
    }
    setSpottedTableId(tableId);
    setActiveTab('map');
  };

  // Tap a table number chip in the Quick Locator Bar
  const handleQuickLocateNumber = (num) => {
    const target = numberToTable.get(num);
    if (!target) {
      showToast(`Table #${num} isn't placed yet — tap any open table to assign #${num}`);
      setActiveTab('map');
      return;
    }
    if (spottedTableId === target.id) {
      setSpottedTableId(null);
      return;
    }
    locateAndSwitchFloor(target.id);
  };

  // Assign or swap a table number onto a table
  const handleAssignNumber = (tableId, nextNumber) => {
    commitState((prevTables) => {
      const targetTable = prevTables.find((t) => t.id === tableId);
      if (!targetTable || targetTable.locked) return prevTables;

      if (nextNumber === null) {
        return prevTables.map((t) =>
          t.id === tableId ? { ...t, tableNumber: null } : t
        );
      }

      const currentOwner = prevTables.find(
        (t) => !t.mergedInto && t.tableNumber === nextNumber && t.id !== tableId
      );
      if (currentOwner && currentOwner.locked) {
        showToast(`Table #${nextNumber} is locked on another table`);
        return prevTables;
      }

      const previousNumOnTarget = targetTable.tableNumber;

      return prevTables.map((t) => {
        if (t.id === tableId) {
          return { ...t, tableNumber: nextNumber };
        }
        // Swap unlocked numbers cleanly so no duplicates occur
        if (currentOwner && t.id === currentOwner.id) {
          return { ...t, tableNumber: previousNumOnTarget ?? null };
        }
        return t;
      });
    }, `Assigned table #${nextNumber}`);
  };

  const handleLockTable = (tableId, { guests, note, lockedBy }) => {
    commitState(
      (prevTables) =>
        prevTables.map((t) =>
          t.id === tableId
            ? {
                ...t,
                locked: true,
                status: 'ordered',
                guests,
                extraChairs: computeExtraChairsForGuests(t, guests),
                extraChair: null,
                note,
                lockedAt: Date.now(),
                lockedBy,
              }
            : t
        ),
      'Locked customer table'
    );
    const tbl = tables.find((t) => t.id === tableId);
    const label = tbl?.tableNumber
      ? `Table #${tbl.tableNumber}`
      : tbl?.fixedLabel || 'Table';
    showToast(`${label} locked for customer`);
    setSelectedTableId(null);
  };

  const handleReserveTable = (
    tableId,
    { platform, customerName, timeSlot, guests, note, lockedBy }
  ) => {
    commitState(
      (prevTables) =>
        prevTables.map((t) =>
          t.id === tableId
            ? {
                ...t,
                locked: true,
                status: 'reserved',
                reservedPlatform: platform,
                reservedName: customerName,
                reservedTime: timeSlot,
                guests,
                extraChairs: computeExtraChairsForGuests(t, guests),
                extraChair: null,
                note,
                lockedAt: Date.now(),
                lockedBy,
              }
            : t
        ),
      `Reserved via ${platform}`
    );
    const tbl = tables.find((t) => t.id === tableId);
    const label = tbl?.fixedLabel || (tbl?.tableNumber ? `Table #${tbl.tableNumber}` : 'Table');
    showToast(`${label} locked as Reserved (${platform})`);
    setSelectedTableId(null);
  };

  const handleSeatReservation = (tableId) => {
    commitState(
      (prevTables) =>
        prevTables.map((t) =>
          t.id === tableId
            ? {
                ...t,
                locked: true,
                status: 'ordered',
                lockedAt: Date.now(),
              }
            : t
        ),
      'Seated reserved guest'
    );
    showToast('Reserved guest seated • Order started');
    setSelectedTableId(null);
  };

  const handleSetStatus = (tableId, status) => {
    commitState(
      (prevTables) =>
        prevTables.map((t) => (t.id === tableId ? { ...t, status } : t)),
      `Updated table status to ${status}`
    );
    const tbl = tables.find((t) => t.id === tableId);
    const label = STATUS_META[status]?.label || status;
    showToast(`Table #${tbl?.tableNumber || ''} → ${label}`);
  };

  const handleUnlockAndClear = (tableId) => {
    commitState(
      (prevTables) =>
        prevTables.map((t) =>
          t.id === tableId
            ? {
                ...t,
                tableNumber: null,
                locked: false,
                status: 'empty',
                guests: 0,
                note: '',
                lockedAt: null,
                lockedBy: '',
                reservedPlatform: null,
                reservedName: '',
                reservedTime: '',
                extraChair: null,
                extraChairs: [],
                orderItems: [],
                discountPct: 0,
              }
            : t
        ),
      'Unlocked and freed table'
    );
    showToast('Table unlocked & number returned to free pool');
    setSelectedTableId(null);
  };

  const handlePayAndCloseForCleaning = (tableId, paymentMethod = 'UPI') => {
    const target = tables.find((t) => t.id === tableId);
    if (!target) return;
    const bill = calculateBill(
      target.orderItems || [],
      target.gstRate ?? 5,
      target.discountPct ?? 0
    );

    const completedRecord = {
      id: `ord-${Date.now()}`,
      tableId: target.id,
      tableNumber: target.tableNumber,
      fixedLabel: target.fixedLabel || null,
      zone: target.zone,
      guests: target.guests || target.seats || 2,
      orderItems: target.orderItems || [],
      note: target.note || '',
      subtotal: bill.subtotal,
      discountAmount: bill.discountAmount,
      gstAmount: bill.gstAmount,
      amountReceived: bill.grandTotal,
      paymentMethod,
      paidAt: Date.now(),
      istDate: getIndiaDateParts().iso,
      paidBy: deviceName || 'Staff',
    };

    commitState(
      (prevTables) =>
        prevTables.map((t) =>
          t.id === tableId
            ? {
                ...t,
                tableNumber: null,
                locked: false,
                status: 'cleaning',
                guests: 0,
                note: '',
                lockedAt: null,
                lockedBy: '',
                extraChair: null,
                extraChairs: [],
                orderItems: [],
                discountPct: 0,
              }
            : t
        ),
      `Paid ₹${bill.grandTotal} (${paymentMethod}) & closed for wiping`,
      (prevHistory) => [completedRecord, ...prevHistory]
    );

    if (spottedTableId === tableId) setSpottedTableId(null);
    setSelectedTableId(null);
    showToast(`Bill ₹${bill.grandTotal} paid • Table closed for wiping`);
  };

  const handleFinishCleaning = (tableId) => {
    const target = tables.find((t) => t.id === tableId);
    const wasMerged = Boolean(target?.mergedBox && target?.mergedTableIds?.length > 1);

    commitState(
      (prevTables) =>
        prevTables.map((t) => {
          if (t.id === tableId || t.mergedInto === tableId) {
            return {
              ...t,
              tableNumber: null,
              locked: false,
              status: 'empty',
              guests: 0,
              note: '',
              lockedAt: null,
              lockedBy: '',
              extraChair: null,
              extraChairs: [],
              orderItems: [],
              discountPct: 0,
              mergedTableIds: null,
              mergedBox: null,
              mergedBaseSeats: null,
              mergedSeats: null,
              mergedLabel: null,
              mergedInto: null,
            };
          }
          return t;
        }),
      wasMerged ? 'Table wiped, split & re-opened' : 'Table wiped & re-opened'
    );
    setSelectedTableId(null);
    showToast(
      wasMerged
        ? 'Wiped & split merged tables back to normal'
        : 'Table wiped clean & ready for next customer'
    );
  };

  const handleClearOrderHistory = () => {
    commitState((prev) => prev, 'Cleared dashboard order history', []);
    showToast('Dashboard history cleared');
  };

  const handleSetExtraChairs = (tableId, sides = []) => {
    const cleanSides = Array.from(new Set(sides));
    commitState(
      (prevTables) =>
        prevTables.map((t) =>
          t.id === tableId
            ? { ...t, extraChairs: cleanSides, extraChair: cleanSides[0] || null }
            : t
        ),
      cleanSides.length > 0
        ? `Updated extra chairs (${cleanSides.join(', ')})`
        : 'Removed extra chairs'
    );
  };

  const handleSaveTableOrder = (tableId, { orderItems, gstRate, discountPct }) => {
    commitState(
      (prevTables) =>
        prevTables.map((t) => {
          if (t.id !== tableId) return t;
          const summary = formatOrderSummary(orderItems);
          return {
            ...t,
            orderItems,
            gstRate,
            discountPct,
            note: summary || '',
          };
        }),
      'Updated table menu order'
    );
  };

  const handleUpdateTableMeta = (tableId, patch) => {
    commitState(
      (prevTables) =>
        prevTables.map((t) => (t.id === tableId ? { ...t, ...patch } : t)),
      'Updated table details'
    );
    showToast('Updated');
  };

  const handleMoveTable = (tableId, x, y) => {
    commitState(
      (prevTables) =>
        prevTables.map((t) => {
          if (t.id !== tableId) return t;
          if (t.mergedBox) {
            return { ...t, mergedBox: { ...t.mergedBox, x, y } };
          }
          return { ...t, x, y };
        }),
      'Moved table position'
    );
  };

  const handleMergeTables = (primaryId, preset) => {
    commitState((prevTables) => {
      const members = preset.memberIds
        .map((id) => prevTables.find((t) => t.id === id))
        .filter(Boolean);
      if (members.length < 2) return prevTables;
      if (members.some((m) => m.locked || m.mergedInto || m.mergedBox)) {
        showToast('Unlock or split tables first before merging');
        return prevTables;
      }
      if (!areTablesShortDistance(members)) {
        showToast('Long distance tables cannot be merged');
        return prevTables;
      }

      const minLeft = Math.min(...members.map((m) => m.x - m.w / 2));
      const maxRight = Math.max(...members.map((m) => m.x + m.w / 2));
      const minTop = Math.min(...members.map((m) => m.y - m.h / 2));
      const maxBottom = Math.max(...members.map((m) => m.y + m.h / 2));

      const mergedBox = {
        x: Number(((minLeft + maxRight) / 2).toFixed(2)),
        y: Number(((minTop + maxBottom) / 2).toFixed(2)),
        w: Number((maxRight - minLeft).toFixed(2)),
        h: Number((maxBottom - minTop).toFixed(2)),
        orientation: preset.orientation,
      };

      const primary = prevTables.find((t) => t.id === primaryId) || members[0];
      const mergedBaseSeats = members.reduce((sum, m) => sum + (m.seats || 4), 0);
      const inheritedNum =
        primary.tableNumber ??
        members.find((m) => m.tableNumber !== null && m.tableNumber !== undefined)?.tableNumber ??
        null;

      return prevTables.map((t) => {
        if (!preset.memberIds.includes(t.id)) return t;
          if (t.id === primary.id) {
            return {
              ...t,
              tableNumber: inheritedNum,
              mergedTableIds: [...preset.memberIds],
              mergedBox,
              mergedBaseSeats,
              mergedSeats: preset.defaultGuests,
              mergedLabel: preset.label,
              mergedInto: null,
              extraChair: null,
              extraChairs: [],
            };
          }
          return {
            ...t,
            tableNumber: null,
            mergedInto: primary.id,
            mergedTableIds: null,
            mergedBox: null,
            mergedBaseSeats: null,
            extraChair: null,
            extraChairs: [],
          };
      });
    }, `Merged ${preset.label}`);
    showToast(`Merged: ${preset.label} (6–15 guests)`);
  };

  const handleUnmergeTable = (primaryId) => {
    commitState(
      (prevTables) =>
        prevTables.map((t) => {
          if (t.id === primaryId) {
            return {
              ...t,
              mergedTableIds: null,
              mergedBox: null,
              mergedSeats: null,
              mergedLabel: null,
              mergedInto: null,
            };
          }
          if (t.mergedInto === primaryId) {
            return {
              ...t,
              mergedInto: null,
              mergedTableIds: null,
              mergedBox: null,
              mergedSeats: null,
              mergedLabel: null,
            };
          }
          return t;
        }),
      'Split merged tables'
    );
    showToast('Split merged tables back to normal');
  };

  const handleAddExtraTable = () => {
    const usedNums = new Set(tables.map((t) => t.tableNumber).filter(Boolean));
    const nextSpare = TABLE_NUMBERS.find((n) => !usedNums.has(n)) ?? null;
    const newId = `t-custom-${Date.now()}`;
    const newTable = {
      id: newId,
      floor: activeFloor,
      zone: activeFloor === 'cafe' ? 'Upstairs Custom' : 'Custom Spot',
      shape: 'rect',
      seats: 4,
      chairLayout: 'sides-4',
      x: 50,
      y: 20,
      w: 7.4,
      h: 10.6,
      tableNumber: nextSpare,
      locked: false,
      status: 'empty',
      guests: 0,
      note: '',
      lockedAt: null,
      lockedBy: '',
      isCustom: true,
    };
    commitState((prev) => [...prev, newTable], 'Added extra table');
    showToast(
      nextSpare
        ? `Added extra table with #${nextSpare} — drag to place it`
        : 'Added extra table — drag to place it'
    );
  };

  const handleDeleteCustomTable = (tableId) => {
    commitState((prev) => prev.filter((t) => t.id !== tableId), 'Removed custom table');
    setSelectedTableId(null);
    showToast('Custom table removed');
  };

  const handleClearUnlockedNumbers = () => {
    commitState(
      (prev) =>
        prev.map((t) => (t.locked ? t : { ...t, tableNumber: null })),
      'Cleared unlocked table numbers'
    );
    showToast('Cleared unlocked numbers (locked tables kept safe)');
  };

  const handleUnlockAll = () => {
    commitState(
      (prev) =>
        prev.map((t) => ({
          ...t,
          tableNumber: null,
          locked: false,
          status: 'empty',
          guests: 0,
          note: '',
          lockedAt: null,
          lockedBy: '',
          reservedPlatform: null,
          reservedName: '',
          reservedTime: '',
          extraChair: null,
          extraChairs: [],
          orderItems: [],
          discountPct: 0,
        })),
      'Unlocked all tables'
    );
    setSpottedTableId(null);
    showToast('All tables unlocked');
  };

  const handleResetPrototypeLayout = () => {
    const def = createDefaultCafeState();
    commitState(def.tables, 'Restored Buns N Roses prototype layout');
    setSpottedTableId(null);
    setSelectedTableId(null);
    showToast('Restored original Buns N Roses layout');
  };

  const isMobileDevice = Math.min(viewport.w, viewport.h) < 600;
  const isNaturalMobileLandscape = isMobileDevice && viewport.w > viewport.h;
  const isRotated90 = isMobileDevice && mobileLandscape && viewport.h > viewport.w;
  const isMobileLandscape = isNaturalMobileLandscape || isRotated90;

  return (
    <div
      className={[
        'app-shell',
        isMobileDevice ? 'is-mobile-device' : '',
        isMobileLandscape ? 'is-mobile-landscape' : '',
        isRotated90 ? 'force-landscape' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="liquid-ambient-bg" aria-hidden="true">
        <span className="liquid-orb orb-1" />
        <span className="liquid-orb orb-2" />
        <span className="liquid-orb orb-3" />
      </div>
      <div className="mobile-landscape-main">
        {/* iOS Top Frosted Navigation Bar (Desktop / Tablet only — hidden on iPhone/mobile to maximize map) */}
      {!isMobileDevice && (
      <header className="ios-navbar">
        <div className="brand-group">
          <div className="brand-icon">
            <Coffee size={20} />
          </div>
          <div className="brand-titles">
            <h1>Buns N Roses</h1>
            <div className="brand-subtitle">
              <button
                type="button"
                className={`sync-pill ${
                  syncStatus.mode === 'firebase'
                    ? 'live'
                    : syncStatus.mode === 'error'
                      ? 'error'
                      : ''
                }`}
                onClick={() => setActiveTab('settings')}
              >
                <span className="sync-dot" />
                {syncStatus.label}
              </button>
              <span className="locked-count-text">• {lockedCount} locked</span>
              <button
                type="button"
                className="festival-pill"
                title={resolvedIndianTheme.theme.subtitle}
                onClick={() => setActiveTab('settings')}
              >
                <span>{resolvedIndianTheme.theme.emoji}</span>
                <span className="festival-pill-label">{resolvedIndianTheme.theme.badge}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Desktop / Tablet Segmented Mode Switcher */}
        <div className="desktop-segmented" role="tablist">
          <button
            type="button"
            className={`seg-btn ${activeTab === 'map' ? 'active' : ''}`}
            onClick={() => setActiveTab('map')}
          >
            <MapPin size={14} /> Floor Map
          </button>
          <button
            type="button"
            className={`seg-btn ${activeTab === 'layout' ? 'active' : ''}`}
            onClick={() => setActiveTab('layout')}
          >
            <LayoutGrid size={14} /> Edit Layout
          </button>
          <button
            type="button"
            className={`seg-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <BarChart3 size={14} /> Dashboard
          </button>
          <button
            type="button"
            className={`seg-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Settings size={14} /> Firebase &amp; App
          </button>
        </div>

        <div className="nav-actions">
          <button
            type="button"
            className="pill-btn active"
            style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
            title="Open Buns N Roses Menu & Bill Calculator"
            onClick={() => {
              setReturnToTableAfterMenu(false);
              setMenuModalTableId('walkin');
            }}
          >
            <UtensilsCrossed size={13} /> Menu<span className="menu-bill-extra"> &amp; Bill</span>
          </button>
          {readyCount > 0 && (
            <button
              type="button"
              className="pill-btn"
              style={{
                background: 'var(--ios-green-soft)',
                color: 'var(--ios-green)',
                borderColor: 'transparent',
              }}
              onClick={() => {
                const firstReady = tables.find((t) => t.locked && t.status === 'ready');
                if (firstReady) {
                  setSpottedTableId(firstReady.id);
                  setActiveTab('map');
                }
              }}
            >
              {readyCount} Ready
            </button>
          )}
          {isMobileLandscape && (activeTab === 'map' || activeTab === 'layout') && (
            <button
              type="button"
              className={`ios-icon-btn ${!fitMobile ? 'primary' : ''}`}
              title={fitMobile ? 'Zoom & Scroll Map' : 'Fit Full Map'}
              aria-label="Toggle map zoom"
              onClick={() => {
                setFitMobile((f) => !f);
                setZoomScale(1);
              }}
            >
              {fitMobile ? <ZoomIn size={15} /> : <Minimize2 size={15} />}
            </button>
          )}
          {isMobileDevice && (
            <button
              type="button"
              className="ios-icon-btn"
              title={mobileLandscape ? 'Switch to Portrait' : 'Switch to Landscape'}
              aria-label="Toggle orientation"
              onClick={() => {
                setMobileLandscape((prev) => {
                  const next = !prev;
                  if (next) {
                    window.screen?.orientation?.lock?.('landscape').catch(() => {});
                  }
                  return next;
                });
              }}
            >
              <RotateCw size={15} />
            </button>
          )}
          <button
            type="button"
            className="ios-icon-btn"
            aria-label="Settings"
            onClick={() => setActiveTab((prev) => (prev === 'settings' ? 'map' : 'settings'))}
          >
            <Settings size={17} />
          </button>
        </div>
      </header>
      )}

      {/* Quick Table Number Locator Strip (1..15, 20) — Desktop / Tablet only */}
      {!isMobileDevice && (
      <div className="locator-bar">
        <div className="locator-label">
          <Search size={13} /> Find No.
        </div>
        <div className="locator-scroll">
          {TABLE_NUMBERS.map((num) => {
            const owner = numberToTable.get(num);
            const isSpotted = owner && spottedTableId === owner.id;
            const statusClass = owner ? `status-${owner.status}` : 'unassigned';
            return (
              <button
                key={num}
                type="button"
                className={`num-pill ${statusClass} ${isSpotted ? 'spotted' : ''}`}
                title={
                  owner
                    ? `Find Table #${num} (${owner.zone})`
                    : `Table #${num} is not placed yet`
                }
                onClick={() => handleQuickLocateNumber(num)}
              >
                <span>{num}</span>
                {owner?.locked && (
                  <span className="num-lock-tiny">
                    <Lock size={9} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      )}

      {/* Main Content Workspace */}
      <main className="main-workspace">
        {/* Floor Map View (shown for 'map' and 'layout' tabs) */}
        {(activeTab === 'map' || activeTab === 'layout') && (
          <>
            <section className="floor-stage">
              {/* Layout Edit Mode Toolbar */}
              {editLayoutMode && (
                <div
                  className="ios-card"
                  style={{
                    padding: '10px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ios-blue)' }}>
                    Edit Mode: Drag tables to move • Tap a table to assign numbers or change shape
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="pill-btn active"
                      onClick={handleAddExtraTable}
                    >
                      <Plus size={13} /> Add Table
                    </button>
                    <button
                      type="button"
                      className="pill-btn"
                      onClick={handleClearUnlockedNumbers}
                    >
                      Clear Open Nos.
                    </button>
                    <button type="button" className="pill-btn" onClick={handleUnlockAll}>
                      <Unlock size={12} /> Unlock All
                    </button>
                    <button
                      type="button"
                      className="pill-btn"
                      onClick={handleResetPrototypeLayout}
                    >
                      <RotateCcw size={12} /> Reset Sketch
                    </button>
                    <button
                      type="button"
                      className="pill-btn"
                      style={{ background: 'var(--ios-green)', color: '#fff', border: 'none' }}
                      onClick={() => setActiveTab('map')}
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}

              {/* Floor Switcher Bar: Desktop/Tablet only (on mobile, floated inside map corner) */}
              {!isMobileDevice && (
                <div className="floor-switcher-bar">
                  <div className="floor-switcher-pills" role="tablist" aria-label="Floor switcher">
                    <button
                      type="button"
                      className={`floor-tab-pill ${activeFloor === 'main' ? 'active' : ''}`}
                      onClick={() => {
                        setActiveFloor('main');
                        setSpottedTableId(null);
                      }}
                    >
                      Main Floor (14)
                    </button>
                    <button
                      type="button"
                      className={`floor-tab-pill ${activeFloor === 'cafe' ? 'active' : ''}`}
                      onClick={() => {
                        setActiveFloor('cafe');
                        setSpottedTableId(null);
                      }}
                    >
                      Upstairs Cafe 1–4 &amp; AC
                    </button>
                  </div>

                  {activeFloor === 'cafe' && (
                    <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)' }}>
                      Tap Round stairs to go downstairs
                    </span>
                  )}
                </div>
              )}

              {/* Compact Floating Map Controls for iPhone / Mobile (0px vertical height overhead) */}
              {isMobileDevice && (
                <>
                  <div className="mobile-map-overlay-left">
                    <div className="floor-switcher-pills mobile-compact" role="tablist" aria-label="Floor switcher">
                      <button
                        type="button"
                        className={`floor-tab-pill ${activeFloor === 'main' ? 'active' : ''}`}
                        onClick={() => {
                          setActiveFloor('main');
                          setSpottedTableId(null);
                        }}
                      >
                        Main
                      </button>
                      <button
                        type="button"
                        className={`floor-tab-pill ${activeFloor === 'cafe' ? 'active' : ''}`}
                        onClick={() => {
                          setActiveFloor('cafe');
                          setSpottedTableId(null);
                        }}
                      >
                        Upstairs
                      </button>
                    </div>
                  </div>

                  <div className="mobile-map-overlay-right">
                    <button
                      type="button"
                      className={`mobile-float-btn ${mobileLocatorOpen || spottedTableId ? 'active' : ''}`}
                      aria-label="Find table number"
                      title="Find table number"
                      onClick={() => setMobileLocatorOpen((o) => !o)}
                    >
                      <Search size={13} />
                    </button>
                    <button
                      type="button"
                      className="mobile-float-btn rose"
                      aria-label="Menu & Bill"
                      title="Menu & Bill"
                      onClick={() => {
                        setReturnToTableAfterMenu(false);
                        setMenuModalTableId('walkin');
                      }}
                    >
                      <UtensilsCrossed size={13} />
                      <span>Menu</span>
                    </button>
                    <button
                      type="button"
                      className={`mobile-float-btn ${!fitMobile ? 'active' : ''}`}
                      aria-label={fitMobile ? 'Zoom & Pan Map' : 'Fit Full Map'}
                      title={fitMobile ? 'Zoom & Pan Map' : 'Fit Full Map'}
                      onClick={() => {
                        setFitMobile((f) => !f);
                        setZoomScale(1);
                      }}
                    >
                      {fitMobile ? <ZoomIn size={13} /> : <Minimize2 size={13} />}
                    </button>
                    {!fitMobile && (
                      <>
                        <button
                          type="button"
                          className="mobile-float-btn"
                          aria-label="Zoom out"
                          onClick={() => setZoomScale((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
                        >
                          <ZoomOut size={13} />
                        </button>
                        <button
                          type="button"
                          className="mobile-float-btn"
                          aria-label="Zoom in"
                          onClick={() => setZoomScale((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
                        >
                          <Plus size={13} />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      className="mobile-float-btn"
                      aria-label="Toggle orientation"
                      title={mobileLandscape ? 'Switch to Portrait' : 'Switch to Landscape'}
                      onClick={() => {
                        setMobileLandscape((prev) => {
                          const next = !prev;
                          if (next) {
                            window.screen?.orientation?.lock?.('landscape').catch(() => {});
                          }
                          return next;
                        });
                      }}
                    >
                      <RotateCw size={13} />
                    </button>
                  </div>

                  {mobileLocatorOpen && (
                    <div className="mobile-locator-popover">
                      <div className="locator-scroll">
                        {TABLE_NUMBERS.map((num) => {
                          const owner = numberToTable.get(num);
                          const isSpotted = owner && spottedTableId === owner.id;
                          const statusClass = owner ? `status-${owner.status}` : 'unassigned';
                          return (
                            <button
                              key={num}
                              type="button"
                              className={`num-pill ${statusClass} ${isSpotted ? 'spotted' : ''}`}
                              onClick={() => {
                                handleQuickLocateNumber(num);
                                setMobileLocatorOpen(false);
                              }}
                            >
                              <span>{num}</span>
                              {owner?.locked && (
                                <span className="num-lock-tiny">
                                  <Lock size={8} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        className="mobile-float-btn"
                        aria-label="Close table finder"
                        onClick={() => setMobileLocatorOpen(false)}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* Spotted Table Beacon Banner */}
              {spottedTable && (
                <div className="spotlight-banner">
                  <div className="spotlight-info">
                    <div className="spotlight-badge">
                      {spottedTable.tableNumber ? `#${spottedTable.tableNumber}` : spottedTable.fixedLabel || '★'}
                    </div>
                    <div className="spotlight-text">
                      <strong>
                        {spottedTable.tableNumber
                          ? spottedTable.fixedLabel
                            ? `${spottedTable.fixedLabel} #${spottedTable.tableNumber}`
                            : `Table #${spottedTable.tableNumber}`
                          : spottedTable.fixedLabel || 'Table'}{' '}
                        — {STATUS_META[spottedTable.status]?.label || 'Open'}
                      </strong>
                      <span>
                        {spottedTable.zone}
                        {spottedTable.note ? ` • ${spottedTable.note}` : ''}
                      </span>
                    </div>
                  </div>
                  <div className="spotlight-actions">
                    <button
                      type="button"
                      className="spotlight-btn solid"
                      onClick={() => setSelectedTableId(spottedTable.id)}
                    >
                      Manage
                    </button>
                    <button
                      type="button"
                      className="spotlight-btn"
                      aria-label="Clear spotlight"
                      onClick={() => setSpottedTableId(null)}
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              )}

              {/* Floor Plan Canvas */}
              <FloorMap
                tables={tables}
                activeFloor={activeFloor}
                spottedTableId={spottedTableId}
                selectedTableId={selectedTableId}
                editLayoutMode={editLayoutMode}
                fitMobile={fitMobile}
                zoomScale={zoomScale}
                isRotated90={isRotated90}
                onSelectTable={(id) => setSelectedTableId(id)}
                onMoveTable={handleMoveTable}
                onSwitchFloor={(floor) => {
                  setActiveFloor(floor);
                  setSpottedTableId(null);
                }}
              />

              {/* Legend & Fit/Zoom Controls (Desktop/Tablet only — mobile uses floating corner controls) */}
              {!isMobileDevice && (
              <div className="map-footer-bar">
                <div className="legend-pills">
                  <span className="legend-item">
                    <span className="legend-dot" style={{ background: 'var(--text-tertiary)' }} />
                    Open
                  </span>
                  <span className="legend-item">
                    <span className="legend-dot" style={{ background: '#fc8019' }} />
                    Reserved
                  </span>
                  <span className="legend-item">
                    <span className="legend-dot" style={{ background: 'var(--ios-amber)' }} />
                    Locked
                  </span>
                  <span className="legend-item">
                    <span className="legend-dot" style={{ background: 'var(--ios-green-bright)' }} />
                    Ready
                  </span>
                  <span className="legend-item">
                    <span className="legend-dot" style={{ background: 'var(--ios-blue)' }} />
                    Served
                  </span>
                  <span className="legend-item">
                    <span className="legend-dot" style={{ background: 'var(--ios-purple)' }} />
                    Wiping
                  </span>
                </div>

                <div className="zoom-controls">
                  <button
                    type="button"
                    className={`pill-btn ${fitMobile ? 'active' : ''}`}
                    onClick={() => {
                      setFitMobile((f) => !f);
                      setZoomScale(1);
                    }}
                  >
                    {fitMobile ? <Maximize2 size={12} /> : <Minimize2 size={12} />}
                    {fitMobile ? 'Fit Screen' : 'Scroll Map'}
                  </button>
                  {!fitMobile && (
                    <>
                      <button
                        type="button"
                        className="pill-btn"
                        onClick={() => setZoomScale((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
                        aria-label="Zoom out"
                      >
                        <ZoomOut size={13} />
                      </button>
                      <button
                        type="button"
                        className="pill-btn"
                        onClick={() => setZoomScale((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
                        aria-label="Zoom in"
                      >
                        <ZoomIn size={13} />
                      </button>
                    </>
                  )}
                </div>
              </div>
              )}
            </section>

            {/* Right Sidebar on Tablet Landscape & Windows Desktop */}
            <aside className="side-panel">
              <div className="panel-scroll">
                <ServeQueuePanel
                  tables={tables}
                  spottedTableId={spottedTableId}
                  onLocateTable={locateAndSwitchFloor}
                  onSelectTable={(id) => setSelectedTableId(id)}
                  onSetStatus={handleSetStatus}
                  onOpenMenuForTable={(id) => {
                    setReturnToTableAfterMenu(false);
                    setMenuModalTableId(id);
                  }}
                  onFinishCleaning={handleFinishCleaning}
                  onSeatReservation={handleSeatReservation}
                />
              </div>
            </aside>
          </>
        )}

        {/* Mobile Full-Page Serve Queue Tab */}
        {activeTab === 'queue' && (
          <div className="mobile-view-page">
            <ServeQueuePanel
              tables={tables}
              spottedTableId={spottedTableId}
              onLocateTable={locateAndSwitchFloor}
              onSelectTable={(id) => setSelectedTableId(id)}
              onSetStatus={handleSetStatus}
              onOpenMenuForTable={(id) => {
                setReturnToTableAfterMenu(false);
                setMenuModalTableId(id);
              }}
              onFinishCleaning={handleFinishCleaning}
              onSeatReservation={handleSeatReservation}
            />
          </div>
        )}

        {/* Sales & Tables Ordered Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <DashboardView
            tables={tables}
            orderHistory={orderHistory}
            onClearHistory={handleClearOrderHistory}
            onOpenFloorMap={() => setActiveTab('map')}
          />
        )}

        {/* Settings & Firebase Connection Tab */}
        {activeTab === 'settings' && (
          <div className="mobile-view-page">
            <SettingsPanel
              syncStatus={syncStatus}
              themeMode={themeMode}
              onChangeTheme={setThemeMode}
              indianThemePref={indianThemePref}
              onChangeIndianThemePref={setIndianThemePref}
              resolvedIndianTheme={resolvedIndianTheme}
              autoDetectedTheme={autoDetectedTheme}
              deviceName={deviceName}
              onChangeDeviceName={setDeviceName}
              mobileLandscape={mobileLandscape}
              onChangeMobileLandscape={setMobileLandscape}
              onFirebaseReconfigured={() => setSyncRevision((r) => r + 1)}
            />
          </div>
        )}
      </main>
      </div>

      {/* iOS 26 Hold & Drag Liquid Glass Floating Dock */}
      <LiquidTabBar
        activeTab={activeTab}
        readyCount={readyCount}
        lockedCount={lockedCount}
        isMobileLandscape={isMobileLandscape}
        isRotated90={isRotated90}
        onChangeTab={setActiveTab}
      />

      {/* iOS Action Bottom Sheet / Modal for Table Assignment & Locking */}
      {selectedTable && (
        <TableActionSheet
          table={selectedTable}
          allTables={tables}
          editLayoutMode={editLayoutMode}
          deviceName={deviceName}
          onClose={() => setSelectedTableId(null)}
          onAssignNumber={handleAssignNumber}
          onLockTable={handleLockTable}
          onSetStatus={handleSetStatus}
          onUnlockAndClear={handleUnlockAndClear}
          onLocateTable={locateAndSwitchFloor}
          onUpdateTableMeta={handleUpdateTableMeta}
          onDeleteCustomTable={handleDeleteCustomTable}
          onMergeTables={(preset) => handleMergeTables(selectedTable.id, preset)}
          onUnmergeTable={handleUnmergeTable}
          onSetExtraChairs={handleSetExtraChairs}
          onOpenMenuForTable={(id) => {
            setSelectedTableId(null);
            setReturnToTableAfterMenu(true);
            setMenuModalTableId(id);
          }}
          onPayAndCloseForCleaning={handlePayAndCloseForCleaning}
          onFinishCleaning={handleFinishCleaning}
          onReserveTable={handleReserveTable}
          onSeatReservation={handleSeatReservation}
        />
      )}

      {/* Buns N Roses Menu & Customer Bill Calculator Modal */}
      {menuModalTableId !== null && (
        <MenuBillModal
          initialTableId={menuModalTableId}
          tables={tables}
          onClose={(closedTableId) => {
            const targetReturnId = returnToTableAfterMenu
              ? closedTableId || (menuModalTableId !== 'walkin' ? menuModalTableId : null)
              : null;
            setMenuModalTableId(null);
            setReturnToTableAfterMenu(false);
            if (targetReturnId) {
              setSelectedTableId(targetReturnId);
            }
          }}
          onSaveTableOrder={handleSaveTableOrder}
        />
      )}

      {/* iOS Toast Notification */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: 'calc(84px + var(--safe-bottom))',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(28, 21, 24, 0.92)',
            color: '#fff',
            padding: '9px 16px',
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 600,
            boxShadow: '0 8px 24px rgba(0,0,0,0.28)',
            zIndex: 50,
            maxWidth: '90vw',
            textAlign: 'center',
            backdropFilter: 'blur(12px)',
            pointerEvents: 'none',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
