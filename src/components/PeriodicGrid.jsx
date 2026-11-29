/**
 * PeriodicGrid.jsx
 * Cuadrícula de 18 columnas × 10 filas que representa la tabla periódica oficial.
 * Cada celda ocupa exactamente la posición dada por coordenadasGrid.{fila, columna}.
 * Los elementos que no coinciden con el filtro activo se atenúan (opacity-30).
 */

import React, { useMemo } from 'react';
import { bgClass, textClass, hexColor, ICON_BY_ESTADO } from '../utils/colorPalette.js';

// ── Celda de un elemento ──────────────────────────────────────────────────────
function ElementCell({ elemento, dimmed, onClick }) {
  const { simbolo, nombre, numeroAtomico, masaAtomica, clasificacion } = elemento;
  const { subcategoria, estado } = clasificacion;

  const bg   = bgClass(subcategoria);
  const text = textClass(subcategoria);

  return (
    <button
      onClick={() => onClick(elemento)}
      title={`${nombre} (${numeroAtomico})`}
      className={`
        relative flex flex-col items-center justify-center
        rounded-xl border-2 border-white/40 shadow-sm cursor-pointer select-none
        transition-all duration-200
        hover:scale-110 hover:shadow-lg hover:z-10 hover:border-white/80
        focus:outline-none focus:ring-2 focus:ring-white/60
        ${bg} ${text}
        ${dimmed ? 'opacity-25 saturate-50' : 'opacity-100'}
        w-full aspect-square p-0.5
      `}
      style={{ minWidth: 0 }}
    >
      {/* Estado (ícono pequeño en esquina superior derecha) */}
      <span className="absolute top-0.5 right-1 text-[8px] leading-none opacity-70">
        {ICON_BY_ESTADO[estado] ?? ''}
      </span>

      {/* Número atómico */}
      <span className="text-[9px] font-700 leading-none opacity-80">
        {numeroAtomico}
      </span>

      {/* Símbolo */}
      <span className="text-base font-900 leading-tight">
        {simbolo}
      </span>

      {/* Nombre (truncado) */}
      <span className="text-[7px] font-600 leading-none opacity-85 truncate w-full text-center px-0.5">
        {nombre}
      </span>

      {/* Masa atómica */}
      <span className="text-[7px] font-500 leading-none opacity-70">
        {Number(masaAtomica).toFixed(2)}
      </span>
    </button>
  );
}

// ── Componente principal ──────────────────────────────────────────────────────
export default function PeriodicGrid({ elementos, filtro, onElementClick }) {

  // Conjunto de números atómicos que pasan el filtro activo
  const matchingIds = useMemo(() => {
    const { query = '', subcategoria = '', tipoGeneral = '', estado = '' } = filtro ?? {};
    const q = query.trim().toLowerCase();

    const ids = new Set();
    for (const e of elementos) {
      const passQuery =
        !q ||
        e.nombre.toLowerCase().includes(q) ||
        e.simbolo.toLowerCase().includes(q) ||
        String(e.numeroAtomico) === q;

      const passSubcat = !subcategoria || e.clasificacion.subcategoria === subcategoria;
      const passTipo   = !tipoGeneral  || e.clasificacion.tipoGeneral   === tipoGeneral;
      const passEstado = !estado       || e.clasificacion.estado        === estado;

      if (passQuery && passSubcat && passTipo && passEstado) {
        ids.add(e.numeroAtomico);
      }
    }
    return ids;
  }, [elementos, filtro]);

  const hasFilter =
    filtro?.query || filtro?.subcategoria || filtro?.tipoGeneral || filtro?.estado;

  return (
    /* Wrapper con scroll horizontal para móviles */
    <div className="overflow-x-auto pb-4">
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(18, minmax(58px, 1fr))',
          gridTemplateRows:    'repeat(10, minmax(58px, 1fr))',
          gap: '3px',
          minWidth: '1100px',
        }}
      >
        {/* ── Separador visual entre filas 7 y 9 (lantánidos/actínidos) ── */}
        {/* Se logra con las coordenadas: fila 8 queda vacía → separación natural */}

        {/* ── Etiqueta de periodos ── */}
        {[1, 2, 3, 4, 5, 6, 7].map((p) => (
          <div
            key={`periodo-${p}`}
            style={{ gridRow: p, gridColumn: 1 }}
            className="flex items-center justify-center"
          >
            {/* La columna 1 ya tiene elementos (H, Li…); la etiqueta se superpone
                visualmente fuera del grid si se quisiera, pero aquí dejamos
                que los propios elementos llenen las celdas correctas. */}
          </div>
        ))}

        {/* ── Elementos ── */}
        {elementos.map((el) => {
          const { fila, columna } = el.coordenadasGrid;
          const dimmed = hasFilter && !matchingIds.has(el.numeroAtomico);

          return (
            <div
              key={el.numeroAtomico}
              style={{ gridRow: fila, gridColumn: columna }}
            >
              <ElementCell
                elemento={el}
                dimmed={dimmed}
                onClick={onElementClick}
              />
            </div>
          );
        })}

        {/* ── Línea de separación entre la tabla principal y lantánidos/actínidos ── */}
        {/* Fila 8 queda vacía por diseño; opcionalmente ponemos un separador textual */}
        <div
          style={{ gridRow: 8, gridColumn: '1 / span 18' }}
          className="flex items-center justify-start pl-2"
        >
          <span className="text-[9px] text-slate-400 font-700 select-none tracking-widest uppercase">
            * Lantánidos & Actínidos
          </span>
        </div>
      </div>
    </div>
  );
}
