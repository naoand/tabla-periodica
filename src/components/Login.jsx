/**
 * Login.jsx
 * Pantalla de inicio de sesión que se muestra antes de la app.
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Pequeño timeout para dar feedback visual
    setTimeout(() => {
      const ok = login(username.trim(), password);
      if (!ok) {
        setError('Usuario o contraseña incorrectos.');
      }
      setLoading(false);
    }, 400);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br
                    from-blue-600 via-indigo-500 to-purple-600 p-4">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden">

        {/* Encabezado */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600
                        px-8 py-7 text-center">
          <div className="text-5xl mb-2" role="img" aria-label="microscopio">🔬</div>
          <h1 className="text-white font-900 text-xl leading-tight">
            Tabla Periódica Interactiva
          </h1>
          <p className="text-blue-200 text-xs mt-1">3ro "H" · Inicia sesión para continuar</p>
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
        </form>
      </div>
    </div>
  );
}
