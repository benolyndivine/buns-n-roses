import { useEffect, useRef, useState } from 'react';
import { Lock, CheckCircle2, BellRing, Coffee, Trees, ArrowUpRight, Move, Sparkles, CalendarCheck } from 'lucide-react';
import {
  LANDMARKS,
  CAFE_LANDMARKS,
  SERVICE_COUNTER_ORIGIN,
  CAFE_COFFEE_ORIGIN,
  STATUS_META,
  getExtraChairsList,
} from '../data/floorPlan';

function renderChairs(chairLayout) {
  switch (chairLayout) {
    case 'sides-4':
      return (
        <>
          <span className="chair-dot chair-l-top" />
          <span className="chair-dot chair-l-bot" />
          <span className="chair-dot chair-r-top" />
          <span className="chair-dot chair-r-bot" />
        </>
      );
    case 'top-bottom-4':
      return (
        <>
          <span className="chair-dot chair-t-left" />
          <span className="chair-dot chair-t-right" />
          <span className="chair-dot chair-b-left" />
          <span className="chair-dot chair-b-right" />
        </>
      );
    case 'sides-2':
      return (
        <>
          <span className="chair-dot chair-l-mid" />
          <span className="chair-dot chair-r-mid" />
        </>
      );
    case 'around-3':
      return (
        <>
          <span className="chair-dot chair-l-mid" />
          <span className="chair-dot chair-r-mid" />
          <span className="chair-dot chair-round-b" />
        </>
      );
    case 'bottom-2':
      return (
        <>
          <span className="chair-dot chair-b-left" />
          <span className="chair-dot chair-b-right" />
        </>
      );
    case 'right-2':
      return (
        <>
          <span className="chair-dot chair-r-top" />
          <span className="chair-dot chair-r-bot" />
        </>
      );
    default:
      return null;
  }
}

function renderMergedChairs(orientation, count = 4) {
  const pips = Array.from({ length: count });
  if (orientation === 'horizontal') {
    return (
      <>
        <div className="merged-chairs-row top">
          {pips.map((_, i) => (
            <span key={`t-${i}`} className="merged-chair-pip" />
          ))}
        </div>
        <div className="merged-chairs-row bottom">
          {pips.map((_, i) => (
            <span key={`b-${i}`} className="merged-chair-pip" />
          ))}
        </div>
      </>
    );
  }
  return (
    <>
      <div className="merged-chairs-row left">
        {pips.map((_, i) => (
          <span key={`l-${i}`} className="merged-chair-pip" />
        ))}
      </div>
      <div className="merged-chairs-row right">
        {pips.map((_, i) => (
          <span key={`r-${i}`} className="merged-chair-pip" />
        ))}
      </div>
    </>
  );
}

export default function FloorMap({
  tables,
  activeFloor = 'main',
  spottedTableId,
  selectedTableId,
  editLayoutMode,
  fitMobile,
  zoomScale,
  isRotated90,
  onSelectTable,
  onMoveTable,
  onSwitchFloor,
}) {
  const canvasRef = useRef(null);
  const [draggingId, setDraggingId] = useState(null);
  const dragMovedRef = useRef(false);

  useEffect(() => {
    if (!spottedTableId || !canvasRef.current) return;
    const el = canvasRef.current.querySelector(`[data-table-id="${spottedTableId}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [spottedTableId]);

  const floorTables = tables.filter((t) => (t.floor || 'main') === activeFloor);
  const floorLandmarks = activeFloor === 'cafe' ? CAFE_LANDMARKS : LANDMARKS;
  const routeOrigin = activeFloor === 'cafe' ? CAFE_COFFEE_ORIGIN : SERVICE_COUNTER_ORIGIN;

  const spottedTable = floorTables.find((t) => t.id === spottedTableId) || null;
  const spottedX = spottedTable ? (spottedTable.mergedBox?.x ?? spottedTable.x) : 0;
  const spottedY = spottedTable ? (spottedTable.mergedBox?.y ?? spottedTable.y) : 0;

  const handlePointerDown = (e, table) => {
    if (!editLayoutMode) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDraggingId(table.id);
    dragMovedRef.current = false;
  };

  const handlePointerMove = (e) => {
    if (!editLayoutMode || !draggingId || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    let rawX;
    let rawY;
    if (isRotated90) {
      rawX = ((e.clientY - rect.top) / rect.height) * 100;
      rawY = ((rect.right - e.clientX) / rect.width) * 100;
    } else {
      rawX = ((e.clientX - rect.left) / rect.width) * 100;
      rawY = ((e.clientY - rect.top) / rect.height) * 100;
    }
    const xPct = Math.max(5, Math.min(95, rawX));
    const yPct = Math.max(8, Math.min(82, rawY));
    dragMovedRef.current = true;
    onMoveTable(draggingId, Number(xPct.toFixed(1)), Number(yPct.toFixed(1)));
  };

  const handlePointerUp = (e, table) => {
    if (editLayoutMode && draggingId) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
      setDraggingId(null);
      if (!dragMovedRef.current) {
        onSelectTable(table.id);
      }
      return;
    }
    onSelectTable(table.id);
  };

  return (
    <div className={`floor-scroll-viewport ${fitMobile ? 'fit-view' : ''}`}>
      <div
        ref={canvasRef}
        className={`floor-canvas-wrap ${fitMobile ? 'fit-mobile' : ''}`}
        style={!fitMobile && zoomScale !== 1 ? { transform: `scale(${zoomScale})`, transformOrigin: 'top left' } : undefined}
        onPointerMove={handlePointerMove}
      >
        <div className="floor-grid-bg" />

        {/* Shop Header Watermark from Prototype */}
        <div className="floor-title-watermark">
          <div className="shop-tag">
            {activeFloor === 'cafe' ? 'Upstairs Cafe & AC Room' : 'Shop Name'}
          </div>
          <div className="cafe-name">BUNS N ROSES</div>
        </div>

        {/* Animated Route Beacon from Counter to Spotted Table */}
        {spottedTable && (
          <svg className="route-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path
              className="route-path"
              d={`M ${routeOrigin.x} ${routeOrigin.y - 4} Q ${(routeOrigin.x + spottedX) / 2} ${Math.min(routeOrigin.y, spottedY) - 6} ${spottedX} ${spottedY}`}
              vectorEffect="non-scaling-stroke"
            />
            <circle
              cx={routeOrigin.x}
              cy={routeOrigin.y - 4}
              r="1.1"
              fill="var(--rose)"
            />
          </svg>
        )}

        {/* Landmarks matching prototype sketch */}
        {floorLandmarks.map((lm) => (
          <div
            key={lm.id}
            role={lm.linkToFloor ? 'button' : undefined}
            tabIndex={lm.linkToFloor ? 0 : undefined}
            title={
              lm.linkToFloor === 'cafe'
                ? 'Go upstairs to Cafe 1-4 & AC Room'
                : lm.linkToFloor === 'main'
                  ? 'Go downstairs to Main Floor'
                  : undefined
            }
            onClick={lm.linkToFloor ? () => onSwitchFloor?.(lm.linkToFloor) : undefined}
            onKeyDown={
              lm.linkToFloor
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSwitchFloor?.(lm.linkToFloor);
                    }
                  }
                : undefined
            }
            className={`landmark-node ${lm.type} ${lm.linkToFloor ? 'stairs-link' : ''}`}
            style={{
              left: `${lm.x}%`,
              top: `${lm.y}%`,
              width: `${lm.w}%`,
              height: `${lm.h}%`,
            }}
          >
            {lm.type === 'plants' && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Trees size={13} /> {lm.label}
              </span>
            )}
            {lm.type === 'service' && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Coffee size={13} /> {lm.label}
              </span>
            )}
            {lm.type === 'waiting' && (
              <>
                <span>{lm.label}</span>
                <div className="waiting-seats">
                  {Array.from({ length: lm.seats }).map((_, i) => (
                    <span key={i} className="waiting-seat-dot" />
                  ))}
                </div>
              </>
            )}
            {lm.type === 'stairs' && (
              <>
                <svg width="24" height="24" viewBox="0 0 36 36" fill="none">
                  <circle cx="18" cy="18" r="14" stroke="currentColor" strokeWidth="1.8" opacity="0.55" />
                  <path
                    d="M18 18c0-3 2.5-5 5-5 3.5 0 6 3 6 6.5 0 4.8-4 8.5-9 8.5-5.5 0-10-4.5-10-10 0-6.2 5-11 11-11"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                <span style={{ lineHeight: 1.1 }}>{lm.label}</span>
              </>
            )}
            {lm.type !== 'plants' &&
              lm.type !== 'service' &&
              lm.type !== 'waiting' &&
              lm.type !== 'stairs' && <span>{lm.label}</span>}
          </div>
        ))}

        {/* Interactive Cafe Tables */}
        {floorTables
          .filter((table) => !table.mergedInto)
          .map((table) => {
            const isMerged = Boolean(table.mergedBox && table.mergedTableIds?.length > 1);
            const box = isMerged ? table.mergedBox : table;
            const isSpotted = spottedTableId === table.id;
            const isSelected = selectedTableId === table.id;
            const isDimmed = Boolean(spottedTableId) && !isSpotted;
            const isDragging = draggingId === table.id;
            const meta = STATUS_META[table.status] || STATUS_META.empty;
            const primaryLabel = table.tableNumber
              ? String(table.tableNumber)
              : table.fixedLabel || null;

            return (
              <div
                key={table.id}
                data-table-id={table.id}
                data-platform={table.reservedPlatform || undefined}
                role="button"
                tabIndex={0}
                aria-label={
                  primaryLabel
                    ? `${primaryLabel}, ${meta.label}, ${table.zone}`
                    : `Unassigned table, ${table.zone}`
                }
                className={[
                  'table-node',
                  `shape-${isMerged ? 'rect' : table.shape}`,
                  `status-${table.status}`,
                  isMerged ? 'is-merged' : '',
                  isSpotted ? 'spotted' : '',
                  isSelected ? 'selected' : '',
                  isDimmed ? 'dimmed' : '',
                  isDragging ? 'dragging' : '',
                ].join(' ')}
                style={{
                  left: `${box.x}%`,
                  top: `${box.y}%`,
                  width: `${box.w}%`,
                  height: `${box.h}%`,
                }}
                onPointerDown={(e) => handlePointerDown(e, table)}
                onPointerUp={(e) => handlePointerUp(e, table)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectTable(table.id);
                  }
                }}
              >
                {isMerged
                  ? renderMergedChairs(
                      box.orientation,
                      Math.max(3, Math.ceil((table.guests || table.mergedSeats || 8) / 2))
                    )
                  : renderChairs(table.chairLayout)}

                {getExtraChairsList(table).map((side) => (
                  <span
                    key={side}
                    className={`chair-dot extra-chair chair-extra-${side}`}
                    title={`Extra chair added (${side})`}
                  />
                ))}

                <div className="table-surface">
                  {table.status === 'cleaning' ? (
                    <>
                      <span className="table-num-empty" style={{ color: 'var(--ios-purple)' }}>
                        Wiping
                      </span>
                      <span className="table-mini-tag">Cleaning</span>
                    </>
                  ) : table.status === 'reserved' ? (
                    <>
                      <span
                        className="table-num-text"
                        style={{
                          fontSize: primaryLabel && primaryLabel.length > 3 ? 'clamp(10px, 1.15vw, 14px)' : undefined,
                        }}
                      >
                        {primaryLabel || table.reservedPlatform}
                      </span>
                      <span
                        className="table-mini-tag"
                        style={{
                          color: table.reservedPlatform === 'District' ? '#a78bfa' : '#fc8019',
                          fontWeight: 800,
                        }}
                      >
                        {table.reservedPlatform}
                      </span>
                      {table.reservedTime && (
                        <span className="table-mini-tag">{table.reservedTime}</span>
                      )}
                    </>
                  ) : primaryLabel ? (
                    <>
                      <span
                        className="table-num-text"
                        style={
                          primaryLabel.length > 2
                            ? { fontSize: 'clamp(10px, 1.15vw, 14px)' }
                            : undefined
                        }
                      >
                        {primaryLabel}
                      </span>
                      {table.status !== 'empty' ? (
                        isMerged && box.orientation === 'vertical' ? (
                          <>
                            <span className="table-mini-tag">{meta.short}</span>
                            <span className="table-mini-tag">{table.guests || 6}p</span>
                          </>
                        ) : (
                          <span className="table-mini-tag">
                            {isMerged ? `${meta.short} • ${table.guests || 6}p` : meta.short}
                          </span>
                        )
                      ) : isMerged && box.orientation === 'vertical' ? (
                        <>
                          <span className="table-mini-tag">Merged</span>
                          <span className="table-mini-tag">{table.guests || table.mergedSeats || 8}p</span>
                        </>
                      ) : (
                        <span className="table-mini-tag">
                          {isMerged
                            ? `Merged • ${Math.max(table.guests || table.mergedSeats || 8, (table.mergedBaseSeats || 8) + getExtraChairsList(table).length)}p`
                            : `${table.seats}${getExtraChairsList(table).length > 0 ? `+${getExtraChairsList(table).length}` : ''}p`}
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      <span className="table-num-empty">+ No.</span>
                      {isMerged && (
                        <span className="table-mini-tag">
                          Merged • {Math.max(table.guests || table.mergedSeats || 8, (table.mergedBaseSeats || 8) + getExtraChairsList(table).length)}p
                        </span>
                      )}
                    </>
                  )}

                  {(table.locked || table.status === 'cleaning') && (
                    <span
                      className="table-lock-badge"
                      title={
                        table.status === 'cleaning'
                          ? 'Closed for wiping & cleaning'
                          : table.status === 'reserved'
                            ? `Reserved via ${table.reservedPlatform}`
                            : 'Table number locked for customer'
                      }
                    >
                      {table.status === 'cleaning' ? (
                        <Sparkles size={11} />
                      ) : table.status === 'reserved' ? (
                        <CalendarCheck size={11} />
                      ) : table.status === 'ready' ? (
                        <BellRing size={11} />
                      ) : table.status === 'served' ? (
                        <CheckCircle2 size={11} />
                      ) : (
                        <Lock size={11} />
                      )}
                    </span>
                  )}

                {editLayoutMode && (
                  <span
                    style={{
                      position: 'absolute',
                      bottom: -6,
                      left: -6,
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      background: 'var(--ios-blue)',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Move size={10} />
                  </span>
                )}

                {isSpotted && (
                  <span
                    style={{
                      position: 'absolute',
                      top: -19,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      whiteSpace: 'nowrap',
                      background: 'var(--rose)',
                      color: '#fff',
                      fontSize: 9,
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: 999,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 2,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                    }}
                  >
                    HERE <ArrowUpRight size={9} />
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
