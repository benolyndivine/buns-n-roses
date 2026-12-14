import { useMemo, useState } from 'react';
import {
  BarChart3,
  IndianRupee,
  Utensils,
  CreditCard,
  Banknote,
  Smartphone,
  Sparkles,
  Trash2,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { getIndiaDateParts } from '../data/indianThemes';

function formatTime(ts) {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function DashboardView({
  tables,
  orderHistory,
  onClearHistory,
  onOpenFloorMap,
}) {
  const [scope, setScope] = useState('today'); // 'today' | 'all'
  const [confirmClear, setConfirmClear] = useState(false);

  const todayIso = getIndiaDateParts().iso;

  const visibleTables = useMemo(() => tables.filter((t) => !t.mergedInto), [tables]);
  const activeOrdersCount = visibleTables.filter(
    (t) => t.locked && (t.status === 'ordered' || t.status === 'ready' || t.status === 'served')
  ).length;
  const cleaningCount = visibleTables.filter((t) => t.status === 'cleaning').length;
  const openCount = visibleTables.filter((t) => !t.locked && t.status === 'empty').length;

  const filteredHistory = useMemo(() => {
    if (scope === 'today') {
      return orderHistory.filter((o) => o.istDate === todayIso);
    }
    return orderHistory;
  }, [orderHistory, scope, todayIso]);

  const stats = useMemo(() => {
    let amountReceived = 0;
    let totalGst = 0;
    let totalSubtotal = 0;
    const byMethod = { UPI: 0, Cash: 0, Card: 0 };
    const itemTally = new Map();

    filteredHistory.forEach((order) => {
      amountReceived += Number(order.amountReceived || 0);
      totalGst += Number(order.gstAmount || 0);
      totalSubtotal += Number(order.subtotal || 0);
      const method = order.paymentMethod || 'UPI';
      byMethod[method] = (byMethod[method] || 0) + Number(order.amountReceived || 0);

      (order.orderItems || []).forEach((item) => {
        const prev = itemTally.get(item.id) || {
          id: item.id,
          name: item.name,
          qty: 0,
          revenue: 0,
        };
        prev.qty += item.qty;
        prev.revenue += item.price * item.qty;
        itemTally.set(item.id, prev);
      });
    });

    const paidTablesCount = filteredHistory.length;
    const totalTablesOrdered = paidTablesCount + (scope === 'today' ? activeOrdersCount : 0);
    const avgBill = paidTablesCount > 0 ? Math.round(amountReceived / paidTablesCount) : 0;
    const topItems = Array.from(itemTally.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 6);

    return {
      paidTablesCount,
      totalTablesOrdered,
      amountReceived,
      totalGst,
      totalSubtotal,
      avgBill,
      byMethod,
      topItems,
    };
  }, [filteredHistory, activeOrdersCount, scope]);

  const maxMethodVal = Math.max(1, stats.byMethod.UPI, stats.byMethod.Cash, stats.byMethod.Card);

  return (
    <div className="mobile-view-page dashboard-page">
      {/* Header & Scope Filter */}
      <div className="ios-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 7 }}>
            <BarChart3 size={19} style={{ color: 'var(--rose)' }} />
            Buns N Roses Sales Dashboard
          </h2>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
            IST Date: {todayIso} • Synced with Firebase
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <button
            type="button"
            className={`pill-btn ${scope === 'today' ? 'active' : ''}`}
            onClick={() => setScope('today')}
          >
            Today
          </button>
          <button
            type="button"
            className={`pill-btn ${scope === 'all' ? 'active' : ''}`}
            onClick={() => setScope('all')}
          >
            All Time
          </button>
          <button
            type="button"
            className="pill-btn"
            onClick={onOpenFloorMap}
          >
            Floor Map
          </button>
        </div>
      </div>

      {/* Primary KPI Cards */}
      <div className="dashboard-kpi-grid">
        <div className="ios-card kpi-card accent-rose">
          <div className="kpi-label">
            <Utensils size={14} /> Total Tables Ordered
          </div>
          <div className="kpi-value">{stats.totalTablesOrdered}</div>
          <div className="kpi-sub">
            {stats.paidTablesCount} paid &amp; closed
            {scope === 'today' ? ` • ${activeOrdersCount} active now` : ''}
          </div>
        </div>

        <div className="ios-card kpi-card accent-green">
          <div className="kpi-label">
            <IndianRupee size={14} /> Amount Received
          </div>
          <div className="kpi-value">₹{stats.amountReceived.toLocaleString('en-IN')}</div>
          <div className="kpi-sub">
            Avg bill ₹{stats.avgBill.toLocaleString('en-IN')} • GST ₹{stats.totalGst.toFixed(0)}
          </div>
        </div>

        <div className="ios-card kpi-card">
          <div className="kpi-label">
            <Sparkles size={14} /> Live Floor Status
          </div>
          <div className="kpi-value" style={{ fontSize: 22 }}>
            {activeOrdersCount} Active • {cleaningCount} Wiping
          </div>
          <div className="kpi-sub">{openCount} tables open (no number allocated)</div>
        </div>
      </div>

      {/* Payment Breakdown & Top Items */}
      <div className="dashboard-two-col">
        <div className="ios-card">
          <div className="ios-card-title">
            <span>Amount Received by Mode</span>
            <span>₹{stats.amountReceived.toLocaleString('en-IN')}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { id: 'UPI', label: 'UPI / QR', icon: Smartphone, color: 'var(--ios-blue)' },
              { id: 'Cash', label: 'Cash', icon: Banknote, color: 'var(--ios-green)' },
              { id: 'Card', label: 'Card', icon: CreditCard, color: 'var(--rose)' },
            ].map((m) => {
              const Icon = m.icon;
              const val = stats.byMethod[m.id] || 0;
              const pct = Math.round((val / maxMethodVal) * 100);
              return (
                <div key={m.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700 }}>
                      <Icon size={13} style={{ color: m.color }} /> {m.label}
                    </span>
                    <strong>₹{val.toLocaleString('en-IN')}</strong>
                  </div>
                  <div
                    style={{
                      height: 7,
                      borderRadius: 999,
                      background: 'var(--bg-chip)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${val > 0 ? Math.max(6, pct) : 0}%`,
                        height: '100%',
                        borderRadius: 999,
                        background: m.color,
                        transition: 'width 0.35s ease',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="ios-card">
          <div className="ios-card-title">
            <span>Top Menu Items Ordered</span>
            <span>{stats.topItems.length} items</span>
          </div>

          {stats.topItems.length === 0 ? (
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', padding: '12px 0' }}>
              Paid orders will appear here once customers settle their bills.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {stats.topItems.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 12,
                    padding: '6px 9px',
                    borderRadius: 10,
                    background: 'var(--bg-chip)',
                  }}
                >
                  <span style={{ fontWeight: 600 }}>
                    <strong>{item.qty}×</strong> {item.name}
                  </span>
                  <strong>₹{item.revenue.toLocaleString('en-IN')}</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Paid Orders History */}
      <div className="ios-card">
        <div className="ios-card-title">
          <span>Paid Table Bills ({filteredHistory.length})</span>
          {orderHistory.length > 0 && (
            confirmClear ? (
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="pill-btn"
                  style={{ color: 'var(--ios-red)', fontSize: 11 }}
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  className="pill-btn"
                  style={{ fontSize: 11 }}
                  onClick={() => setConfirmClear(false)}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="pill-btn"
                style={{ color: 'var(--ios-red)', fontSize: 11 }}
                onClick={() => setConfirmClear(true)}
              >
                <Trash2 size={11} /> Clear History
              </button>
            )
          )}
        </div>

        {filteredHistory.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '18px 8px', fontSize: 12, color: 'var(--text-secondary)' }}>
            No paid bills recorded {scope === 'today' ? 'today' : 'yet'}. Serve a table and tap{' '}
            <strong>Bill Paid • Close for Cleaning</strong> to record revenue.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filteredHistory.slice(0, 40).map((order) => (
              <div
                key={order.id}
                className="queue-row"
                style={{ cursor: 'default' }}
              >
                <div className="queue-num served" style={{ fontSize: order.fixedLabel ? 12 : undefined }}>
                  {order.tableNumber ? `#${order.tableNumber}` : order.fixedLabel || 'Walk'}
                </div>
                <div className="queue-meta">
                  <strong>
                    {order.tableNumber
                      ? order.fixedLabel
                        ? `${order.fixedLabel} #${order.tableNumber}`
                        : `Table #${order.tableNumber}`
                      : order.fixedLabel || 'Counter Order'}{' '}
                    • {order.paymentMethod || 'UPI'}
                  </strong>
                  <span>
                    {(order.orderItems || []).length > 0
                      ? order.orderItems.map((i) => `${i.qty}× ${i.name}`).join(', ')
                      : order.note || order.zone}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                    <Clock size={10} /> {formatTime(order.paidAt)}
                    <CheckCircle2 size={10} style={{ color: 'var(--ios-green)' }} /> Paid
                  </span>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--ios-green)' }}>
                    ₹{Number(order.amountReceived || 0).toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>
                    GST ₹{Number(order.gstAmount || 0).toFixed(0)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
