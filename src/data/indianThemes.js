// Automatic Indian Seasons (Ritu) & Festivals Liquid Glass Theme Engine
// Evaluates current date in IST (Asia/Kolkata) and switches automatically.

export const INDIAN_THEMES = {
  // === INDIAN SEASONS (RITU) ===
  winter: {
    id: 'winter',
    category: 'season',
    name: 'Indian Winter',
    badge: 'Winter Cozy',
    emoji: '☕',
    subtitle: 'Hemant & Shishir • Chai & Rose Mist',
    light: {
      accent: '#C93B5B',
      accentDeep: '#991E3C',
      secondary: '#D97736',
      bgApp: '#F4EEF1',
      bgCanvas: 'rgba(255, 250, 251, 0.68)',
      orb1: 'rgba(201, 59, 91, 0.24)',
      orb2: 'rgba(217, 119, 54, 0.18)',
      orb3: 'rgba(130, 175, 225, 0.20)',
    },
    dark: {
      accent: '#FF5C82',
      accentDeep: '#D63259',
      secondary: '#F59E56',
      bgApp: '#110D10',
      bgCanvas: 'rgba(28, 20, 25, 0.62)',
      orb1: 'rgba(255, 92, 130, 0.24)',
      orb2: 'rgba(245, 158, 86, 0.16)',
      orb3: 'rgba(92, 140, 210, 0.18)',
    },
  },
  spring: {
    id: 'spring',
    category: 'season',
    name: 'Vasant Spring',
    badge: 'Vasant Bloom',
    emoji: '🌸',
    subtitle: 'Fresh Blossom & Honey Gold',
    light: {
      accent: '#D84376',
      accentDeep: '#AD2454',
      secondary: '#2B9E6B',
      bgApp: '#F8EFF4',
      bgCanvas: 'rgba(255, 251, 253, 0.68)',
      orb1: 'rgba(232, 95, 145, 0.25)',
      orb2: 'rgba(52, 199, 130, 0.18)',
      orb3: 'rgba(250, 195, 90, 0.20)',
    },
    dark: {
      accent: '#FF6B9D',
      accentDeep: '#D93B72',
      secondary: '#45D092',
      bgApp: '#130D12',
      bgCanvas: 'rgba(30, 20, 28, 0.62)',
      orb1: 'rgba(255, 107, 157, 0.24)',
      orb2: 'rgba(69, 208, 146, 0.16)',
      orb3: 'rgba(250, 195, 90, 0.15)',
    },
  },
  summer: {
    id: 'summer',
    category: 'season',
    name: 'Grishma Summer',
    badge: 'Mango & Mint',
    emoji: '🥭',
    subtitle: 'Cool Mint Glass & Alphonso Gold',
    light: {
      accent: '#E06D1B',
      accentDeep: '#B54E08',
      secondary: '#0D9488',
      bgApp: '#F6F4EE',
      bgCanvas: 'rgba(255, 253, 248, 0.68)',
      orb1: 'rgba(245, 158, 11, 0.25)',
      orb2: 'rgba(20, 184, 166, 0.20)',
      orb3: 'rgba(249, 115, 22, 0.18)',
    },
    dark: {
      accent: '#FF9F43',
      accentDeep: '#E07419',
      secondary: '#2DD4BF',
      bgApp: '#12100C',
      bgCanvas: 'rgba(30, 26, 20, 0.62)',
      orb1: 'rgba(255, 159, 67, 0.24)',
      orb2: 'rgba(45, 212, 191, 0.18)',
      orb3: 'rgba(251, 146, 60, 0.16)',
    },
  },
  monsoon: {
    id: 'monsoon',
    category: 'season',
    name: 'Varsha Monsoon',
    badge: 'Monsoon Mist',
    emoji: '🌧️',
    subtitle: 'Peacock Teal & Raindrop Glass',
    light: {
      accent: '#0E7C86',
      accentDeep: '#095860',
      secondary: '#3B82F6',
      bgApp: '#ECF3F6',
      bgCanvas: 'rgba(248, 253, 255, 0.68)',
      orb1: 'rgba(14, 148, 160, 0.24)',
      orb2: 'rgba(59, 130, 246, 0.20)',
      orb3: 'rgba(16, 185, 129, 0.18)',
    },
    dark: {
      accent: '#22D3EE',
      accentDeep: '#0891B2',
      secondary: '#60A5FA',
      bgApp: '#0B1216',
      bgCanvas: 'rgba(18, 28, 34, 0.64)',
      orb1: 'rgba(34, 211, 238, 0.22)',
      orb2: 'rgba(96, 165, 250, 0.20)',
      orb3: 'rgba(52, 211, 153, 0.15)',
    },
  },
  autumn: {
    id: 'autumn',
    category: 'season',
    name: 'Sharad Autumn',
    badge: 'Sharad Gold',
    emoji: '🍂',
    subtitle: 'Crisp Sky & Marigold Breeze',
    light: {
      accent: '#C45328',
      accentDeep: '#963512',
      secondary: '#2563EB',
      bgApp: '#F6F1ED',
      bgCanvas: 'rgba(255, 252, 249, 0.68)',
      orb1: 'rgba(217, 119, 6, 0.22)',
      orb2: 'rgba(56, 189, 248, 0.20)',
      orb3: 'rgba(225, 85, 55, 0.18)',
    },
    dark: {
      accent: '#FB923C',
      accentDeep: '#EA580C',
      secondary: '#38BDF8',
      bgApp: '#130F0D',
      bgCanvas: 'rgba(32, 25, 21, 0.62)',
      orb1: 'rgba(251, 146, 60, 0.22)',
      orb2: 'rgba(56, 189, 248, 0.18)',
      orb3: 'rgba(244, 63, 94, 0.15)',
    },
  },

  // === INDIAN FESTIVALS ===
  sankranti: {
    id: 'sankranti',
    category: 'festival',
    name: 'Pongal & Sankranti',
    badge: 'Happy Pongal',
    emoji: '🪁',
    subtitle: 'Harvest Gold, Sugarcane & Kite Sky',
    light: {
      accent: '#D97706',
      accentDeep: '#A14E03',
      secondary: '#15803D',
      bgApp: '#FAF4E8',
      bgCanvas: 'rgba(255, 253, 246, 0.70)',
      orb1: 'rgba(245, 158, 11, 0.28)',
      orb2: 'rgba(34, 197, 94, 0.20)',
      orb3: 'rgba(14, 165, 233, 0.18)',
    },
    dark: {
      accent: '#FBBF24',
      accentDeep: '#D97706',
      secondary: '#4ADE80',
      bgApp: '#141009',
      bgCanvas: 'rgba(34, 27, 16, 0.64)',
      orb1: 'rgba(251, 191, 36, 0.25)',
      orb2: 'rgba(74, 222, 128, 0.16)',
      orb3: 'rgba(56, 189, 248, 0.16)',
    },
  },
  republic: {
    id: 'republic',
    category: 'festival',
    name: 'Republic Day',
    badge: 'Republic Day',
    emoji: '🇮🇳',
    subtitle: 'Saffron, Pure Glass & India Green',
    light: {
      accent: '#EA580C',
      accentDeep: '#C2410C',
      secondary: '#16A34A',
      bgApp: '#F4F5F7',
      bgCanvas: 'rgba(255, 255, 255, 0.72)',
      orb1: 'rgba(249, 115, 22, 0.24)',
      orb2: 'rgba(22, 163, 74, 0.20)',
      orb3: 'rgba(37, 99, 235, 0.16)',
    },
    dark: {
      accent: '#FB923C',
      accentDeep: '#EA580C',
      secondary: '#22C55E',
      bgApp: '#0F1115',
      bgCanvas: 'rgba(24, 27, 34, 0.64)',
      orb1: 'rgba(251, 146, 60, 0.24)',
      orb2: 'rgba(34, 197, 94, 0.20)',
      orb3: 'rgba(96, 165, 250, 0.16)',
    },
  },
  shivaratri: {
    id: 'shivaratri',
    category: 'festival',
    name: 'Maha Shivaratri',
    badge: 'Shivaratri',
    emoji: '🔱',
    subtitle: 'Cosmic Indigo & Moonlight Silver',
    light: {
      accent: '#4F46E5',
      accentDeep: '#3730A3',
      secondary: '#7C3AED',
      bgApp: '#EEF0F8',
      bgCanvas: 'rgba(249, 250, 255, 0.70)',
      orb1: 'rgba(99, 102, 241, 0.25)',
      orb2: 'rgba(139, 92, 246, 0.20)',
      orb3: 'rgba(56, 189, 248, 0.18)',
    },
    dark: {
      accent: '#818CF8',
      accentDeep: '#6366F1',
      secondary: '#A78BFA',
      bgApp: '#0B0C16',
      bgCanvas: 'rgba(18, 20, 36, 0.66)',
      orb1: 'rgba(129, 140, 248, 0.26)',
      orb2: 'rgba(167, 139, 250, 0.20)',
      orb3: 'rgba(56, 189, 248, 0.16)',
    },
  },
  holi: {
    id: 'holi',
    category: 'festival',
    name: 'Holi Festival',
    badge: 'Happy Holi',
    emoji: '🎨',
    subtitle: 'Gulal Magenta, Marigold & Aqua',
    light: {
      accent: '#DB2777',
      accentDeep: '#9D174D',
      secondary: '#06B6D4',
      bgApp: '#F8EFF6',
      bgCanvas: 'rgba(255, 252, 254, 0.68)',
      orb1: 'rgba(236, 72, 153, 0.28)',
      orb2: 'rgba(6, 182, 212, 0.24)',
      orb3: 'rgba(250, 204, 21, 0.24)',
    },
    dark: {
      accent: '#F472B6',
      accentDeep: '#DB2777',
      secondary: '#22D3EE',
      bgApp: '#140B14',
      bgCanvas: 'rgba(32, 18, 32, 0.64)',
      orb1: 'rgba(244, 114, 182, 0.28)',
      orb2: 'rgba(34, 211, 238, 0.22)',
      orb3: 'rgba(250, 204, 21, 0.18)',
    },
  },
  newyear: {
    id: 'newyear',
    category: 'festival',
    name: 'Ugadi / Baisakhi / Vishu',
    badge: 'Harvest New Year',
    emoji: '🌾',
    subtitle: 'Golden Konikkonna & Mango Leaf',
    light: {
      accent: '#CA8A04',
      accentDeep: '#854D0E',
      secondary: '#16A34A',
      bgApp: '#F8F5EA',
      bgCanvas: 'rgba(255, 253, 246, 0.70)',
      orb1: 'rgba(234, 179, 8, 0.28)',
      orb2: 'rgba(34, 197, 94, 0.20)',
      orb3: 'rgba(249, 115, 22, 0.16)',
    },
    dark: {
      accent: '#FACC15',
      accentDeep: '#CA8A04',
      secondary: '#4ADE80',
      bgApp: '#131109',
      bgCanvas: 'rgba(31, 28, 16, 0.64)',
      orb1: 'rgba(250, 204, 21, 0.25)',
      orb2: 'rgba(74, 222, 128, 0.18)',
      orb3: 'rgba(251, 146, 60, 0.15)',
    },
  },
  eid: {
    id: 'eid',
    category: 'festival',
    name: 'Eid Mubarak',
    badge: 'Eid Mubarak',
    emoji: '🌙',
    subtitle: 'Emerald Crescent & Lantern Gold',
    light: {
      accent: '#059669',
      accentDeep: '#065F46',
      secondary: '#D97706',
      bgApp: '#ECF6F2',
      bgCanvas: 'rgba(249, 255, 252, 0.70)',
      orb1: 'rgba(16, 185, 129, 0.25)',
      orb2: 'rgba(245, 158, 11, 0.20)',
      orb3: 'rgba(20, 184, 166, 0.18)',
    },
    dark: {
      accent: '#34D399',
      accentDeep: '#059669',
      secondary: '#FBBF24',
      bgApp: '#0A1310',
      bgCanvas: 'rgba(16, 32, 26, 0.64)',
      orb1: 'rgba(52, 211, 153, 0.24)',
      orb2: 'rgba(251, 191, 36, 0.18)',
      orb3: 'rgba(45, 212, 191, 0.16)',
    },
  },
  independence: {
    id: 'independence',
    category: 'festival',
    name: 'Independence Day',
    badge: 'Independence Day',
    emoji: '🇮🇳',
    subtitle: 'Tiranga Saffron, Glass & Green',
    light: {
      accent: '#EA580C',
      accentDeep: '#C2410C',
      secondary: '#16A34A',
      bgApp: '#F3F5F8',
      bgCanvas: 'rgba(255, 255, 255, 0.72)',
      orb1: 'rgba(249, 115, 22, 0.26)',
      orb2: 'rgba(22, 163, 74, 0.22)',
      orb3: 'rgba(37, 99, 235, 0.16)',
    },
    dark: {
      accent: '#FB923C',
      accentDeep: '#EA580C',
      secondary: '#4ADE80',
      bgApp: '#0F1216',
      bgCanvas: 'rgba(24, 28, 36, 0.64)',
      orb1: 'rgba(251, 146, 60, 0.24)',
      orb2: 'rgba(74, 222, 128, 0.20)',
      orb3: 'rgba(96, 165, 250, 0.16)',
    },
  },
  rakhi: {
    id: 'rakhi',
    category: 'festival',
    name: 'Raksha Bandhan',
    badge: 'Raksha Bandhan',
    emoji: '🧵',
    subtitle: 'Silken Rose, Thread Gold & Lilac',
    light: {
      accent: '#C026D3',
      accentDeep: '#86198F',
      secondary: '#D97706',
      bgApp: '#F6EEF8',
      bgCanvas: 'rgba(255, 251, 255, 0.70)',
      orb1: 'rgba(192, 38, 211, 0.22)',
      orb2: 'rgba(245, 158, 11, 0.20)',
      orb3: 'rgba(244, 63, 94, 0.18)',
    },
    dark: {
      accent: '#E879F9',
      accentDeep: '#C026D3',
      secondary: '#FBBF24',
      bgApp: '#140D16',
      bgCanvas: 'rgba(32, 21, 36, 0.64)',
      orb1: 'rgba(232, 121, 249, 0.24)',
      orb2: 'rgba(251, 191, 36, 0.18)',
      orb3: 'rgba(251, 113, 133, 0.16)',
    },
  },
  janmashtami: {
    id: 'janmashtami',
    category: 'festival',
    name: 'Janmashtami',
    badge: 'Janmashtami',
    emoji: '🦚',
    subtitle: 'Peacock Royal Blue & Flute Gold',
    light: {
      accent: '#0284C7',
      accentDeep: '#0369A1',
      secondary: '#10B981',
      bgApp: '#ECF3FA',
      bgCanvas: 'rgba(249, 252, 255, 0.70)',
      orb1: 'rgba(2, 132, 199, 0.25)',
      orb2: 'rgba(16, 185, 129, 0.20)',
      orb3: 'rgba(245, 158, 11, 0.18)',
    },
    dark: {
      accent: '#38BDF8',
      accentDeep: '#0284C7',
      secondary: '#34D399',
      bgApp: '#0A1019',
      bgCanvas: 'rgba(17, 26, 39, 0.64)',
      orb1: 'rgba(56, 189, 248, 0.25)',
      orb2: 'rgba(52, 211, 153, 0.18)',
      orb3: 'rgba(251, 191, 36, 0.16)',
    },
  },
  onam: {
    id: 'onam',
    category: 'festival',
    name: 'Onam Festival',
    badge: 'Happy Onam',
    emoji: '🌼',
    subtitle: 'Pookalam Marigold & Kasavu Ivory',
    light: {
      accent: '#D97706',
      accentDeep: '#92400E',
      secondary: '#15803D',
      bgApp: '#FAF6EB',
      bgCanvas: 'rgba(255, 253, 245, 0.72)',
      orb1: 'rgba(245, 158, 11, 0.28)',
      orb2: 'rgba(22, 163, 74, 0.20)',
      orb3: 'rgba(239, 68, 68, 0.15)',
    },
    dark: {
      accent: '#FBBF24',
      accentDeep: '#D97706',
      secondary: '#4ADE80',
      bgApp: '#14120A',
      bgCanvas: 'rgba(34, 30, 17, 0.64)',
      orb1: 'rgba(251, 191, 36, 0.26)',
      orb2: 'rgba(74, 222, 128, 0.18)',
      orb3: 'rgba(248, 113, 113, 0.14)',
    },
  },
  ganesh: {
    id: 'ganesh',
    category: 'festival',
    name: 'Ganesh Chaturthi',
    badge: 'Ganpati Bappa',
    emoji: '🪔',
    subtitle: 'Modak Saffron & Vermilion Red',
    light: {
      accent: '#DC2626',
      accentDeep: '#991B1B',
      secondary: '#F59E0B',
      bgApp: '#FAF0ED',
      bgCanvas: 'rgba(255, 251, 249, 0.70)',
      orb1: 'rgba(239, 68, 68, 0.24)',
      orb2: 'rgba(245, 158, 11, 0.24)',
      orb3: 'rgba(234, 88, 12, 0.18)',
    },
    dark: {
      accent: '#F87171',
      accentDeep: '#DC2626',
      secondary: '#FBBF24',
      bgApp: '#160B0B',
      bgCanvas: 'rgba(34, 18, 18, 0.64)',
      orb1: 'rgba(248, 113, 113, 0.24)',
      orb2: 'rgba(251, 191, 36, 0.22)',
      orb3: 'rgba(251, 146, 60, 0.16)',
    },
  },
  navratri: {
    id: 'navratri',
    category: 'festival',
    name: 'Navratri & Dussehra',
    badge: 'Navratri',
    emoji: '🌺',
    subtitle: 'Festive Crimson, Dandiya & Gold',
    light: {
      accent: '#E11D48',
      accentDeep: '#9F1239',
      secondary: '#D97706',
      bgApp: '#F9EEF2',
      bgCanvas: 'rgba(255, 250, 252, 0.70)',
      orb1: 'rgba(225, 29, 72, 0.26)',
      orb2: 'rgba(245, 158, 11, 0.22)',
      orb3: 'rgba(168, 85, 247, 0.18)',
    },
    dark: {
      accent: '#FB7185',
      accentDeep: '#E11D48',
      secondary: '#FBBF24',
      bgApp: '#160B10',
      bgCanvas: 'rgba(34, 17, 25, 0.64)',
      orb1: 'rgba(251, 113, 133, 0.26)',
      orb2: 'rgba(251, 191, 36, 0.20)',
      orb3: 'rgba(192, 132, 252, 0.18)',
    },
  },
  diwali: {
    id: 'diwali',
    category: 'festival',
    name: 'Diwali (Festival of Lights)',
    badge: 'Happy Diwali',
    emoji: '✨',
    subtitle: 'Warm Diya Gold & Royal Plum Glass',
    light: {
      accent: '#D97706',
      accentDeep: '#92400E',
      secondary: '#9333EA',
      bgApp: '#F9F2EA',
      bgCanvas: 'rgba(255, 252, 246, 0.70)',
      orb1: 'rgba(245, 158, 11, 0.30)',
      orb2: 'rgba(147, 51, 234, 0.20)',
      orb3: 'rgba(225, 29, 72, 0.18)',
    },
    dark: {
      accent: '#FBBF24',
      accentDeep: '#D97706',
      secondary: '#C084FC',
      bgApp: '#140D18',
      bgCanvas: 'rgba(31, 20, 38, 0.66)',
      orb1: 'rgba(251, 191, 36, 0.28)',
      orb2: 'rgba(192, 132, 252, 0.22)',
      orb3: 'rgba(251, 113, 133, 0.18)',
    },
  },
  christmas: {
    id: 'christmas',
    category: 'festival',
    name: 'Christmas Fest',
    badge: 'Merry Christmas',
    emoji: '🎄',
    subtitle: 'Berry Crimson & Pine Emerald',
    light: {
      accent: '#DC2626',
      accentDeep: '#991B1B',
      secondary: '#15803D',
      bgApp: '#F4EFEF',
      bgCanvas: 'rgba(255, 252, 252, 0.70)',
      orb1: 'rgba(220, 38, 38, 0.24)',
      orb2: 'rgba(21, 128, 61, 0.22)',
      orb3: 'rgba(245, 158, 11, 0.16)',
    },
    dark: {
      accent: '#F87171',
      accentDeep: '#DC2626',
      secondary: '#4ADE80',
      bgApp: '#0F1311',
      bgCanvas: 'rgba(24, 30, 27, 0.64)',
      orb1: 'rgba(248, 113, 113, 0.24)',
      orb2: 'rgba(74, 222, 128, 0.20)',
      orb3: 'rgba(251, 191, 36, 0.14)',
    },
  },
};

// Lunar & harvest Indian festival windows (YYYY-MM-DD inclusive ranges for 2025-2029)
const FESTIVAL_RANGES = [
  // 2025
  { start: '2025-02-25', end: '2025-02-27', themeId: 'shivaratri' },
  { start: '2025-03-13', end: '2025-03-15', themeId: 'holi' },
  { start: '2025-03-29', end: '2025-04-01', themeId: 'eid' },
  { start: '2025-04-13', end: '2025-04-15', themeId: 'newyear' },
  { start: '2025-06-06', end: '2025-06-08', themeId: 'eid' },
  { start: '2025-08-08', end: '2025-08-10', themeId: 'rakhi' },
  { start: '2025-08-16', end: '2025-08-17', themeId: 'janmashtami' },
  { start: '2025-08-27', end: '2025-09-02', themeId: 'ganesh' },
  { start: '2025-09-04', end: '2025-09-06', themeId: 'onam' },
  { start: '2025-09-22', end: '2025-10-03', themeId: 'navratri' },
  { start: '2025-10-18', end: '2025-10-23', themeId: 'diwali' },

  // 2026
  { start: '2026-02-14', end: '2026-02-16', themeId: 'shivaratri' },
  { start: '2026-03-03', end: '2026-03-05', themeId: 'holi' },
  { start: '2026-03-19', end: '2026-03-22', themeId: 'eid' },
  { start: '2026-04-13', end: '2026-04-15', themeId: 'newyear' },
  { start: '2026-05-26', end: '2026-05-28', themeId: 'eid' },
  { start: '2026-08-25', end: '2026-08-29', themeId: 'onam' },
  { start: '2026-09-03', end: '2026-09-05', themeId: 'janmashtami' },
  { start: '2026-09-14', end: '2026-09-20', themeId: 'ganesh' },
  { start: '2026-10-11', end: '2026-10-20', themeId: 'navratri' },
  { start: '2026-11-06', end: '2026-11-11', themeId: 'diwali' },

  // 2027
  { start: '2027-03-05', end: '2027-03-07', themeId: 'shivaratri' },
  { start: '2027-03-09', end: '2027-03-11', themeId: 'eid' },
  { start: '2027-03-21', end: '2027-03-23', themeId: 'holi' },
  { start: '2027-04-13', end: '2027-04-15', themeId: 'newyear' },
  { start: '2027-05-16', end: '2027-05-18', themeId: 'eid' },
  { start: '2027-08-16', end: '2027-08-18', themeId: 'rakhi' },
  { start: '2027-08-24', end: '2027-08-26', themeId: 'janmashtami' },
  { start: '2027-09-04', end: '2027-09-09', themeId: 'ganesh' },
  { start: '2027-09-11', end: '2027-09-13', themeId: 'onam' },
  { start: '2027-09-30', end: '2027-10-09', themeId: 'navratri' },
  { start: '2027-10-27', end: '2027-11-01', themeId: 'diwali' },

  // 2028
  { start: '2028-02-23', end: '2028-02-25', themeId: 'shivaratri' },
  { start: '2028-02-26', end: '2028-02-28', themeId: 'eid' },
  { start: '2028-03-10', end: '2028-03-12', themeId: 'holi' },
  { start: '2028-04-13', end: '2028-04-15', themeId: 'newyear' },
  { start: '2028-08-04', end: '2028-08-06', themeId: 'rakhi' },
  { start: '2028-08-12', end: '2028-08-14', themeId: 'janmashtami' },
  { start: '2028-08-23', end: '2028-08-28', themeId: 'ganesh' },
  { start: '2028-09-01', end: '2028-09-03', themeId: 'onam' },
  { start: '2028-09-19', end: '2028-09-28', themeId: 'navratri' },
  { start: '2028-10-15', end: '2028-10-20', themeId: 'diwali' },
];

export function getIndiaDateParts(date = new Date()) {
  try {
    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const parts = fmt.formatToParts(date);
    const year = Number(parts.find((p) => p.type === 'year')?.value);
    const month = Number(parts.find((p) => p.type === 'month')?.value);
    const day = Number(parts.find((p) => p.type === 'day')?.value);
    const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return { year, month, day, iso };
  } catch {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return { year, month, day, iso };
  }
}

export function resolveIndianTheme(preference = 'auto', date = new Date()) {
  if (preference && preference !== 'auto' && INDIAN_THEMES[preference]) {
    return {
      theme: INDIAN_THEMES[preference],
      source: 'pinned',
      dateIso: getIndiaDateParts(date).iso,
    };
  }

  const { month, day, iso } = getIndiaDateParts(date);

  // 1. Fixed solar-date Indian festivals
  if (month === 1 && day >= 13 && day <= 16) {
    return { theme: INDIAN_THEMES.sankranti, source: 'auto-festival', dateIso: iso };
  }
  if (month === 1 && (day === 25 || day === 26)) {
    return { theme: INDIAN_THEMES.republic, source: 'auto-festival', dateIso: iso };
  }
  if (month === 8 && (day === 14 || day === 15)) {
    return { theme: INDIAN_THEMES.independence, source: 'auto-festival', dateIso: iso };
  }
  if (month === 12 && day >= 24 && day <= 26) {
    return { theme: INDIAN_THEMES.christmas, source: 'auto-festival', dateIso: iso };
  }

  // 2. Lunar & harvest festival ranges
  const matchedRange = FESTIVAL_RANGES.find((r) => iso >= r.start && iso <= r.end);
  if (matchedRange && INDIAN_THEMES[matchedRange.themeId]) {
    return {
      theme: INDIAN_THEMES[matchedRange.themeId],
      source: 'auto-festival',
      dateIso: iso,
    };
  }

  // 3. Fallback to Indian Seasons (Ritu)
  if (month === 12 || month === 1) {
    return { theme: INDIAN_THEMES.winter, source: 'auto-season', dateIso: iso };
  }
  if (month === 2 || month === 3) {
    return { theme: INDIAN_THEMES.spring, source: 'auto-season', dateIso: iso };
  }
  if (month >= 4 && month <= 6) {
    return { theme: INDIAN_THEMES.summer, source: 'auto-season', dateIso: iso };
  }
  if (month >= 7 && month <= 9) {
    return { theme: INDIAN_THEMES.monsoon, source: 'auto-season', dateIso: iso };
  }
  return { theme: INDIAN_THEMES.autumn, source: 'auto-season', dateIso: iso };
}
