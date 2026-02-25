// ═══════════════════════════════════════════════════════════════
// ScriptureFlow — "Byzantine Dusk" Palette
// Deep Violet + Warm Copper/Candlelight + Amethyst Highlights
// Cathedral gradient: violet-indigo → dark mahogany → midnight blue
// ═══════════════════════════════════════════════════════════════

// Backgrounds — rich gradient layers
const byzantineViolet = '#100820';    // Deep royal violet (base)
const richMahogany = '#1E0B08';    // Dark warm mahogany
const midnightSapphire = '#0B1535';   // Deep midnight blue
const cardSurface = '#1A0B32';    // Elevated card layer

// Accent — Warm Copper / Candlelight
const copper = '#E8924A';        // Primary accent — warm candlelight
const copperLight = '#F2B86A';        // Brighter copper-gold
const copperGlow = 'rgba(232, 146, 74, 0.12)';
const copperBorder = 'rgba(232, 146, 74, 0.22)';

// Secondary — Amethyst
const amethyst = '#A87BD4';      // Soft violet highlight
const amethystDim = 'rgba(168, 123, 212, 0.15)';
const amethystBorder = 'rgba(168, 123, 212, 0.2)';

// Text — warm parchment
const parchment = '#F5EAD2';      // Warm aged parchment
const parchmentMuted = 'rgba(245, 234, 210, 0.52)';

// Semantic
const success = '#4CAF7D';
const danger = '#E05C5C';

export const C = {
  // Backgrounds
  bg: byzantineViolet,
  surface: cardSurface,
  card: cardSurface,
  mahogany: richMahogany,
  sapphire: midnightSapphire,

  // Copper accent
  copper,
  copperLight,
  copperGlow,
  copperBorder,

  // Amethyst accent
  amethyst,
  amethystDim,
  amethystBorder,

  // Text
  text: parchment,
  textMuted: parchmentMuted,

  // Semantic
  success,
  danger,

  // Legacy aliases (used by tab bar & old screens)
  gold: copper,
  goldLight: copperLight,
  goldDim: copperGlow,
  goldBorder: copperBorder,
};

export default {
  light: {
    text: parchment,
    background: byzantineViolet,
    tint: copper,
    tabIconDefault: 'rgba(245, 234, 210, 0.3)',
    tabIconSelected: copper,
    primary: copper,
    secondary: copperLight,
    glassBorder: copperBorder,
    cardBg: `rgba(26, 11, 50, 0.9)`,
    accent: amethyst,
  },
  dark: {
    text: parchment,
    background: byzantineViolet,
    tint: copper,
    tabIconDefault: 'rgba(245, 234, 210, 0.3)',
    tabIconSelected: copper,
    primary: copper,
    secondary: copperLight,
    glassBorder: copperBorder,
    cardBg: `rgba(26, 11, 50, 0.9)`,
    accent: amethyst,
  },
};
