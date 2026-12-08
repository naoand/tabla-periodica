/**
 * Login.jsx
 * Formulario de inicio de sesión para acceder a los mini juegos.
 * Puede mostrarse embebido dentro de una pestaña o como modal (asModal).
 */

import React, { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login({
  asModal = false,
  subtitle = 'Inicia sesión para acceder a los mini juegos',
  onSuccess,
  onCancel,
}) {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const overlayRef = useRef(null);

  useEffect(() => {
    if (!asModal || !onCancel) return;
    function onKey(e) {
      if (e.key === 'Escape') onCancel();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [asModal, onCancel]);

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Pequeño timeout para dar feedback visual
    setTimeout(() => {
      const ok = login(username.trim(), password);
      if (ok) {
        onSuccess?.();
      } else {
        setError('Usuario o contraseña incorrectos.');
      }
      setLoading(false);
    }, 400);
  }

  const card = (
    <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden animate-bounce-in">

      {/* Botón cerrar en modo modal */}
      {asModal && onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="absolute top-3.5 right-3.5 z-10 p-1.5 rounded-full bg-white/15
                     hover:bg-white/30 text-white transition"
          aria-label="Cerrar"
        >
          <X size={18} />
        </button>
      )}

      {/* Encabezado */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600
                      px-8 py-7 text-center">
        <div className="text-5xl mb-2" role="img" aria-label="candado">🔒</div>
        <h2 className="text-white font-900 text-xl leading-tight">
          Acceso a Mini Juegos
        </h2>
        <p className="text-blue-100 text-xs mt-1 font-600">{subtitle}</p>
      </div>

      {/* Formulario */}
      <form onSubmit={handleSubmit} className="px-8 py-7 space-y-5" noValidate>

        {/* Usuario */}
        <div className="space-y-1">
          <label htmlFor="username" className="block text-xs font-800 text-slate-500 uppercase tracking-wide">
            Usuario
          </label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            placeholder="Tu nombre de usuario"
            className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm
                       focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent
                       placeholder-slate-300 transition"
          />
        </div>

        {/* Contraseña */}
        <div className="space-y-1">
          <label htmlFor="password" className="block text-xs font-800 text-slate-500 uppercase tracking-wide">
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm
                       focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent
                       placeholder-slate-300 transition"
          />
        </div>

        {/* Error */}
        {error && (
          <p className="text-red-500 text-xs font-700 text-center bg-red-50 rounded-xl px-3 py-2">
            ⚠️ {error}
          </p>
        )}

        {/* Botón */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600
                     hover:from-blue-700 hover:to-purple-700
                     text-white font-800 rounded-xl py-2.5 text-sm
                     transition-all duration-200 hover:scale-[1.02] active:scale-95
                     disabled:opacity-60 disabled:cursor-not-allowed shadow-md"
        >
          {loading ? '⏳ Verificando…' : 'Entrar →'}
        </button>

        {/* Enlace para volver a la tabla en modo embebido */}
        {!asModal && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="w-full text-center text-xs font-700 text-slate-500
                       hover:text-indigo-600 transition pt-1"
          >
            ← Volver a la Tabla Periódica
          </button>
        )}
      </form>
    </div>
  );

  if (asModal) {
    return (
      <div
        ref={overlayRef}
        onClick={(e) => { if (e.target === overlayRef.current) onCancel?.(); }}
        className="fixed inset-0 z-50 flex items-center justify-center
                   bg-black/50 backdrop-blur-sm p-4 animate-fade-in"
        role="dialog"
        aria-modal="true"
        aria-label="Iniciar sesión"
      >
        {card}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-8 px-4">
      {card}
    </div>
  );
}
