import { useMemo, useState } from 'react';
import {
  X,
  Search,
  Plus,
  Minus,
  Receipt,
  Copy,
  Check,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  DIET_META,
  calculateBill,
} from '../data/menu';

export default function MenuBillModal({
  initialTableId,
  tables,
  onClose,
  onSaveTableOrder,
}) {
  const visibleTables = useMemo(
    () =>
      tables
        .filter(
          (t) =>
            !t.mergedInto &&
            ((t.tableNumber !== null && t.tableNumber !== undefined) || Boolean(t.fixedLabel))
        )
        .sort((a, b) => (a.tableNumber ?? 999) - (b.tableNumber ?? 999)),
    [tables]
  );

  const [targetId, setTargetId] = useState(initialTableId || 'walkin');
  const activeTable =
    targetId === 'walkin' ? null : tables.find((t) => t.id === targetId) || null;

  // Standalone walk-in cart when no table is selected
  const [walkinItems, setWalkinItems] = useState([]);
  const [walkinGst, setWalkinGst] = useState(5);
  const [walkinDiscount, setWalkinDiscount] = useState(0);

  const [category, setCategory] = useState('all');
  const [dietFilter, setDietFilter] = useState('all'); // 'all' | 'veg'
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const orderItems = useMemo(
    () => (activeTable ? activeTable.orderItems || [] : walkinItems),
    [activeTable, walkinItems]
  );
  const gstRate = activeTable ? (activeTable.gstRate ?? 5) : walkinGst;
  const discountPct = activeTable ? (activeTable.discountPct ?? 0) : walkinDiscount;

  const bill = useMemo(
    () => calculateBill(orderItems, gstRate, discountPct),
    [orderItems, gstRate, discountPct]
  );

  const qtyMap = useMemo(() => {
    const m = new Map();
    orderItems.forEach((item) => m.set(item.id, item.qty));
    return m;
  }, [orderItems]);

  const filteredMenu = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (dietFilter === 'veg' && item.diet !== 'veg' && item.diet !== 'drink') return false;
      if (q) {
        return (
          item.name.toLowerCase().includes(q) ||
          (item.description || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [category, dietFilter, query]);

  const commitOrderChange = (nextItems, nextGst = gstRate, nextDiscount = discountPct) => {
    if (activeTable) {
      onSaveTableOrder(activeTable.id, {
        orderItems: nextItems,
        gstRate: nextGst,
        discountPct: nextDiscount,
      });
    } else {
      setWalkinItems(nextItems);
      setWalkinGst(nextGst);
      setWalkinDiscount(nextDiscount);
    }
  };

  const handleAdjustItem = (menuItem, delta) => {
    const existing = orderItems.find((i) => i.id === menuItem.id);
    let nextItems;
    if (!existing && delta > 0) {
      nextItems = [
        ...orderItems,
        {
          id: menuItem.id,
          name: menuItem.name,
          price: menuItem.price,
          diet: menuItem.diet,
          qty: 1,
        },
      ];
    } else if (existing) {
      const nextQty = existing.qty + delta;
      if (nextQty <= 0) {
        nextItems = orderItems.filter((i) => i.id !== menuItem.id);
      } else {
        nextItems = orderItems.map((i) =>
          i.id === menuItem.id ? { ...i, qty: nextQty } : i
        );
      }
    } else {
      return;
    }
    commitOrderChange(nextItems);
  };

  const handleCopyBill = () => {
    const header = activeTable
      ? `BUNS N ROSES — Table #${activeTable.tableNumber}`
      : 'BUNS N ROSES — Counter Bill';
    const lines = orderItems.map(
      (i) => `${i.qty} x ${i.name} = ₹${i.price * i.qty}`
    );
    const summary = [
      header,
      '------------------------',
      ...lines,
      '------------------------',
      `Subtotal: ₹${bill.subtotal.toFixed(2)}`,
      bill.discountAmount > 0 ? `Discount (${bill.discountPct}%): -₹${bill.discountAmount.toFixed(2)}` : null,
      bill.gstRate > 0
        ? `CGST (${bill.gstRate / 2}%): ₹${bill.cgst.toFixed(2)}\nSGST (${bill.gstRate / 2}%): ₹${bill.sgst.toFixed(2)}`
        : 'GST: ₹0.00',
      `GRAND TOTAL: ₹${bill.grandTotal}`,
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard?.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="sheet-backdrop" onClick={() => onClose(activeTable?.id || null)}>
      <div
        className="ios-sheet menu-bill-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-grabber" />

        {/* Header */}
        <div className="sheet-header" style={{ marginBottom: 10 }}>
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <UtensilsCrossed size={18} style={{ color: 'var(--rose)' }} />
              Menu &amp; Bill Calculator
            </h2>
            <p>
              {activeTable
                ? `Ordering for ${
                    activeTable.tableNumber
                      ? activeTable.fixedLabel
                        ? `${activeTable.fixedLabel} #${activeTable.tableNumber}`
                        : `Table #${activeTable.tableNumber}`
                      : activeTable.fixedLabel || activeTable.zone
                  } (${activeTable.zone})`
                : 'Walk-in / Counter Bill • Prices Exclusive of GST'}
            </p>
          </div>
          <button
            className="ios-icon-btn"
            onClick={() => onClose(activeTable?.id || null)}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Target Table Selector */}
        <div className="menu-table-strip">
          <button
            type="button"
            className={`pill-btn ${targetId === 'walkin' ? 'active' : ''}`}
            onClick={() => setTargetId('walkin')}
          >
            Counter / Walk-in
          </button>
          {visibleTables.map((t) => {
            const count = (t.orderItems || []).reduce((s, i) => s + i.qty, 0);
            const pillTitle = t.tableNumber
              ? t.fixedLabel
                ? `${t.fixedLabel} #${t.tableNumber}`
                : `Table #${t.tableNumber}`
              : t.fixedLabel;
            return (
              <button
                key={t.id}
                type="button"
                className={`pill-btn ${targetId === t.id ? 'active' : ''}`}
                onClick={() => setTargetId(t.id)}
              >
                {pillTitle}
                {count > 0 ? ` (${count})` : ''}
              </button>
            );
          })}
        </div>

        {/* Search + Veg Filter */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search
              size={14}
              style={{
                position: 'absolute',
                left: 11,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-tertiary)',
              }}
            />
            <input
              className="ios-input"
              type="text"
              placeholder="Search pasta, coffee, pizza, fries..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ paddingLeft: 32, paddingTop: 8, paddingBottom: 8, fontSize: 13 }}
            />
          </div>
          <button
            type="button"
            className={`pill-btn ${dietFilter === 'veg' ? 'active' : ''}`}
            onClick={() => setDietFilter((d) => (d === 'veg' ? 'all' : 'veg'))}
          >
            Veg Only
          </button>
        </div>

        {/* Category Pills */}
        <div className="menu-cat-strip">
          {MENU_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`pill-btn ${category === cat.id ? 'active' : ''}`}
              onClick={() => setCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Split Menu & Bill Area */}
        <div className="menu-bill-grid">
          {/* Menu List */}
          <div className="menu-items-list">
            {filteredMenu.map((item) => {
              const qty = qtyMap.get(item.id) || 0;
              const diet = DIET_META[item.diet] || DIET_META.veg;
              return (
                <div key={item.id} className="menu-item-row">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span
                        title={diet.label}
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: diet.color,
                          flexShrink: 0,
                        }}
                      />
                      <strong style={{ fontSize: 13 }}>{item.name}</strong>
                      {item.tag && (
                        <span
                          style={{
                            fontSize: 9,
                            fontWeight: 700,
                            padding: '1px 5px',
                            borderRadius: 999,
                            background: 'var(--ios-amber-soft)',
                            color: 'var(--ios-amber)',
                          }}
                        >
                          {item.tag}
                        </span>
                      )}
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
                      ₹{item.price} • {item.description}
                    </div>
                  </div>

                  <div className="qty-stepper">
                    {qty > 0 ? (
                      <>
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => handleAdjustItem(item, -1)}
                        >
                          <Minus size={13} />
                        </button>
                        <span className="qty-val">{qty}</span>
                        <button
                          type="button"
                          className="qty-btn plus"
                          aria-label={`Add ${item.name}`}
                          onClick={() => handleAdjustItem(item, 1)}
                        >
                          <Plus size={13} />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="pill-btn active"
                        style={{ padding: '5px 10px', fontSize: 11 }}
                        onClick={() => handleAdjustItem(item, 1)}
                      >
                        <Plus size={12} /> ₹{item.price}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            {filteredMenu.length === 0 && (
              <div style={{ padding: 20, textAlign: 'center', fontSize: 12, color: 'var(--text-secondary)' }}>
                No matching menu items found.
              </div>
            )}
          </div>

          {/* Live Customer Bill Summary */}
          <div className="bill-summary-card">
            <div className="ios-card-title" style={{ marginBottom: 8 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Receipt size={14} /> Customer Bill
              </span>
              {orderItems.length > 0 && (
                <button
                  type="button"
                  className="pill-btn"
                  style={{ color: 'var(--ios-red)', padding: '3px 8px', fontSize: 11 }}
                  onClick={() => commitOrderChange([])}
                >
                  <Trash2 size={11} /> Clear
                </button>
              )}
            </div>

            {orderItems.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', padding: '12px 0' }}>
                Tap <strong>+ ₹</strong> on menu items to add them to{' '}
                {activeTable ? `Table #${activeTable.tableNumber}` : 'this bill'}.
              </div>
            ) : (
              <>
                <div className="bill-lines">
                  {orderItems.map((item) => (
                    <div key={item.id} className="bill-line">
                      <span>
                        {item.qty}× {item.name}
                      </span>
                      <strong>₹{item.price * item.qty}</strong>
                    </div>
                  ))}
                </div>

                {/* GST & Discount Controls */}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                  {[0, 5, 12, 18].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      className={`pill-btn ${gstRate === rate ? 'active' : ''}`}
                      style={{ fontSize: 10, padding: '3px 8px' }}
                      onClick={() => commitOrderChange(orderItems, rate, discountPct)}
                    >
                      GST {rate}%
                    </button>
                  ))}
                  {[0, 5, 10].map((disc) => (
                    <button
                      key={`d-${disc}`}
                      type="button"
                      className={`pill-btn ${discountPct === disc ? 'active' : ''}`}
                      style={{ fontSize: 10, padding: '3px 8px' }}
                      onClick={() => commitOrderChange(orderItems, gstRate, disc)}
                    >
                      {disc === 0 ? 'No Disc' : `-${disc}%`}
                    </button>
                  ))}
                </div>

                <div className="bill-totals">
                  <div className="bill-total-row">
                    <span>Subtotal (Excl. GST)</span>
                    <span>₹{bill.subtotal.toFixed(2)}</span>
                  </div>
                  {bill.discountAmount > 0 && (
                    <div className="bill-total-row" style={{ color: 'var(--ios-green)' }}>
                      <span>Discount ({bill.discountPct}%)</span>
                      <span>-₹{bill.discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  {bill.gstRate > 0 && (
                    <>
                      <div className="bill-total-row">
                        <span>CGST ({bill.gstRate / 2}%)</span>
                        <span>₹{bill.cgst.toFixed(2)}</span>
                      </div>
                      <div className="bill-total-row">
                        <span>SGST ({bill.gstRate / 2}%)</span>
                        <span>₹{bill.sgst.toFixed(2)}</span>
                      </div>
                    </>
                  )}
                  <div className="bill-grand-total">
                    <span>Grand Total</span>
                    <span>₹{bill.grandTotal}</span>
                  </div>
                </div>

                <div className="btn-row" style={{ marginTop: 10 }}>
                  <button type="button" className="ios-btn secondary" onClick={handleCopyBill}>
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                    {copied ? 'Copied Bill' : 'Copy Receipt'}
                  </button>
                  <button
                    type="button"
                    className="ios-btn primary"
                    onClick={() => onClose(activeTable?.id || null)}
                  >
                    Done (₹{bill.grandTotal})
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
