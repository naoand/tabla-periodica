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
import Login from './components/Login.jsx';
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
  const [showLogin,       setShowLogin]      = useState(false);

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
      <header className="sticky top-0 z-40 shadow-xl"
              style={{
                background: 'linear-gradient(135deg, #1e3a8a 0%, #3730a3 35%, #6d28d9 70%, #0e7490 100%)',
                borderBottom: '1px solid rgba(255,255,255,0.12)',
              }}>

        {/* Fila principal */}
        <div className="max-w-screen-2xl mx-auto px-4 pt-3 pb-2 flex items-center gap-3">

          {/* Logo + título */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative flex-shrink-0">
              <span className="text-3xl sm:text-4xl drop-shadow-lg" role="img" aria-label="microscopio">🔬</span>
              {/* Halo pulsante */}
              <span className="absolute inset-0 rounded-full bg-white/20 animate-ping"
                    style={{ animationDuration: '2.8s' }} />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-2xl font-900 text-white leading-tight tracking-tight truncate"
                  style={{ textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                Tabla Periódica Interactiva
                <span className="ml-2 text-sm sm:text-base font-700 text-indigo-200">3ro "H"</span>
              </h1>
              <p className="text-[11px] sm:text-xs text-blue-200/80 font-600 flex items-center gap-1.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400"
                      style={{ animation: 'pulseDot 2s ease-in-out infinite' }} />
                118 elementos · Haz clic en cualquier elemento para explorarlo
              </p>
            </div>
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Botón "¡No es magia, es ciencia!" */}
          <button
            onClick={() => setShowAbout(true)}
            className="hidden md:flex items-center gap-2 cursor-pointer
                       bg-white/10 hover:bg-white/20 transition-all duration-300
                       rounded-2xl px-4 py-2 border border-white/20 hover:border-white/40
                       hover:scale-105 active:scale-95 shadow-sm"
            aria-label="Acerca de esta página"
          >
            <span
              className="text-xl flex-shrink-0"
              style={{ display: 'inline-block', animation: 'floatEmoji 2.4s ease-in-out infinite' }}
            >
              ⚗️
            </span>
            <span
              className="text-sm font-800 tracking-wide whitespace-nowrap"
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
            <span
              className="w-2 h-2 flex-shrink-0 rounded-full bg-emerald-400"
              style={{ animation: 'pulseDot 1.5s ease-in-out infinite' }}
            />
          </button>

          {/* Divider */}
          <div className="hidden md:block w-px h-8 bg-white/20 mx-1" />

          {/* Sesión: saludo + logout o botón iniciar sesión */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {usuario ? (
              <>
                <div className="hidden sm:flex flex-col items-end leading-tight">
                  <span className="text-[10px] text-blue-300/80 font-600 uppercase tracking-wider">conectado como</span>
                  <span className="text-sm font-800 text-white">{usuario}</span>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center gap-1.5 cursor-pointer
                             bg-white/10 hover:bg-red-500/80 transition-all duration-200
                             rounded-xl px-3 py-2 border border-white/20 hover:border-red-400/50
                             text-xs font-800 text-white hover:scale-105 active:scale-95 shadow-sm"
                  aria-label="Cerrar sesión"
                >
                  <span>🚪</span>
                  <span className="hidden sm:inline">Salir</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowLogin(true)}
                className="flex items-center gap-1.5 cursor-pointer
                           bg-white/10 hover:bg-white/20 transition-all duration-200
                           rounded-xl px-3 py-2 border border-white/20 hover:border-white/40
                           text-xs font-800 text-white hover:scale-105 active:scale-95 shadow-sm"
                aria-label="Iniciar sesión"
              >
                <span>🔑</span>
                <span className="hidden sm:inline">Iniciar sesión</span>
              </button>
            )}
          </div>
        </div>

        {/* ── Tabs de navegación ── */}
        <div className="max-w-screen-2xl mx-auto px-4 flex gap-1">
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
            locked={!usuario}
          />
          <TabBtn
            active={tab === 'ruleta'}
            onClick={() => setTab('ruleta')}
            emoji="🎡"
            label="Ruleta"
            locked={!usuario}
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

        {tab === 'quiz' && (
          usuario ? (
            <Quiz />
          ) : (
            <Login
              subtitle="Inicia sesión para jugar al Quiz"
              onCancel={() => setTab('tabla')}
            />
          )
        )}

        {tab === 'ruleta' && (
          usuario ? (
            <Ruleta />
          ) : (
            <Login
              subtitle="Inicia sesión para jugar a la Ruleta"
              onCancel={() => setTab('tabla')}
            />
          )
        )}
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

      {/* ── Modal "Iniciar sesión" ── */}
      {showLogin && !usuario && (
        <Login
          asModal
          subtitle="Inicia sesión para acceder a los mini juegos"
          onSuccess={() => setShowLogin(false)}
          onCancel={() => setShowLogin(false)}
        />
      )}
    </div>
    </UsadosProvider>
  );
}

// ── Tab button ────────────────────────────────────────────────────────────────
function TabBtn({ active, onClick, emoji, label, locked = false }) {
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
      {locked && (
        <span className="text-[11px] opacity-80" title="Requiere iniciar sesión" aria-label="Requiere sesión">
          🔒
        </span>
      )}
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
