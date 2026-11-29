/**
 * ListaUsados.jsx
 * Acordeón colapsable con los elementos ya vistos (compartido entre Quiz y Ruleta).
 * Lee y escribe mediante UsadosContext.
 */

import React, { useState } from 'react';
import elementos from '../data/elementos.json';
import { bgClass, textClass } from '../utils/colorPalette.js';
import { useUsados } from '../context/UsadosContext.jsx';

const elementoPorZ = new Map(elementos.map((e) => [e.numeroAtomico, e]));

export default function ListaUsados({ onDesmarcar }) {
  const { usados, desmarcar, COOKIE_DAYS } = useUsados();
  const [expandida, setExpandida] = useState(false);

  const totalUsados = usados.size;
  if (totalUsados === 0) return null;

  function handleDesmarcar(z) {
    desmarcar(z);
    onDesmarcar?.(z);
  }

  return (
    <div className="bg-white rounded-3xl shadow-md overflow-hidden">

      {/* Cabecera del acordeón */}
      <button
        onClick={() => setExpandida((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-4
                   hover:bg-slate-50 transition-colors duration-150"
      >
        <div className="flex items-center gap-2">
          <span className="text-base font-800 text-slate-700">
            📜 Elementos ya vistos
          </span>
          <span className="bg-indigo-100 text-indigo-700 text-xs font-800 px-2 py-0.5 rounded-full">
            {totalUsados}
          </span>
          <span className="text-[11px] text-slate-400 font-600 hidden sm:inline">
            (compartido entre Quiz y Ruleta)
          </span>
        </div>
        <span
          className="text-slate-400 text-lg leading-none transition-transform duration-200"
          style={{ display: 'inline-block', transform: expandida ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          ▾
        </span>
      </button>

      {/* Lista desplegable */}
      {expandida && (
        <div className="px-5 pb-5 border-t border-slate-100">
          <p className="pt-3 pb-2 text-xs text-slate-400">
            Haz clic en la <strong>×</strong> para desmarcar un elemento y que pueda volver a salir en Quiz o Ruleta.
          </p>
          <div className="flex flex-wrap gap-2">
            {[...usados]
              .map((z) => elementoPorZ.get(z))
              .filter(Boolean)
              .sort((a, b) => a.numeroAtomico - b.numeroAtomico)
              .map((e) => {
                const chipBg  = bgClass(e.clasificacion.subcategoria);
                const chipTxt = textClass(e.clasificacion.subcategoria);
                return (
                  <div
                    key={e.numeroAtomico}
                    className={`group flex items-center gap-1 pl-2.5 pr-1 py-1.5 rounded-xl ${chipBg} ${chipTxt}`}
                    title={`${e.nombre} · Z=${e.numeroAtomico} · ${e.clasificacion.subcategoria}`}
                  >
                    <span className="text-[10px] font-700 opacity-70">{e.numeroAtomico}</span>
                    <span className="text-sm font-900 mx-0.5">{e.simbolo}</span>
                    <span className="text-[11px] font-600 opacity-80 hidden sm:inline mr-0.5">
                      {e.nombre}
                    </span>
                    <button
                      onClick={() => handleDesmarcar(e.numeroAtomico)}
                      className="ml-0.5 w-4 h-4 rounded-full flex items-center justify-center
                                 bg-black/0 hover:bg-black/20 transition-colors duration-150
                                 text-[11px] font-900 leading-none opacity-60 hover:opacity-100"
                      title={`Desmarcar ${e.nombre}`}
                      aria-label={`Desmarcar ${e.nombre}`}
                    >
                      ×
                    </button>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
