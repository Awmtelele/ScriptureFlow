// ═══════════════════════════════════════════════════════════════
// ScriptureFlow — "Silk White" Skeuomorphic Palette
// Rob Roy golden scale from Kigen.design
// Warm linen · Golden embossed surfaces · Tactile UI
// ═══════════════════════════════════════════════════════════════

// ─── Rob Roy Scale ──────────────────────────────────────────────
// 50:  #fffaea   100: #ffebc9   200: #ffdc8c   300: #ffd177
// 400: #ecbf6f   500: #cea763   600: #a98a52   700: #836a3e
// 800: #594727   900: #302612   950: #1f170a

// Backgrounds — warm cream canvas
const canvas       = '#fffaea';        // rob-roy-50 — primary
const canvasDeep   = '#ffebc9';        // rob-roy-100 — slightly warmer
const canvasLight  = '#FFFFFF';        // pure white raised surface

// Accent — warm gold
const accent       = '#cea763';        // rob-roy-500 — primary accent
const accentLight  = '#ecbf6f';        // rob-roy-400
const accentBright = '#ffd177';        // rob-roy-300
const accentDim    = 'rgba(206, 167, 99, 0.12)';
const accentBorder = 'rgba(206, 167, 99, 0.28)';

// Dark / emphasis
const dark         = '#836a3e';        // rob-roy-700
const darker       = '#594727';        // rob-roy-800
const darkest      = '#302612';        // rob-roy-900

// Text
const textPrimary  = '#1f170a';        // rob-roy-950 — darkest
const textSecondary= '#a98a52';        // rob-roy-600
const textMuted    = 'rgba(169, 138, 82, 0.65)';

// Semantic
const success      = '#3D7A4A';
const danger       = '#C0392B';

// Skeuomorphic tokens
const embossHighlight = 'rgba(255, 255, 255, 0.85)';
const embossShadow    = 'rgba(0, 0, 0, 0.12)';
const stitchColor     = 'rgba(131, 106, 62, 0.25)';
const insetBg         = 'rgba(0, 0, 0, 0.04)';

export const C = {
  // Backgrounds
  bg: canvas,
  bgDark: canvasDeep,
  bgLight: canvasLight,
  surface: canvasLight,
  card: canvasLight,

  // Rob Roy accent
  accent,
  accentLight,
  accentBright,
  accentDim,
  accentBorder,

  // Darker tones
  dark,
  darker,
  darkest,

  // Text
  text: textPrimary,
  textMuted: textSecondary,
  textMutedAlpha: textMuted,

  // Semantic
  success,
  danger,

  // Skeuo tokens
  embossHighlight,
  embossShadow,
  stitchColor,
  insetBg,

  // Legacy aliases
  leather: dark,
  leatherLight: accent,
  leatherDim: accentDim,
  leatherBorder: accentBorder,
  gold: accentLight,
  goldDim: accentDim,
  goldBorder: accentBorder,
  copper: accent,
  copperLight: accentLight,
  copperGlow: accentDim,
  copperBorder: accentBorder,
  amethyst: accentLight,
  amethystDim: accentDim,
  amethystBorder: accentBorder,
};

export default {
  light: {
    text: textPrimary,
    background: canvas,
    tint: dark,
    tabIconDefault: textSecondary,
    tabIconSelected: dark,
    primary: accent,
    secondary: accentLight,
    glassBorder: accentBorder,
    cardBg: canvasLight,
    accent: accentLight,
  },
  dark: {
    text: textPrimary,
    background: canvas,
    tint: dark,
    tabIconDefault: textSecondary,
    tabIconSelected: dark,
    primary: accent,
    secondary: accentLight,
    glassBorder: accentBorder,
    cardBg: canvasLight,
    accent: accentLight,
  },
};
