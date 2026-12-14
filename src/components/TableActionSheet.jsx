import { useState } from 'react';
import {
  X,
  Lock,
  Unlock,
  BellRing,
  CheckCircle2,
  Users,
  Trash2,
  Crosshair,
  RotateCcw,
  Combine,
  Split,
  UtensilsCrossed,
  Receipt,
  Sparkles,
  IndianRupee,
  CalendarCheck,
} from 'lucide-react';
import {
  TABLE_NUMBERS,
  STATUS_META,
  MERGE_PRESETS,
  MERGED_GUEST_COUNTS,
  RESERVATION_PLATFORMS,
  areTablesShortDistance,
  getEmptyChairSides,
  getExtraChairsList,
  getBaseSeats,
  computeExtraChairsForGuests,
} from '../data/floorPlan';
import { calculateBill, formatOrderSummary } from '../data/menu';

const QUICK_NOTES = ['Coffee & Buns', 'Rose Latte', 'Full Meal', 'Takeaway', 'Window Guest'];
const QUICK_TIMES = ['Now', '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM', '9:00 PM'];

function formatElapsed(lockedAt) {
  if (!lockedAt) return '';
  const mins = Math.max(0, Math.floor((Date.now() - lockedAt) / 60000));
  if (mins < 1) return 'Just now';
  return `${mins}m waiting`;
}

export default function TableActionSheet({
  table,
  allTables,
  editLayoutMode,
  deviceName,
  onClose,
  onAssignNumber,
  onLockTable,
  onSetStatus,
  onUnlockAndClear,
  onLocateTable,
  onUpdateTableMeta,
  onDeleteCustomTable,
  onMergeTables,
  onUnmergeTable,
  onSetExtraChairs,
  onOpenMenuForTable,
  onPayAndCloseForCleaning,
  onFinishCleaning,
  onReserveTable,
  onSeatReservation,
}) {
  const isMerged = Boolean(table.mergedBox && table.mergedTableIds?.length > 1);
  const isCleaning = table.status === 'cleaning';
  const isReserved = table.status === 'reserved';
  const emptyChairSides = getEmptyChairSides(table);
  const extraChairs = getExtraChairsList(table);
  const baseSeats = getBaseSeats(table);
  const tableBill = calculateBill(
    table.orderItems || [],
    table.gstRate ?? 5,
    table.discountPct ?? 0
  );
  const [guests, setGuests] = useState(
    table.guests || (isMerged ? table.mergedSeats || 8 : baseSeats + extraChairs.length || 2)
  );
  const [note, setNote] = useState(table.note || '');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [bookingMode, setBookingMode] = useState('order'); // 'order' | 'reserve'
  const [reservePlatform, setReservePlatform] = useState('Swiggy');
  const [reserveName, setReserveName] = useState('');
  const [reserveTime, setReserveTime] = useState('7:30 PM');

  const displayTitle = isCleaning
    ? 'Table Closed for Cleaning'
    : table.tableNumber
      ? table.fixedLabel
        ? `${table.fixedLabel} • #${table.tableNumber}`
        : `Table #${table.tableNumber}`
      : table.fixedLabel || 'Unassigned Table';
  const canLockOrder = Boolean(table.tableNumber || table.fixedLabel);

  const maxSingleGuests = baseSeats + emptyChairSides.length;
  const singleGuestChoices = Array.from({ length: maxSingleGuests }, (_, i) => i + 1);
  const guestChoices = isMerged ? MERGED_GUEST_COUNTS : singleGuestChoices;
  const effectiveGuests = isMerged && guests < 6 ? table.mergedSeats || 8 : Math.min(guests, isMerged ? 15 : maxSingleGuests);

  // Map number -> table holding it (ignore hidden merged children)
  const numberOwnerMap = new Map();
  allTables.forEach((t) => {
    if (!t.mergedInto && t.tableNumber !== null && t.tableNumber !== undefined) {
      numberOwnerMap.set(t.tableNumber, t);
    }
  });

  const availableMergePresets = !isMerged && !table.locked
    ? MERGE_PRESETS.filter((preset) => preset.memberIds.includes(table.id))
    : [];

  const statusMeta = STATUS_META[table.status] || STATUS_META.empty;
  const canEditNumber = !table.locked;

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="ios-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grabber" />

        <div className="sheet-header">
          <div>
            <h2>
              {displayTitle}
              {isMerged && (
                <span
                  style={{
                    marginLeft: 8,
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '3px 8px',
                    borderRadius: 999,
                    background: 'var(--ios-blue-soft)',
                    color: 'var(--ios-blue)',
                    verticalAlign: 'middle',
                  }}
                >
                  Merged ({table.mergedTableIds.length})
                </span>
              )}
              {table.locked && (
                <span
                  style={{
                    marginLeft: 8,
                    fontSize: 12,
                    fontWeight: 700,
                    padding: '3px 9px',
                    borderRadius: 999,
                    background: 'var(--rose-soft)',
                    color: 'var(--rose)',
                    verticalAlign: 'middle',
                  }}
                >
                  Locked • {statusMeta.label}
                </span>
              )}
            </h2>
            <p>
              {isMerged ? table.mergedLabel || table.zone : table.zone} •{' '}
              {isMerged
                ? `${effectiveGuests} guests (6–15)`
                : `${table.seats}${extraChairs.length > 0 ? `+${extraChairs.length} extra` : ''} seats`}
              {table.lockedAt ? ` • ${formatElapsed(table.lockedAt)}` : ''}
              {table.lockedBy ? ` • by ${table.lockedBy}` : ''}
            </p>
          </div>
          <button className="ios-icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Cleaning / Wiping Mode */}
        {isCleaning ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              className="ios-card"
              style={{
                boxShadow: 'none',
                borderColor: 'var(--ios-purple)',
                background: 'var(--ios-purple-soft)',
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--ios-purple)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={16} /> Table Closed for Wiping &amp; Cleaning
              </div>
              <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--text-secondary)' }}>
                Customer bill has been settled and the table number has been released. Wipe &amp;
                sanitize this table, then tap below to{' '}
                {isMerged
                  ? 'automatically split it back to individual tables and re-open.'
                  : 're-open it for the next guest.'}
              </p>
            </div>

            <button
              type="button"
              className="ios-btn green"
              onClick={() => onFinishCleaning(table.id)}
            >
              <CheckCircle2 size={17} />{' '}
              {isMerged ? 'Wiping Done • Split & Re-Open Tables' : 'Wiping Done • Re-Open Table'}
            </button>
          </div>
        ) : (
          <>
            {/* Table Number Arrangement Section (1..15, 20) */}
        <div className="ios-field">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 6,
            }}
          >
            <label style={{ margin: 0 }}>
              {canEditNumber
                ? table.fixedLabel
                  ? `Optional Order Token (1–15, 20) for ${table.fixedLabel}`
                  : 'Arrange Table Number (1–15, 20)'
                : 'Table Number Locked (Unlock first to change)'}
            </label>
            {table.tableNumber && canEditNumber && (
              <button
                type="button"
                className="pill-btn"
                onClick={() => onAssignNumber(table.id, null)}
              >
                <RotateCcw size={12} /> Clear No.
              </button>
            )}
          </div>

          <div className="token-grid">
            {TABLE_NUMBERS.map((num) => {
              const owner = numberOwnerMap.get(num);
              const isCurrent = table.tableNumber === num;
              const isLockedElsewhere = owner && owner.id !== table.id && owner.locked;
              const isInUseUnlocked = owner && owner.id !== table.id && !owner.locked;

              return (
                <button
                  key={num}
                  type="button"
                  disabled={!canEditNumber || isLockedElsewhere}
                  className={[
                    'token-cell',
                    isCurrent ? 'selected' : '',
                    isInUseUnlocked ? 'in-use' : '',
                    isLockedElsewhere || !canEditNumber ? 'locked-elsewhere' : '',
                  ].join(' ')}
                  onClick={() => onAssignNumber(table.id, num)}
                >
                  <span className="num">{num}</span>
                  <span className="sub">
                    {isCurrent
                      ? 'Here'
                      : isLockedElsewhere
                        ? 'Locked'
                        : isInUseUnlocked
                          ? 'Swap'
                          : 'Free'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Guests & Auto-Synced Extra Chairs in Empty Sides */}
        {!table.locked && (
          <div className="ios-field">
            <label>
              {isMerged
                ? 'Merged Group Size (6–15 Guests)'
                : `Guests at Table (${baseSeats} base + up to ${emptyChairSides.length} extra chair${emptyChairSides.length > 1 ? 's' : ''})`}
            </label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {guestChoices.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  className={`pill-btn ${effectiveGuests === cnt ? 'active' : ''}`}
                  onClick={() => {
                    setGuests(cnt);
                    const nextChairs = computeExtraChairsForGuests(table, cnt);
                    onSetExtraChairs(table.id, nextChairs);
                  }}
                >
                  <Users size={12} /> {cnt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Extra Chairs in Empty Regions (1 per empty side, auto-synced with guests) */}
        {!table.locked && emptyChairSides.length > 0 && (
          <div className="ios-field">
            <label>
              Extra Chairs in Empty Sides ({extraChairs.length}/{emptyChairSides.length} added • 1
              per empty side)
            </label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {emptyChairSides.map((side) => {
                const active = extraChairs.includes(side);
                return (
                  <button
                    key={side}
                    type="button"
                    className={`pill-btn ${active ? 'active' : ''}`}
                    onClick={() => {
                      const nextChairs = active
                        ? extraChairs.filter((s) => s !== side)
                        : [...extraChairs, side];
                      onSetExtraChairs(table.id, nextChairs);
                      const capacityWithChairs = baseSeats + nextChairs.length;
                      if (!active && effectiveGuests < capacityWithChairs) {
                        setGuests(capacityWithChairs);
                      } else if (active && effectiveGuests > capacityWithChairs) {
                        setGuests(capacityWithChairs);
                      }
                    }}
                  >
                    {active ? `✓ ${side.toUpperCase()} (+1)` : `+1 ${side.toUpperCase()} Chair`}
                  </button>
                );
              })}
              {extraChairs.length > 0 && (
                <button
                  type="button"
                  className="pill-btn"
                  style={{ color: 'var(--ios-red)' }}
                  onClick={() => {
                    onSetExtraChairs(table.id, []);
                    if (effectiveGuests > baseSeats) setGuests(baseSeats);
                  }}
                >
                  Remove Extra
                </button>
              )}
            </div>
          </div>
        )}

        {/* Merge Adjacent Tables (Short Distance Only, 6-15 Guests) */}
        {availableMergePresets.length > 0 && (
          <div className="ios-field">
            <label style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <Combine size={13} /> Merge Short-Distance Tables (6–15 Guests)
            </label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {availableMergePresets.map((preset) => {
                const members = preset.memberIds
                  .map((id) => allTables.find((t) => t.id === id))
                  .filter(Boolean);
                const tooFar = !areTablesShortDistance(members);
                const blocked =
                  tooFar ||
                  members.length !== preset.memberIds.length ||
                  members.some((m) => m.locked || m.mergedInto || m.mergedBox);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={blocked}
                    className="pill-btn"
                    title={tooFar ? 'Long distance tables cannot be merged' : preset.label}
                    style={blocked ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
                    onClick={() => {
                      onMergeTables(preset);
                      setGuests(preset.defaultGuests);
                    }}
                  >
                    <Combine size={12} /> {preset.label}
                    {tooFar ? ' (Too far)' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {isMerged && !table.locked && (
          <div className="ios-field">
            <button
              type="button"
              className="pill-btn"
              style={{ color: 'var(--ios-blue)' }}
              onClick={() => onUnmergeTable(table.id)}
            >
              <Split size={13} /> Split Merged Tables Back to Normal
            </button>
          </div>
        )}

        {/* Live Menu Order & Customer Bill Card */}
        <div
          className="ios-card"
          style={{
            marginBottom: 12,
            padding: '10px 12px',
            boxShadow: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>
              <Receipt size={13} style={{ color: 'var(--rose)' }} />
              {tableBill.itemCount > 0
                ? `${tableBill.itemCount} item${tableBill.itemCount === 1 ? '' : 's'} • Grand Total ₹${tableBill.grandTotal}`
                : 'No Menu Items Added Yet'}
            </div>
            <div
              style={{
                fontSize: 11,
                color: 'var(--text-secondary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {tableBill.itemCount > 0
                ? formatOrderSummary(table.orderItems)
                : 'Tap to add Soups, Pasta, Pizza, Coffee & calculate GST bill'}
            </div>
          </div>
          <button
            type="button"
            className="pill-btn active"
            style={{ flexShrink: 0 }}
            onClick={() => onOpenMenuForTable(table.id)}
          >
            <UtensilsCrossed size={12} /> {tableBill.itemCount > 0 ? 'Order / Bill' : '+ Add Menu'}
          </button>
        </div>

        {/* Customer Note, Reservation & Lock Controls */}
        {!table.locked ? (
          <>
            {/* Mode Switch: Walk-in Food Order vs Swiggy / District Reservation */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 6,
                marginBottom: 12,
                padding: 4,
                borderRadius: 14,
                background: 'var(--bg-chip)',
              }}
            >
              <button
                type="button"
                className={`pill-btn ${bookingMode === 'order' ? 'active' : ''}`}
                style={{ justifyContent: 'center', borderRadius: 10, border: 'none' }}
                onClick={() => setBookingMode('order')}
              >
                <Lock size={13} /> Food Order Lock
              </button>
              <button
                type="button"
                className={`pill-btn ${bookingMode === 'reserve' ? 'active' : ''}`}
                style={{ justifyContent: 'center', borderRadius: 10, border: 'none' }}
                onClick={() => setBookingMode('reserve')}
              >
                <CalendarCheck size={13} /> Reserve (Swiggy / District)
              </button>
            </div>

            {bookingMode === 'reserve' ? (
              <>
                <div className="ios-field">
                  <label>Reservation Platform</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {RESERVATION_PLATFORMS.map((plat) => {
                      const active = reservePlatform === plat.id;
                      return (
                        <button
                          key={plat.id}
                          type="button"
                          className="pill-btn"
                          style={{
                            justifyContent: 'center',
                            padding: '10px 12px',
                            background: active ? plat.color : undefined,
                            color: active ? '#fff' : undefined,
                            borderColor: active ? 'transparent' : undefined,
                            fontWeight: 800,
                          }}
                          onClick={() => setReservePlatform(plat.id)}
                        >
                          <CalendarCheck size={14} /> {plat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="ios-field">
                  <label>Customer Name / Booking ID</label>
                  <input
                    className="ios-input"
                    type="text"
                    placeholder="e.g. Rahul • 98765..."
                    value={reserveName}
                    onChange={(e) => setReserveName(e.target.value)}
                  />
                </div>

                <div className="ios-field">
                  <label>Reservation Time</label>
                  <input
                    className="ios-input"
                    type="text"
                    placeholder="e.g. 7:30 PM"
                    value={reserveTime}
                    onChange={(e) => setReserveTime(e.target.value)}
                    style={{ marginBottom: 7 }}
                  />
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {QUICK_TIMES.map((tm) => (
                      <button
                        key={tm}
                        type="button"
                        className={`pill-btn ${reserveTime === tm ? 'active' : ''}`}
                        style={{ fontSize: 11, padding: '4px 9px' }}
                        onClick={() => setReserveTime(tm)}
                      >
                        {tm}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  className="ios-btn primary"
                  style={{
                    background:
                      reservePlatform === 'District'
                        ? 'linear-gradient(135deg, #7c3aed, #5b21b6)'
                        : 'linear-gradient(135deg, #fc8019, #ea580c)',
                  }}
                  onClick={() =>
                    onReserveTable(table.id, {
                      platform: reservePlatform,
                      customerName: reserveName.trim() || 'Guest',
                      timeSlot: reserveTime.trim() || 'Reserved',
                      guests: effectiveGuests,
                      note: note.trim(),
                      lockedBy: deviceName || 'Staff',
                    })
                  }
                >
                  <CalendarCheck size={17} /> Lock Reserved via {reservePlatform}
                </button>
              </>
            ) : (
              <>
                <div className="ios-field">
                  <label>Order / Recognition Note (Optional)</label>
                  <input
                    className="ios-input"
                    type="text"
                    placeholder="e.g. 2x Rose Bun, Iced Latte..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 7 }}>
                    {QUICK_NOTES.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        className="pill-btn"
                        style={{ fontSize: 11, padding: '4px 9px' }}
                        onClick={() => setNote((prev) => (prev ? `${prev}, ${tag}` : tag))}
                      >
                        + {tag}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  className="ios-btn primary"
                  disabled={!canLockOrder}
                  style={!canLockOrder ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
                  onClick={() =>
                    onLockTable(table.id, {
                      guests: effectiveGuests,
                      note: note.trim(),
                      lockedBy: deviceName || 'Staff',
                    })
                  }
                >
                  <Lock size={17} />
                  {canLockOrder
                    ? `Lock ${displayTitle}`
                    : 'Select a Table Number Above First'}
                </button>
              </>
            )}
          </>
        ) : isReserved ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div
              className="ios-card"
              style={{
                boxShadow: 'none',
                borderColor: table.reservedPlatform === 'District' ? '#7c3aed' : '#fc8019',
                background:
                  table.reservedPlatform === 'District'
                    ? 'rgba(124, 58, 237, 0.14)'
                    : 'rgba(252, 128, 25, 0.14)',
              }}
            >
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 800,
                  color: table.reservedPlatform === 'District' ? '#a78bfa' : '#fc8019',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <CalendarCheck size={16} /> Reserved via {table.reservedPlatform}
              </div>
              <div style={{ fontSize: 13, marginTop: 6 }}>
                <strong>Guest:</strong> {table.reservedName || 'Customer'} •{' '}
                <strong>Time:</strong> {table.reservedTime || 'Upcoming'} •{' '}
                <strong>{table.guests || table.seats}p</strong>
              </div>
            </div>

            <button
              type="button"
              className="ios-btn green"
              onClick={() => onSeatReservation(table.id)}
            >
              <CheckCircle2 size={17} /> Customer Arrived • Seat &amp; Start Order
            </button>

            <div className="btn-row">
              <button
                type="button"
                className="ios-btn secondary"
                onClick={() => {
                  onLocateTable(table.id);
                  onClose();
                }}
              >
                <Crosshair size={16} /> Spotlight
              </button>
              <button
                type="button"
                className="ios-btn danger-soft"
                onClick={() => onUnlockAndClear(table.id)}
              >
                <Unlock size={16} /> Cancel Reservation
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="ios-card" style={{ marginBottom: 12, boxShadow: 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span>
                  <strong>Guests:</strong> {table.guests || table.seats}
                </span>
                <span>
                  <strong>Timer:</strong> {formatElapsed(table.lockedAt)}
                </span>
              </div>
              <div className="ios-field" style={{ marginTop: 10, marginBottom: 0 }}>
                <label>Order / Server Note</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="ios-input"
                    type="text"
                    value={note}
                    placeholder="Add order items or guest note..."
                    onChange={(e) => setNote(e.target.value)}
                  />
                  <button
                    type="button"
                    className="pill-btn active"
                    onClick={() => onUpdateTableMeta(table.id, { note: note.trim() })}
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>

            {/* Serving Status Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {table.status !== 'ready' && (
                <button
                  type="button"
                  className="ios-btn green"
                  onClick={() => onSetStatus(table.id, 'ready')}
                >
                  <BellRing size={17} /> Mark Food Ready to Serve
                </button>
              )}
              {table.status !== 'served' && (
                <button
                  type="button"
                  className="ios-btn blue"
                  onClick={() => onSetStatus(table.id, 'served')}
                >
                  <CheckCircle2 size={17} /> Mark Food Served
                </button>
              )}

              {/* Bill Payment & Close for Wiping */}
              <div
                className="ios-card"
                style={{
                  boxShadow: 'none',
                  padding: '10px 12px',
                  borderColor: 'rgba(52, 199, 89, 0.35)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 8,
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  <span>Customer Bill Settlement</span>
                  <span style={{ color: 'var(--ios-green)', fontSize: 15, fontWeight: 800 }}>
                    ₹{tableBill.grandTotal}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                  {['UPI', 'Cash', 'Card'].map((pm) => (
                    <button
                      key={pm}
                      type="button"
                      className={`pill-btn ${paymentMethod === pm ? 'active' : ''}`}
                      style={{ flex: 1, justifyContent: 'center' }}
                      onClick={() => setPaymentMethod(pm)}
                    >
                      {pm}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="ios-btn primary"
                  onClick={() => onPayAndCloseForCleaning(table.id, paymentMethod)}
                >
                  <IndianRupee size={16} />
                  {tableBill.grandTotal > 0
                    ? `Bill Paid (₹${tableBill.grandTotal} ${paymentMethod}) • Close for Wiping`
                    : `Bill Paid (${paymentMethod}) • Close for Wiping`}
                </button>
              </div>

              <div className="btn-row">
                <button
                  type="button"
                  className="ios-btn secondary"
                  onClick={() => {
                    onLocateTable(table.id);
                    onClose();
                  }}
                >
                  <Crosshair size={16} /> Spotlight
                </button>
                <button
                  type="button"
                  className="ios-btn danger-soft"
                  onClick={() => onUnlockAndClear(table.id)}
                >
                  <Unlock size={16} /> Unlock &amp; Free
                </button>
              </div>
              {isMerged && (
                <button
                  type="button"
                  className="ios-btn secondary"
                  onClick={() => {
                    onUnlockAndClear(table.id);
                    onUnmergeTable(table.id);
                  }}
                >
                  <Split size={16} /> Unlock &amp; Split Tables
                </button>
              )}
            </div>
          </>
        )}
          </>
        )}

        {/* Layout Edit Controls for custom tables */}
        {editLayoutMode && (
          <div
            style={{
              marginTop: 14,
              paddingTop: 12,
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)' }}>
              Layout Customization
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {['rect', 'round', 'small'].map((sh) => (
                <button
                  key={sh}
                  type="button"
                  className={`pill-btn ${table.shape === sh ? 'active' : ''}`}
                  onClick={() =>
                    onUpdateTableMeta(table.id, {
                      shape: sh,
                      chairLayout:
                        sh === 'round' ? 'around-3' : sh === 'small' ? 'sides-2' : 'sides-4',
                      seats: sh === 'round' ? 3 : sh === 'small' ? 2 : 4,
                    })
                  }
                >
                  Shape: {sh}
                </button>
              ))}
              {table.isCustom && (
                <button
                  type="button"
                  className="pill-btn"
                  style={{ color: 'var(--ios-red)' }}
                  onClick={() => onDeleteCustomTable(table.id)}
                >
                  <Trash2 size={13} /> Remove Table
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
