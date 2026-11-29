/**
 * FilterBar.jsx
 * Barra de búsqueda + chips de filtros por subcategoría, tipo general y estado.
 * Llama a onFilterChange({ query, subcategoria, tipoGeneral, estado }) al cambiar.
 */

import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import {
  BG_BY_SUBCAT,
  HEX_BY_SUBCAT,
  TEXT_BY_SUBCAT,
  ICON_BY_ESTADO,
  BADGE_BY_ESTADO,
  SUBCATEGORIAS,
  ESTADOS,
} from '../utils/colorPalette.js';

// ── Chip individual ──────────────────────────────────────────────────────────
function Chip({ label, icon, active, colorBg, colorText, onClick }) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={`
        inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-700
        border-2 transition-all duration-150 select-none whitespace-nowrap
        ${active
          ? `${colorBg} ${colorText} border-transparent shadow-md scale-105`
          : 'bg-white text-slate-500 border-slate-200 hover:border-slate-400'}
      `}
    >
      {icon && <span>{icon}</span>}
      {label}
    </button>
  );
}

// ── Componente principal ──────────────────────────────────────────────────────
export default function FilterBar({ onFilterChange }) {
  const [query,        setQuery]        = useState('');
  const [subcat,       setSubcat]       = useState('');
  const [tipoGeneral,  setTipoGeneral]  = useState('');
  const [estado,       setEstado]       = useState('');

  function emit(newQuery, newSubcat, newTipo, newEstado) {
    onFilterChange({
      query:        newQuery,
      subcategoria: newSubcat,
      tipoGeneral:  newTipo,
      estado:       newEstado,
    });
  }

  function handleQuery(e) {
    setQuery(e.target.value);
    emit(e.target.value, subcat, tipoGeneral, estado);
  }

  function toggleSubcat(s) {
    const next = subcat === s ? '' : s;
    setSubcat(next);
    setTipoGeneral('');
    setEstado('');
    emit(query, next, '', '');
  }

  function toggleEstado(s) {
    const next = estado === s ? '' : s;
    setEstado(next);
    setTipoGeneral('');
    setSubcat('');
    emit(query, '', '', next);
  }

  function clearAll() {
    setQuery('');
    setSubcat('');
    setTipoGeneral('');
    setEstado('');
    emit('', '', '', '');
  }

  const hasFilter = query || subcat || tipoGeneral || estado;

  return (
    <div className="flex flex-col gap-3 p-4 bg-white/80 backdrop-blur rounded-2xl shadow-md">

      {/* ── Barra de búsqueda ── */}
      <div className="relative flex items-center">
        <Search size={18} className="absolute left-3 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={handleQuery}
          placeholder="Buscar por nombre, símbolo o número…"
          className="w-full pl-9 pr-9 py-2 rounded-xl border-2 border-slate-200
                     focus:border-blue-400 focus:outline-none text-sm font-semibold
                     bg-slate-50 placeholder:text-slate-400 transition"
        />
        {query && (
          <button
            onClick={() => { setQuery(''); emit('', subcat, tipoGeneral, estado); }}
            className="absolute right-3 text-slate-400 hover:text-slate-600"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* ── Chips subcategoría ── */}
      <div className="flex flex-wrap gap-2">
        <span className="text-xs font-800 text-slate-400 self-center mr-1">Categoría:</span>
        {SUBCATEGORIAS.map((s) => (
          <Chip
            key={s}
            label={s}
            active={subcat === s}
            colorBg={BG_BY_SUBCAT[s]}
            colorText={TEXT_BY_SUBCAT[s]}
            onClick={() => toggleSubcat(s)}
          />
        ))}
      </div>

      {/* ── Chips estado ── */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-xs font-800 text-slate-400 self-center mr-1">Estado:</span>
        {ESTADOS.map((s) => (
          <Chip
            key={s}
            label={s}
            icon={ICON_BY_ESTADO[s]}
            active={estado === s}
            colorBg={BADGE_BY_ESTADO[s]?.split(' ')[0] ?? 'bg-slate-200'}
            colorText={BADGE_BY_ESTADO[s]?.split(' ')[1] ?? 'text-slate-600'}
            onClick={() => toggleEstado(s)}
          />
        ))}

        {/* Botón limpiar filtros */}
        {hasFilter && (
          <button
            onClick={clearAll}
            className="ml-auto inline-flex items-center gap-1 text-xs text-slate-500
                       hover:text-red-500 transition font-semibold"
          >
            <X size={14} /> Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}
