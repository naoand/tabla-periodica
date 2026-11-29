/**
 * Ruleta.jsx
 * Ruleta animada de elementos de la tabla periódica.
 * - Gira con animación CSS y se detiene en un elemento aleatorio no usado.
 * - Comparte el set de usados con Quiz mediante UsadosContext.
 * - Botón "Girar": elige elemento, anima, marca como usado.
 * - Botón "Reiniciar": borra todos los usados (cookie incluida).
 */

import React, { useRef, useState, useCallback, useEffect } from 'react';
import elementos from '../data/elementos.json';
import { bgClass, textClass, hexColor, HEX_BY_SUBCAT, ICON_BY_ESTADO } from '../utils/colorPalette.js';
import { useUsados } from '../context/UsadosContext.jsx';
import ListaUsados from './ListaUsados.jsx';

const elementoPorZ = new Map(elementos.map((e) => [e.numeroAtomico, e]));

// Número de sectores visibles en la tira de la ruleta
const TIRA_VISIBLE  = 7;   // sectores mostrados a la vez
const ALTURA_SECTOR = 72;  // px por sector

// ── Componente ────────────────────────────────────────────────────────────────

export default function Ruleta() {
  const { usados, marcar, reiniciarTodo, COOKIE_DAYS } = useUsados();

  const [girando,   setGirando]   = useState(false);
  const [resultado, setResultado] = useState(null);  // elemento ganador
  const [agotado,   setAgotado]   = useState(false);
  const [tira,      setTira]      = useState([]);    // array de elementos para animar
  const [offset,    setOffset]    = useState(0);     // translateY en px
  const [animando,  setAnimando]  = useState(false);

  const totalUsados    = usados.size;
  const totalElementos = elementos.length;

  // ── Girar ─────────────────────────────────────────────────────────────────

  const girar = useCallback(() => {
    if (girando) return;

    const disponibles = elementos.filter((e) => !usados.has(e.numeroAtomico));
    if (disponibles.length === 0) {
      setAgotado(true);
      return;
    }

    // Elegir ganador
    const ganador = disponibles[Math.floor(Math.random() * disponibles.length)];

    // Construir tira: relleno con elementos aleatorios + ganador al centro
    const relleno = Array.from({ length: 30 }, () =>
      elementos[Math.floor(Math.random() * elementos.length)]
    );
    // El ganador quedará en la posición central de la vista al terminar
    const tiraCompleta = [...relleno, ganador];
    setTira(tiraCompleta);

    // El offset inicial muestra el principio de la tira
    // El offset final posiciona al ganador en el centro (índice = relleno.length)
    const idxGanador    = relleno.length;
    const centroVisual  = Math.floor(TIRA_VISIBLE / 2); // posición central = 3
    const offsetFinal   = -(idxGanador - centroVisual) * ALTURA_SECTOR;

    setOffset(0);
    setAnimando(false);
    setResultado(null);
    setGirando(true);

    // Pequeño delay para que React pinte la tira antes de arrancar la animación
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setAnimando(true);
        setOffset(offsetFinal);
      });
    });

    // Cuando termina la animación (2.8 s)
    setTimeout(() => {
      marcar(ganador.numeroAtomico);
      setResultado(ganador);
      setGirando(false);
      setAnimando(false);
    }, 2900);
  }, [girando, usados, marcar]);

  const reiniciar = useCallback(() => {
    reiniciarTodo();
    setResultado(null);
    setAgotado(false);
    setGirando(false);
    setTira([]);
    setOffset(0);
    setAnimando(false);
  }, [reiniciarTodo]);

  // Si se desmarca un elemento desde la lista estando agotado
  const handleDesmarcar = useCallback(() => {
    if (agotado) setAgotado(false);
  }, [agotado]);

  // ── Render ────────────────────────────────────────────────────────────────

  const bgResultado  = resultado ? bgClass(resultado.clasificacion.subcategoria)  : '';
  const txtResultado = resultado ? textClass(resultado.clasificacion.subcategoria) : '';

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">

      {/* Encabezado */}
      <div className="bg-white rounded-3xl shadow-md p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex-1 space-y-1">
          <h2 className="text-xl font-900 text-slate-800">🎡 Ruleta de Elementos</h2>
          <p className="text-sm text-slate-500">
            Sorteados&nbsp;<span className="font-800 text-purple-600">{totalUsados}</span>
            &nbsp;de&nbsp;<span className="font-800 text-purple-600">{totalElementos}</span>&nbsp;elementos
          </p>
          <div className="w-full bg-slate-100 rounded-full h-2 mt-1">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-purple-400 to-pink-500 transition-all duration-500"
              style={{ width: `${(totalUsados / totalElementos) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Agotado */}
      {agotado && (
        <div className="bg-white rounded-3xl shadow-md p-8 text-center space-y-4">
          <p className="text-5xl">🏆</p>
          <h3 className="text-2xl font-900 text-slate-800">¡Sorteaste los 118 elementos!</h3>
          <p className="text-slate-500 text-sm">No quedan elementos disponibles.</p>
          <button onClick={reiniciar} className={REINICIAR_CLS}>🔄 Nueva partida</button>
        </div>
      )}

      {/* Ruleta principal */}
      {!agotado && (
        <div className="bg-white rounded-3xl shadow-md overflow-hidden">

          {/* Máquina de ruleta */}
          <div className="relative flex flex-col items-center pt-6 pb-4 px-4 select-none">

            {/* Marco de la ruleta */}
            <div
              className="relative w-full max-w-sm overflow-hidden rounded-2xl border-4 border-indigo-200 shadow-inner bg-slate-50"
              style={{ height: ALTURA_SECTOR * TIRA_VISIBLE }}
            >
              {/* Indicador central */}
              <div
                className="absolute inset-x-0 z-10 pointer-events-none"
                style={{
                  top:    Math.floor(TIRA_VISIBLE / 2) * ALTURA_SECTOR,
                  height: ALTURA_SECTOR,
                }}
              >
                <div className="h-full border-t-2 border-b-2 border-indigo-400 bg-indigo-50/40" />
                {/* Flecha izquierda */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0 h-0
                                border-t-[10px] border-t-transparent
                                border-b-[10px] border-b-transparent
                                border-l-[14px] border-l-indigo-500" />
                {/* Flecha derecha */}
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0
                                border-t-[10px] border-t-transparent
                                border-b-[10px] border-b-transparent
                                border-r-[14px] border-r-indigo-500" />
              </div>

              {/* Degradados superior e inferior para efecto de profundidad */}
              <div className="absolute inset-x-0 top-0 h-16 z-10 pointer-events-none
                              bg-gradient-to-b from-white/80 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-16 z-10 pointer-events-none
                              bg-gradient-to-t from-white/80 to-transparent" />

              {/* Tira de sectores */}
              {tira.length > 0 ? (
                <div
                  style={{
                    transform:  `translateY(${offset}px)`,
                    transition: animando ? 'transform 2.8s cubic-bezier(0.17, 0.67, 0.12, 1.0)' : 'none',
                  }}
                >
                  {tira.map((e, i) => {
                    const sb  = bgClass(e.clasificacion.subcategoria);
                    const st  = textClass(e.clasificacion.subcategoria);
                    return (
                      <div
                        key={i}
                        className={`flex items-center gap-3 px-5 ${sb} ${st}`}
                        style={{ height: ALTURA_SECTOR }}
                      >
                        <span className="text-2xl font-900 w-10 text-center shrink-0 opacity-60">
                          {e.numeroAtomico}
                        </span>
                        <span className="text-4xl font-900 w-14 text-center shrink-0">
                          {e.simbolo}
                        </span>
                        <span className="text-base font-800 truncate">
                          {e.nombre}
                        </span>
                        <span className="ml-auto text-lg shrink-0">
                          {ICON_BY_ESTADO[e.clasificacion.estado]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Estado inicial sin tira */
                <div className="h-full flex flex-col items-center justify-center gap-2 text-slate-400">
                  <span className="text-5xl">🎡</span>
                  <span className="text-sm font-700">Presiona "Girar" para comenzar</span>
                </div>
              )}
            </div>

            {/* Botones */}
            <div className="flex gap-3 mt-5 w-full max-w-sm">
              <button
                onClick={girar}
                disabled={girando}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-2xl
                           font-800 text-sm text-white shadow transition
                           bg-gradient-to-r from-purple-500 to-pink-600 hover:opacity-90
                           disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {girando ? '⏳ Girando…' : '🎰 Girar'}
              </button>
              <button onClick={reiniciar} className={REINICIAR_CLS}>
                🔄 Reiniciar
              </button>
            </div>
          </div>

          {/* Resultado */}
          {resultado && !girando && (
            <div className={`${bgResultado} ${txtResultado} mx-4 mb-5 rounded-2xl p-5`}>
              <p className="text-xs font-700 opacity-70 mb-1">¡Elemento sorteado!</p>
              <div className="flex items-center gap-4">
                <div className="bg-black/15 rounded-2xl px-3 py-2 text-center min-w-[52px]">
                  <span className="text-[10px] font-700 block opacity-80">Z</span>
                  <span className="text-2xl font-900 leading-none">{resultado.numeroAtomico}</span>
                </div>
                <div className="flex-1">
                  <p className="text-5xl font-900 leading-none">{resultado.simbolo}</p>
                  <p className="text-lg font-800 mt-0.5">{resultado.nombre}</p>
                  <p className="text-sm opacity-80 mt-0.5">
                    Masa atómica: <strong>{resultado.masaAtomica}</strong> u · {resultado.clasificacion.subcategoria}
                  </p>
                </div>
                <span className="text-4xl">{ICON_BY_ESTADO[resultado.clasificacion.estado]}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Lista compartida de usados */}
      <ListaUsados onDesmarcar={handleDesmarcar} />

      <p className="text-center text-xs text-slate-400">
        Los elementos sorteados se guardan en una cookie por {COOKIE_DAYS} días.
        Al reiniciar la partida la cookie se borra.
      </p>
    </div>
  );
}

const REINICIAR_CLS =
  'flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl font-800 text-sm ' +
  'bg-slate-100 text-slate-600 hover:bg-slate-200 transition';
