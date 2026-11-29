/**
 * colorPalette.js
 * Mapas de colores e iconos por subcategoría y estado físico.
 * Todos los valores son clases Tailwind o strings hex puros para usar en SVG/inline styles.
 */

// ─── Colores por subcategoría ────────────────────────────────────────────────
export const BG_BY_SUBCAT = {
  'Alcalino':            'bg-[#FF6B6B]',
  'Alcalinotérreos':     'bg-[#FF9F43]',
  'Lantánidos':          'bg-[#FF78C4]',
  'Actínido':            'bg-[#A55EEA]',
  'Metal de transición': 'bg-[#FECA57]',
  'Metal del bloque p':  'bg-[#1DD1A1]',
  'Semimetal':           'bg-[#00D2D3]',
  'Otros no metales':    'bg-[#54A0FF]',
  'Desconocido':         'bg-[#C8D6E5]',
};

// Hex puro para uso en SVG, canvas o inline styles
export const HEX_BY_SUBCAT = {
  'Alcalino':            '#FF6B6B',
  'Alcalinotérreos':     '#FF9F43',
  'Lantánidos':          '#FF78C4',
  'Actínido':            '#A55EEA',
  'Metal de transición': '#FECA57',
  'Metal del bloque p':  '#1DD1A1',
  'Semimetal':           '#00D2D3',
  'Otros no metales':    '#54A0FF',
  'Desconocido':         '#C8D6E5',
};

// Color de texto contraste para cada subcategoría
export const TEXT_BY_SUBCAT = {
  'Alcalino':            'text-white',
  'Alcalinotérreos':     'text-white',
  'Lantánidos':          'text-white',
  'Actínido':            'text-white',
  'Metal de transición': 'text-slate-800',
  'Metal del bloque p':  'text-white',
  'Semimetal':           'text-slate-800',
  'Otros no metales':    'text-white',
  'Desconocido':         'text-slate-600',
};

// ─── Iconos de estado físico ─────────────────────────────────────────────────
export const ICON_BY_ESTADO = {
  'Sólido':      '🪨',
  'Líquido':     '💧',
  'Gas':         '☁️',
  'Desconocido': '❓',
};

// Clases Tailwind para badge de estado
export const BADGE_BY_ESTADO = {
  'Sólido':      'bg-amber-100 text-amber-700',
  'Líquido':     'bg-blue-100 text-blue-700',
  'Gas':         'bg-sky-100 text-sky-600',
  'Desconocido': 'bg-slate-200 text-slate-500',
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
/** Devuelve la clase bg Tailwind de la subcategoría (con fallback) */
export function bgClass(subcategoria) {
  return BG_BY_SUBCAT[subcategoria] ?? BG_BY_SUBCAT['Desconocido'];
}

/** Devuelve el hex de la subcategoría (con fallback) */
export function hexColor(subcategoria) {
  return HEX_BY_SUBCAT[subcategoria] ?? HEX_BY_SUBCAT['Desconocido'];
}

/** Devuelve la clase text Tailwind de la subcategoría */
export function textClass(subcategoria) {
  return TEXT_BY_SUBCAT[subcategoria] ?? TEXT_BY_SUBCAT['Desconocido'];
}

// ─── Listas para los filtros ─────────────────────────────────────────────────
export const SUBCATEGORIAS = Object.keys(BG_BY_SUBCAT);

export const TIPOS_GENERALES = ['Metal', 'Semimetal', 'No metal', 'Desconocido'];

export const ESTADOS = ['Sólido', 'Líquido', 'Gas', 'Desconocido'];
