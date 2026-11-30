/**
 * App.jsx
 * Componente raíz.
 *
 * Responsabilidades:
 *  - Carga los datos de elementos.json
 *  - Lee el query param ?z=<numeroAtomico> al iniciar y al cambiar la URL
 *  - Gestiona el modal (abre/cierra) y actualiza window.location via pushState
 *  - Pasa el filtro activo a FilterBar y PeriodicGrid
 */

import React, { useState, useEffect, useCallback } from 'react';
import elementos from './data/elementos.json';
import FilterBar from './components/FilterBar.jsx';
import PeriodicGrid from './components/PeriodicGrid.jsx';
import ElementCardModal from './components/ElementCardModal.jsx';
import AboutModal from './components/AboutModal.jsx';
import Quiz from './components/Quiz.jsx';
import Ruleta from './components/Ruleta.jsx';
import { UsadosProvider } from './context/UsadosContext.jsx';
import { useAuth } from './context/AuthContext.jsx';

// Mapa rápido por número atómico para buscar O(1)
const elementoPorZ = new Map(elementos.map((e) => [e.numeroAtomico, e]));

// ── Helpers URL ───────────────────────────────────────────────────────────────

function getZFromURL() {
  const params = new URLSearchParams(window.location.search);
  const z = parseInt(params.get('z'), 10);
  return Number.isFinite(z) && z >= 1 && z <= 118 ? z : null;
}

function pushZ(z) {
  const url = z
    ? `${window.location.pathname}?z=${z}`
    : window.location.pathname;
  window.history.pushState({ z }, '', url);
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const { usuario, logout } = useAuth();
  const [tab,             setTab]            = useState('tabla'); // 'tabla' | 'quiz' | 'ruleta'
  const [filtro,          setFiltro]         = useState({});
  const [elementoActivo,  setElementoActivo] = useState(null);
  const [showAbout,       setShowAbout]      = useState(false);

  /* Al montar: lee URL y abre modal si hay ?z= */
  useEffect(() => {
    const z = getZFromURL();
    if (z) setElementoActivo(elementoPorZ.get(z) ?? null);
  }, []);

  /* Escucha popstate (botón Atrás/Adelante del navegador) */
  useEffect(() => {
    function onPop() {
      const z = getZFromURL();
      setElementoActivo(z ? (elementoPorZ.get(z) ?? null) : null);
    }
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  /* Abre el modal de un elemento y actualiza la URL */
  const handleElementClick = useCallback((el) => {
    setElementoActivo(el);
    pushZ(el.numeroAtomico);
  }, []);

  /* Cierra el modal y limpia el query param */
  const handleClose = useCallback(() => {
    setElementoActivo(null);
    pushZ(null);
  }, []);

  return (
    <UsadosProvider>
    <div className="min-h-screen font-nunito">

      {/* ── Encabezado ── */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600
                         shadow-lg">
        <div className="max-w-screen-2xl mx-auto px-4 py-3 flex flex-col sm:flex-row
                        items-center gap-2">
          <div className="flex items-center gap-3">
            <span className="text-3xl" role="img" aria-label="microscopio">🔬</span>
            <div>
              <h1 className="text-xl sm:text-2xl font-900 text-white leading-tight">
                Tabla Periódica Interactiva 3ro "H"
              </h1>
              <p className="text-xs text-blue-200 font-600">
                118 elementos · Haz clic en cualquier elemento para explorarlo
              </p>
            </div>
          </div>
          {/* Saludo + logout */}
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden sm:block text-xs text-blue-200 font-600">
              👋 Hola, <span className="font-800 text-white">{usuario}</span>
            </span>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 cursor-pointer
                         bg-white/10 hover:bg-red-500/70 transition-all duration-200
                         rounded-xl px-3 py-1.5 border border-white/20 hover:border-red-400/60
                         text-xs font-800 text-white hover:scale-105 active:scale-95"
              aria-label="Cerrar sesión"
            >
              🚪 Salir
            </button>
          </div>

          <button
            onClick={() => setShowAbout(true)}
            className="hidden sm:flex items-center gap-2 group cursor-pointer
                       bg-white/10 hover:bg-white/20 transition-all duration-300
                       rounded-2xl px-4 py-2 border border-white/20 hover:border-white/40
                       hover:scale-105 active:scale-95 shadow-sm hover:shadow-indigo-300/30"
            aria-label="Acerca de esta página"
          >
            {/* Ícono con animación de rebote continuo */}
            <span
              className="text-xl"
              style={{ display: 'inline-block', animation: 'floatEmoji 2.4s ease-in-out infinite' }}
            >
              ⚗️
            </span>
            {/* Texto con efecto shimmer */}
            <span
              className="text-sm font-800 tracking-wide"
              style={{
                background: 'linear-gradient(90deg, #c7d2fe, #ffffff, #a5f3fc, #ffffff, #c7d2fe)',
                backgroundSize: '200% auto',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                animation: 'shimmerText 3s linear infinite',
              }}
            >
              ¡No es magia, es ciencia!
            </span>
            {/* Punto pulsante indicador de clickeable */}
            <span
              className="w-2 h-2 rounded-full bg-emerald-400"
              style={{ animation: 'pulseDot 1.5s ease-in-out infinite' }}
            />
          </button>
        </div>

        {/* ── Tabs de navegación ── */}
        <div className="max-w-screen-2xl mx-auto px-4 flex gap-1 pb-0">
          <TabBtn
            active={tab === 'tabla'}
            onClick={() => setTab('tabla')}
            emoji="📋"
            label="Tabla Periódica"
          />
          <TabBtn
            active={tab === 'quiz'}
            onClick={() => setTab('quiz')}
            emoji="🧪"
            label="Quiz"
          />
          <TabBtn
            active={tab === 'ruleta'}
            onClick={() => setTab('ruleta')}
            emoji="🎡"
            label="Ruleta"
          />
        </div>
      </header>

      {/* ── Contenido principal ── */}
      <main className="max-w-screen-2xl mx-auto px-2 sm:px-4 py-4 space-y-4">

        {tab === 'tabla' && (
          <>
            {/* Filtros */}
            <FilterBar onFilterChange={setFiltro} />

            {/* Leyenda de colores */}
            <Leyenda />

            {/* Tabla periódica */}
            <PeriodicGrid
              elementos={elementos}
              filtro={filtro}
              onElementClick={handleElementClick}
            />
          </>
        )}

        {tab === 'quiz'   && <Quiz />}
        {tab === 'ruleta' && <Ruleta />}
      </main>

      {/* ── Modal elemento ── */}
      {elementoActivo && (
        <ElementCardModal
          elemento={elementoActivo}
          onClose={handleClose}
        />
      )}

      {/* ── Modal "Acerca de" ── */}
      {showAbout && (
        <AboutModal onClose={() => setShowAbout(false)} />
      )}
    </div>
    </UsadosProvider>
  );
}

// ── Tab button ────────────────────────────────────────────────────────────────
function TabBtn({ active, onClick, emoji, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-4 py-2 rounded-t-xl text-sm font-800
                  transition-colors duration-150
                  ${active
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-blue-100 hover:bg-white/20'}`}
    >
      <span>{emoji}</span>
      <span>{label}</span>
    </button>
  );
}

// ── Leyenda de colores ────────────────────────────────────────────────────────
import {
  BG_BY_SUBCAT, TEXT_BY_SUBCAT,
  ICON_BY_ESTADO,
} from './utils/colorPalette.js';

function Leyenda() {
  return (
    <div className="flex flex-wrap gap-1.5 items-center bg-white/70 backdrop-blur
                    rounded-2xl px-4 py-2.5 shadow-sm">
      <span className="text-xs font-800 text-slate-500 mr-1">Leyenda:</span>
      {Object.entries(BG_BY_SUBCAT).map(([sub, bg]) => (
        <span
          key={sub}
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full
                      text-[10px] font-700 ${bg} ${TEXT_BY_SUBCAT[sub]}`}
        >
          {sub}
        </span>
      ))}
      <span className="ml-2 text-xs text-slate-400">|</span>
      {Object.entries(ICON_BY_ESTADO).map(([est, icon]) => (
        <span key={est} className="text-xs text-slate-500 font-600">
          {icon} {est}
        </span>
      ))}
    </div>
  );
}
