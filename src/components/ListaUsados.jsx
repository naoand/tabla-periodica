/**
 * ListaUsados.jsx
 * Acordeón colapsable con los elementos ya vistos (compartido entre Quiz y Ruleta).
 * También muestra el historial de respuestas del quiz con aciertos y fallas.
 * Lee y escribe mediante UsadosContext.
 */

import React, { useState } from 'react';
import elementos from '../data/elementos.json';
import { bgClass, textClass } from '../utils/colorPalette.js';
import { useUsados } from '../context/UsadosContext.jsx';

const elementoPorZ = new Map(elementos.map((e) => [e.numeroAtomico, e]));

// ── Historial ─────────────────────────────────────────────────────────────────

function HistorialQuiz() {
  const { historial } = useUsados();
  const [expandido, setExpandido] = useState(false);
  const [filtro,    setFiltro]    = useState('todos'); // 'todos' | 'aciertos' | 'fallas'

  if (historial.length === 0) return null;

  const aciertos   = historial.filter((h) => h.acerto).length;
  const fallas     = historial.length - aciertos;
  const porcentaje = Math.round((aciertos / historial.length) * 100);

  const lista = filtro === 'aciertos'
    ? historial.filter((h) => h.acerto)
    : filtro === 'fallas'
      ? historial.filter((h) => !h.acerto)
      : historial;

  return (
    <div className="bg-white rounded-3xl shadow-md overflow-hidden">

      {/* Cabecera */}
      <button
        onClick={() => setExpandido((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition-colors duration-150"
      >
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-base font-800 text-slate-700">📊 Historial de respuestas</span>
          <span className="bg-indigo-100 text-indigo-700 text-xs font-800 px-2 py-0.5 rounded-full">
            {historial.length}
          </span>
          <span className="bg-emerald-100 text-emerald-700 text-xs font-700 px-2 py-0.5 rounded-full">
            ✅ {aciertos}
          </span>
          <span className="bg-rose-100 text-rose-700 text-xs font-700 px-2 py-0.5 rounded-full">
            ❌ {fallas}
          </span>
          <span className="text-xs text-slate-400 font-600">{porcentaje}% de acierto</span>
        </div>
        <span
          className="text-slate-400 text-lg leading-none transition-transform duration-200"
          style={{ display: 'inline-block', transform: expandido ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          ▾
        </span>
      </button>

      {/* Contenido desplegable */}
      {expandido && (
        <div className="px-5 pb-5 border-t border-slate-100 space-y-3">

          {/* Barra de progreso */}
          <div className="pt-3">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>Aciertos</span>
              <span>{porcentaje}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div
                className="h-2.5 rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500"
                style={{ width: `${porcentaje}%` }}
              />
            </div>
          </div>

          {/* Filtros */}
          <div className="flex gap-2 text-xs font-700">
            {[
              { key: 'todos',    label: `Todos (${historial.length})` },
              { key: 'aciertos', label: `✅ Aciertos (${aciertos})` },
              { key: 'fallas',   label: `❌ Fallas (${fallas})` },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFiltro(key)}
                className={`px-3 py-1.5 rounded-xl transition-colors duration-150 ${
                  filtro === key
                    ? 'bg-indigo-500 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Lista de entradas */}
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {lista.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-4">Sin resultados en esta categoría.</p>
            )}
            {[...lista].reverse().map((entrada, i) => (
              <div
                key={i}
                className={`rounded-2xl border px-4 py-3 text-sm space-y-1 ${
                  entrada.acerto
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-rose-50 border-rose-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-700 text-slate-700 leading-snug flex-1">{entrada.texto}</p>
                  <span className="text-base shrink-0">{entrada.acerto ? '✅' : '❌'}</span>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs">
                  <span className="text-emerald-700 font-700">
                    Correcta: <span className="font-600">{entrada.correcta}</span>
                  </span>
                  {!entrada.acerto && (
                    <span className="text-rose-700 font-700">
                      Tu respuesta: <span className="font-600">{entrada.seleccion}</span>
                    </span>
                  )}
                  <span className="text-slate-400 font-600">
                    {entrada.elemento.simbolo} · {entrada.elemento.nombre}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Lista de usados ───────────────────────────────────────────────────────────

export default function ListaUsados({ onDesmarcar }) {
  const { usados, desmarcar, COOKIE_DAYS } = useUsados();
  const [expandida, setExpandida] = useState(false);

  const totalUsados = usados.size;

  function handleDesmarcar(z) {
    desmarcar(z);
    onDesmarcar?.(z);
  }

  return (
    <div className="space-y-3">
      {/* Historial de respuestas */}
      <HistorialQuiz />

      {/* Elementos ya vistos */}
      {totalUsados > 0 && (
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
      )}
    </div>
  );
}
