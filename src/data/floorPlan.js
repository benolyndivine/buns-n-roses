// Official Buns N Roses table number tokens
export const TABLE_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 20];

// Supported guest capacities for merged tables
export const MERGED_GUEST_COUNTS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

// Mergeable short-distance table zones matching the Buns N Roses layout
export const MERGE_PRESETS = [
  {
    id: 'left-window-top-2',
    label: 'Left Window Top (2 tables)',
    orientation: 'vertical',
    defaultGuests: 8,
    memberIds: ['t-l1-1', 't-l1-2'],
  },
  {
    id: 'left-window-bot-2',
    label: 'Left Window Lower (2 tables)',
    orientation: 'vertical',
    defaultGuests: 6,
    memberIds: ['t-l1-2', 't-l1-3'],
  },
  {
    id: 'left-window-3',
    label: 'Left Window Row (3 tables)',
    orientation: 'vertical',
    defaultGuests: 10,
    memberIds: ['t-l1-1', 't-l1-2', 't-l1-3'],
  },
  {
    id: 'left-inner-2',
    label: 'Left Inner Row (2 tables)',
    orientation: 'vertical',
    defaultGuests: 8,
    memberIds: ['t-l2-1', 't-l2-2'],
  },
  {
    id: 'front-row-2',
    label: 'Center Front (2 tables)',
    orientation: 'horizontal',
    defaultGuests: 8,
    memberIds: ['t-c-bot-l', 't-c-bot-r'],
  },
  {
    id: 'right-wing-top-2',
    label: 'Right Wing Top (2 tables)',
    orientation: 'vertical',
    defaultGuests: 8,
    memberIds: ['t-r3-1', 't-r3-2'],
  },
  {
    id: 'right-wing-bot-2',
    label: 'Right Wing Lower (2 tables)',
    orientation: 'vertical',
    defaultGuests: 8,
    memberIds: ['t-r3-2', 't-r3-3'],
  },
  {
    id: 'right-wing-3',
    label: 'Right Wing Column (3 tables)',
    orientation: 'vertical',
    defaultGuests: 12,
    memberIds: ['t-r3-1', 't-r3-2', 't-r3-3'],
  },
  // Upstairs Cafe & AC Room short-distance merges
  {
    id: 'cafe-left-2',
    label: 'Cafe 1 + Cafe 2 (2 bars)',
    orientation: 'vertical',
    defaultGuests: 6,
    memberIds: ['t-cafe-1', 't-cafe-2'],
  },
  {
    id: 'cafe-right-2',
    label: 'Cafe 3 + Cafe 4 (2 tables)',
    orientation: 'vertical',
    defaultGuests: 8,
    memberIds: ['t-cafe-3', 't-cafe-4'],
  },
  {
    id: 'ac-room-2',
    label: 'AC Room 1 + 2 (2 tables)',
    orientation: 'horizontal',
    defaultGuests: 8,
    memberIds: ['t-ac-1', 't-ac-2'],
  },
];

// Validates that consecutive tables in a merge group are within short physical distance
export function areTablesShortDistance(members) {
  if (!members || members.length < 2) return false;
  const MAX_EDGE_GAP = 12; // percentage of floor canvas
  for (let i = 0; i < members.length - 1; i++) {
    const a = members[i];
    const b = members[i + 1];
    const gapX = Math.max(0, Math.abs(a.x - b.x) - (a.w + b.w) / 2);
    const gapY = Math.max(0, Math.abs(a.y - b.y) - (a.h + b.h) / 2);
    if (Math.hypot(gapX, gapY) > MAX_EDGE_GAP) {
      return false;
    }
  }
  return true;
}

// Returns empty sides where 1 extra chair per side can be added (sides without existing chairs)
export function getEmptyChairSides(table) {
  if (table.mergedBox && table.mergedTableIds?.length > 1) {
    return table.mergedBox.orientation === 'horizontal' ? ['left', 'right'] : ['top', 'bottom'];
  }
  switch (table.chairLayout) {
    case 'sides-4':
    case 'sides-2':
      return ['top', 'bottom'];
    case 'top-bottom-4':
      return ['left', 'right'];
    case 'around-3':
      return ['top'];
    case 'bottom-2':
      return ['left', 'right'];
    case 'right-2':
      return ['top', 'bottom'];
    default:
      return ['top', 'bottom'];
  }
}

export function getExtraChairsList(table) {
  if (Array.isArray(table?.extraChairs)) return table.extraChairs;
  if (table?.extraChair) return [table.extraChair];
  return [];
}

export function getBaseSeats(table) {
  if (table?.mergedBox && table?.mergedTableIds?.length > 1) {
    return table.mergedBaseSeats || table.mergedSeats || 8;
  }
  return table?.seats || 4;
}

export function computeExtraChairsForGuests(table, guestCount) {
  const emptySides = getEmptyChairSides(table);
  const baseSeats = getBaseSeats(table);
  const needed = Math.max(0, Math.min(emptySides.length, guestCount - baseSeats));
  if (needed === 0) return [];
  const current = getExtraChairsList(table).filter((s) => emptySides.includes(s));
  const next = [...current];
  for (const side of emptySides) {
    if (next.length >= needed) break;
    if (!next.includes(side)) next.push(side);
  }
  return next.slice(0, needed);
}

// Service counter dispatch origin (percentage coordinates on floor canvas)
export const SERVICE_COUNTER_ORIGIN = { x: 45, y: 88 };

// Exact spatial floor plan matching the Buns N Roses prototype drawing
export const INITIAL_TABLES = [
  // Left Wing — Top Round Table (3 chairs)
  {
    id: 't-l-round',
    zone: 'Left Wing • Top Corner',
    shape: 'round',
    seats: 3,
    chairLayout: 'around-3',
    x: 24.5,
    y: 14.5,
    w: 8.2,
    h: 12.2,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  // Left Wing — Column 1 (Top, Middle, Bottom small)
  {
    id: 't-l1-1',
    zone: 'Left Wing • Window Row 1',
    shape: 'rect',
    seats: 4,
    chairLayout: 'sides-4',
    x: 17.5,
    y: 33.5,
    w: 7.4,
    h: 11.4,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  {
    id: 't-l1-2',
    zone: 'Left Wing • Window Row 2',
    shape: 'rect',
    seats: 4,
    chairLayout: 'sides-4',
    x: 17.5,
    y: 50.5,
    w: 7.4,
    h: 11.4,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  {
    id: 't-l1-3',
    zone: 'Left Wing • Near Waiting',
    shape: 'small',
    seats: 2,
    chairLayout: 'sides-2',
    x: 18,
    y: 66.5,
    w: 6.2,
    h: 8.6,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  // Left Wing — Column 2 (Inner Left)
  {
    id: 't-l2-1',
    zone: 'Left Inner • Row 1',
    shape: 'rect',
    seats: 4,
    chairLayout: 'sides-4',
    x: 31,
    y: 33.5,
    w: 7.4,
    h: 11.4,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  {
    id: 't-l2-2',
    zone: 'Left Inner • Row 2',
    shape: 'rect',
    seats: 4,
    chairLayout: 'sides-4',
    x: 31,
    y: 50.5,
    w: 7.4,
    h: 11.4,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  // Center Zone — Above & Below Plants
  {
    id: 't-c-top',
    zone: 'Center • Above Plants',
    shape: 'rect',
    seats: 4,
    chairLayout: 'top-bottom-4',
    x: 53.5,
    y: 33.5,
    w: 8.8,
    h: 9.8,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  {
    id: 't-c-bot-l',
    zone: 'Center • Front Left',
    shape: 'rect',
    seats: 4,
    chairLayout: 'top-bottom-4',
    x: 45,
    y: 63.5,
    w: 9.2,
    h: 10.2,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  {
    id: 't-c-bot-r',
    zone: 'Center • Front Right',
    shape: 'rect',
    seats: 4,
    chairLayout: 'top-bottom-4',
    x: 62.5,
    y: 63,
    w: 9.8,
    h: 10.4,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  // Right Wing — Column 3 (4 stacked tables)
  {
    id: 't-r3-1',
    zone: 'Right Inner • Row 1',
    shape: 'rect',
    seats: 4,
    chairLayout: 'sides-4',
    x: 76.5,
    y: 26,
    w: 7.4,
    h: 10.8,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  {
    id: 't-r3-2',
    zone: 'Right Inner • Row 2',
    shape: 'rect',
    seats: 4,
    chairLayout: 'sides-4',
    x: 76.5,
    y: 41.5,
    w: 7.4,
    h: 10.8,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  {
    id: 't-r3-3',
    zone: 'Right Inner • Row 3',
    shape: 'rect',
    seats: 4,
    chairLayout: 'sides-4',
    x: 76.5,
    y: 57,
    w: 7.4,
    h: 10.2,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  {
    id: 't-r3-4',
    zone: 'Right Inner • Bottom 2-Seat',
    shape: 'small',
    seats: 2,
    chairLayout: 'sides-2',
    x: 78.5,
    y: 71.5,
    w: 6,
    h: 8,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  // Right Edge — Round Table below Waiting
  {
    id: 't-r-round',
    zone: 'Right Edge • Near Stairs',
    shape: 'round',
    seats: 3,
    chairLayout: 'around-3',
    x: 91,
    y: 37.5,
    w: 7.2,
    h: 10.6,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
];

// Upstairs Cafe & AC Room (above Round stairs to cafe)
export const CAFE_COFFEE_ORIGIN = { x: 82.5, y: 66 };

export const CAFE_TABLES = [
  {
    id: 't-cafe-top',
    floor: 'cafe',
    fixedLabel: 'Cafe Bar',
    zone: 'Upstairs • Top Counter',
    shape: 'rect',
    seats: 2,
    chairLayout: 'bottom-2',
    x: 49,
    y: 17.5,
    w: 15,
    h: 6.2,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  {
    id: 't-cafe-1',
    floor: 'cafe',
    fixedLabel: 'Cafe 1',
    zone: 'Upstairs • Left Wall 1',
    shape: 'rect',
    seats: 2,
    chairLayout: 'right-2',
    x: 31,
    y: 41.5,
    w: 5.5,
    h: 13.5,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  {
    id: 't-cafe-2',
    floor: 'cafe',
    fixedLabel: 'Cafe 2',
    zone: 'Upstairs • Left Wall 2',
    shape: 'rect',
    seats: 2,
    chairLayout: 'right-2',
    x: 31,
    y: 57.5,
    w: 5.5,
    h: 13.5,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  {
    id: 't-cafe-3',
    floor: 'cafe',
    fixedLabel: 'Cafe 3',
    zone: 'Upstairs • Right Row 1',
    shape: 'rect',
    seats: 4,
    chairLayout: 'sides-4',
    x: 68,
    y: 35.5,
    w: 9.2,
    h: 13,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  {
    id: 't-cafe-4',
    floor: 'cafe',
    fixedLabel: 'Cafe 4',
    zone: 'Upstairs • Right Row 2',
    shape: 'rect',
    seats: 4,
    chairLayout: 'sides-4',
    x: 68,
    y: 53.5,
    w: 9.2,
    h: 13,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  // Enclosed AC Room Tables
  {
    id: 't-ac-1',
    floor: 'cafe',
    fixedLabel: 'AC 1',
    zone: 'AC Room • Table 1',
    shape: 'rect',
    seats: 4,
    chairLayout: 'top-bottom-4',
    x: 42.5,
    y: 84,
    w: 11,
    h: 8.5,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
  {
    id: 't-ac-2',
    floor: 'cafe',
    fixedLabel: 'AC 2',
    zone: 'AC Room • Table 2',
    shape: 'rect',
    seats: 4,
    chairLayout: 'top-bottom-4',
    x: 62,
    y: 84,
    w: 11,
    h: 8.5,
    tableNumber: null,
    locked: false,
    status: 'empty',
    guests: 0,
    note: '',
    lockedAt: null,
    lockedBy: '',
  },
];

export const CAFE_LANDMARKS = [
  {
    id: 'lm-cafe-stairs',
    type: 'stairs',
    label: 'Round stairs',
    linkToFloor: 'main',
    x: 24,
    y: 26,
    w: 10.5,
    h: 15,
  },
  {
    id: 'lm-ac-room',
    type: 'ac-room',
    label: 'AC ROOM',
    x: 52.5,
    y: 82.5,
    w: 42,
    h: 24,
  },
  {
    id: 'lm-coffee-machine',
    type: 'service',
    label: 'Coffee machine and area',
    x: 83,
    y: 66.5,
    w: 14.5,
    h: 11.5,
  },
  {
    id: 'lm-cafe-storeroom',
    type: 'facility',
    label: 'Cafe store room',
    x: 83,
    y: 83.5,
    w: 13,
    h: 15,
  },
];

export function ensureAllFloorTables(tables = []) {
  const normalized = tables.map((t) => ({ ...t, floor: t.floor || 'main' }));
  const hasCafe = normalized.some((t) => t.floor === 'cafe');
  if (hasCafe) return normalized;
  return [...normalized, ...CAFE_TABLES.map((t) => ({ ...t }))];
}

export const LANDMARKS = [
  {
    id: 'lm-waiting-left',
    type: 'waiting',
    label: 'Waiting',
    seats: 3,
    x: 7.5,
    y: 67.5,
    w: 9.2,
    h: 6.5,
  },
  {
    id: 'lm-plants',
    type: 'plants',
    label: 'Plants',
    x: 53.5,
    y: 48.5,
    w: 16.5,
    h: 5.5,
  },
  {
    id: 'lm-waiting-right',
    type: 'waiting',
    label: 'Waiting',
    seats: 3,
    x: 90.5,
    y: 21,
    w: 9.8,
    h: 6.5,
  },
  {
    id: 'lm-stairs',
    type: 'stairs',
    label: 'Round stairs to cafe',
    linkToFloor: 'cafe',
    x: 91.5,
    y: 54.5,
    w: 9.5,
    h: 13.5,
  },
  {
    id: 'lm-sakyaa',
    type: 'adjacent',
    label: 'Sakyaa Textiles',
    x: 91.5,
    y: 73.5,
    w: 9.5,
    h: 17.5,
  },
  {
    id: 'lm-restroom',
    type: 'facility',
    label: 'Hand wash / Restroom',
    x: 15,
    y: 89,
    w: 22,
    h: 7.5,
  },
  {
    id: 'lm-service-counter',
    type: 'service',
    label: 'Service counter',
    x: 45,
    y: 89,
    w: 32,
    h: 7.5,
  },
  {
    id: 'lm-cashier',
    type: 'cashier',
    label: 'Cashier',
    x: 68.5,
    y: 89,
    w: 12.2,
    h: 7.5,
  },
  {
    id: 'lm-storeroom',
    type: 'facility',
    label: 'Store room',
    x: 80.5,
    y: 89,
    w: 9.2,
    h: 7.5,
  },
];

export function createDefaultCafeState() {
  return {
    version: 3,
    lastAction: 'Initialized Main Floor & Upstairs Cafe/AC floor maps',
    tables: [
      ...INITIAL_TABLES.map((t) => ({ ...t, floor: 'main' })),
      ...CAFE_TABLES.map((t) => ({ ...t })),
    ],
    orderHistory: [],
  };
}

export const RESERVATION_PLATFORMS = [
  { id: 'Swiggy', label: 'Swiggy', color: '#FC8019' },
  { id: 'District', label: 'District', color: '#7C3AED' },
];

export const STATUS_META = {
  empty: {
    label: 'Available',
    short: 'Open',
    tone: 'neutral',
  },
  reserved: {
    label: 'Reserved',
    short: 'Reserved',
    tone: 'indigo',
  },
  ordered: {
    label: 'Order Locked',
    short: 'Cooking',
    tone: 'amber',
  },
  ready: {
    label: 'Ready to Serve',
    short: 'Serve Now',
    tone: 'green',
  },
  served: {
    label: 'Served',
    short: 'Served',
    tone: 'blue',
  },
  cleaning: {
    label: 'Wiping & Cleaning',
    short: 'Wiping',
    tone: 'purple',
  },
};
