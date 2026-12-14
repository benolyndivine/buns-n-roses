import {
  BellRing,
  CheckCircle2,
  Clock,
  Crosshair,
  Lock,
  Sparkles,
  Receipt,
  CalendarCheck,
} from 'lucide-react';
import { STATUS_META, TABLE_NUMBERS } from '../data/floorPlan';
import { calculateBill } from '../data/menu';

function minutesAgo(ts) {
  if (!ts) return '0m';
  const m = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  return `${m}m`;
}

export default function ServeQueuePanel({
  tables,
  spottedTableId,
  onLocateTable,
  onSelectTable,
  onSetStatus,
  onOpenMenuForTable,
  onFinishCleaning,
  onSeatReservation,
}) {
  const visibleTables = tables.filter((t) => !t.mergedInto);
  const assignedNumbers = new Set(
    visibleTables
      .filter((t) => t.tableNumber !== null && t.tableNumber !== undefined)
      .map((t) => t.tableNumber)
  );
  const spareNumbers = TABLE_NUMBERS.filter((n) => !assignedNumbers.has(n));

  const readyTables = visibleTables.filter((t) => t.locked && t.status === 'ready');
  const orderedTables = visibleTables
    .filter((t) => t.locked && t.status === 'ordered')
    .sort((a, b) => (a.lockedAt || 0) - (b.lockedAt || 0));
  const servedTables = visibleTables.filter((t) => t.locked && t.status === 'served');
  const reservedTables = visibleTables.filter((t) => t.locked && t.status === 'reserved');
  const cleaningTables = visibleTables.filter((t) => t.status === 'cleaning');
  const openCount = visibleTables.filter((t) => !t.locked && t.status === 'empty').length;

  const activeQueue = [...readyTables, ...orderedTables, ...servedTables];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Live Status Counters */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 6,
        }}
      >
        <div className="ios-card" style={{ padding: '10px 6px', textAlign: 'center', boxShadow: 'none' }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--ios-green)' }}>
            {readyTables.length}
          </div>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)' }}>Ready</div>
        </div>
        <div className="ios-card" style={{ padding: '10px 6px', textAlign: 'center', boxShadow: 'none' }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--ios-amber)' }}>
            {orderedTables.length}
          </div>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)' }}>Locked</div>
        </div>
        <div className="ios-card" style={{ padding: '10px 6px', textAlign: 'center', boxShadow: 'none' }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--ios-blue)' }}>
            {servedTables.length}
          </div>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)' }}>Served</div>
        </div>
        <div className="ios-card" style={{ padding: '10px 6px', textAlign: 'center', boxShadow: 'none' }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>{openCount}</div>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)' }}>Open</div>
        </div>
      </div>

      {/* Unassigned / Spare Number Tokens */}
      <div className="ios-card">
        <div className="ios-card-title">
          <span>Spare Table Numbers</span>
          <span>{spareNumbers.length} unplaced</span>
        </div>
        {spareNumbers.length > 0 ? (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {spareNumbers.map((num) => (
              <span
                key={num}
                style={{
                  padding: '5px 10px',
                  borderRadius: 10,
                  background: 'var(--rose-soft)',
                  color: 'var(--rose)',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                #{num}
              </span>
            ))}
            <div style={{ width: '100%', fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
              Tap any unlocked table on the map to place these numbers.
            </div>
          </div>
        ) : (
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            All table numbers currently on the floor.
          </div>
        )}
      </div>

      {/* Active Locked Tables Queue */}
      <div className="ios-card">
        <div className="ios-card-title">
          <span>Active Serve Queue</span>
          <span>{activeQueue.length} locked</span>
        </div>

        {activeQueue.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '22px 10px',
              color: 'var(--text-secondary)',
              fontSize: 13,
            }}
          >
            <Sparkles size={22} style={{ color: 'var(--rose)', marginBottom: 6 }} />
            <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>All tables are open</div>
            <div style={{ fontSize: 12, marginTop: 3 }}>
              Tap a table on the map to lock a customer&apos;s table number.
            </div>
          </div>
        ) : (
          activeQueue.map((table) => {
            const meta = STATUS_META[table.status] || STATUS_META.ordered;
            const isSpotted = spottedTableId === table.id;
            return (
              <div
                key={table.id}
                className="queue-row"
                style={
                  isSpotted
                    ? { borderColor: 'var(--rose)', background: 'var(--rose-soft)' }
                    : undefined
                }
                onClick={() => onSelectTable(table.id)}
              >
                <div
                  className={`queue-num ${table.status}`}
                  style={
                    !table.tableNumber && table.fixedLabel
                      ? { fontSize: 12, lineHeight: 1.1, textAlign: 'center', padding: '0 2px' }
                      : undefined
                  }
                >
                  {table.tableNumber || table.fixedLabel || '?'}
                </div>

                <div className="queue-meta">
                  <strong>
                    {table.tableNumber
                      ? table.fixedLabel
                        ? `${table.fixedLabel} #${table.tableNumber}`
                        : `Table #${table.tableNumber}`
                      : table.fixedLabel || 'Table'}{' '}
                    • {meta.short}
                    {table.mergedTableIds?.length > 1
                      ? ` • Merged (${table.mergedTableIds.length})`
                      : ''}
                  </strong>
                  <span>
                    {table.note ? `${table.note} • ` : ''}
                    {table.zone}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
                    <Clock size={10} /> {minutesAgo(table.lockedAt)}
                    <Lock size={10} /> {table.guests || table.seats}p
                    {(table.orderItems || []).length > 0 && (
                      <strong style={{ color: 'var(--rose)' }}>
                        • ₹{calculateBill(table.orderItems, table.gstRate ?? 5, table.discountPct ?? 0).grandTotal}
                      </strong>
                    )}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                  <button
                    type="button"
                    className="ios-icon-btn"
                    style={{ width: 28, height: 28 }}
                    title="View / Edit Bill"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenMenuForTable?.(table.id);
                    }}
                  >
                    <Receipt size={13} />
                  </button>
                  <button
                    type="button"
                    className="ios-icon-btn"
                    style={{ width: 28, height: 28 }}
                    title="Spotlight on map"
                    onClick={(e) => {
                      e.stopPropagation();
                      onLocateTable(table.id);
                    }}
                  >
                    <Crosshair size={13} />
                  </button>

                  {table.status === 'ordered' && (
                    <button
                      type="button"
                      className="queue-quick-btn serve"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSetStatus(table.id, 'ready');
                      }}
                    >
                      <BellRing size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                      Ready
                    </button>
                  )}

                  {table.status === 'ready' && (
                    <button
                      type="button"
                      className="queue-quick-btn done"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSetStatus(table.id, 'served');
                      }}
                    >
                      <CheckCircle2 size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                      Serve
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Swiggy / District Reserved Tables */}
      {reservedTables.length > 0 && (
        <div className="ios-card">
          <div className="ios-card-title">
            <span style={{ color: '#fc8019', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <CalendarCheck size={14} /> Reserved (Swiggy / District)
            </span>
            <span>{reservedTables.length} booked</span>
          </div>
          {reservedTables.map((table) => (
            <div key={table.id} className="queue-row" onClick={() => onSelectTable(table.id)}>
              <div
                className={`queue-num reserved ${table.reservedPlatform === 'District' ? 'district' : ''}`}
                style={{ fontSize: 11 }}
              >
                {table.reservedPlatform === 'District' ? 'DIST' : 'SWGY'}
              </div>
              <div className="queue-meta">
                <strong>
                  {table.fixedLabel || (table.tableNumber ? `Table #${table.tableNumber}` : table.zone)}
                </strong>
                <span>
                  {table.reservedName || 'Guest'} • {table.reservedTime || 'Booked'} •{' '}
                  {table.guests || table.seats}p
                </span>
              </div>
              <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                <button
                  type="button"
                  className="ios-icon-btn"
                  style={{ width: 28, height: 28 }}
                  title="Spotlight on map"
                  onClick={(e) => {
                    e.stopPropagation();
                    onLocateTable(table.id);
                  }}
                >
                  <Crosshair size={13} />
                </button>
                <button
                  type="button"
                  className="queue-quick-btn serve"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSeatReservation?.(table.id);
                  }}
                >
                  Seat
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Closed for Wiping & Cleaning */}
      {cleaningTables.length > 0 && (
        <div className="ios-card">
          <div className="ios-card-title">
            <span style={{ color: 'var(--ios-purple)' }}>Wiping &amp; Cleaning</span>
            <span>{cleaningTables.length} closed</span>
          </div>
          {cleaningTables.map((table) => (
            <div key={table.id} className="queue-row" onClick={() => onSelectTable(table.id)}>
              <div className="queue-num cleaning">
                <Sparkles size={17} />
              </div>
              <div className="queue-meta">
                <strong>
                  {table.mergedLabel || table.zone}
                </strong>
                <span>
                  {table.mergedTableIds?.length > 1
                    ? 'Wiping (auto-splits on Cleaned)'
                    : 'Waiting for wiping & sanitizing'}
                </span>
              </div>
              <button
                type="button"
                className="queue-quick-btn serve"
                onClick={(e) => {
                  e.stopPropagation();
                  onFinishCleaning?.(table.id);
                }}
              >
                Cleaned
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
