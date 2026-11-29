/**
 * UsadosContext.jsx
 * Estado compartido del set de elementos ya usados en Quiz y Ruleta.
 * Se persiste en la cookie "quiz_usados" para sobrevivir recargas.
 */

import React, { createContext, useContext, useState, useCallback } from 'react';

// ── Cookie helpers ────────────────────────────────────────────────────────────
const COOKIE_KEY  = 'quiz_usados';
const COOKIE_DAYS = 7;

export function setCookie(name, value, days) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)};expires=${expires};path=/;SameSite=Lax`;
}

export function getCookie(name) {
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(name + '='));
  return match ? decodeURIComponent(match.split('=')[1]) : null;
}

export function deleteCookie(name) {
  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
}

function loadUsados() {
  const raw = getCookie(COOKIE_KEY);
  if (!raw) return new Set();
  try {
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function saveUsados(set) {
  setCookie(COOKIE_KEY, JSON.stringify([...set]), COOKIE_DAYS);
}

// ── Contexto ──────────────────────────────────────────────────────────────────
const UsadosContext = createContext(null);

export function UsadosProvider({ children }) {
  const [usados, setUsados] = useState(() => loadUsados());

  const marcar = useCallback((z) => {
    setUsados((prev) => {
      const next = new Set(prev);
      next.add(z);
      saveUsados(next);
      return next;
    });
  }, []);

  const desmarcar = useCallback((z) => {
    setUsados((prev) => {
      const next = new Set(prev);
      next.delete(z);
      saveUsados(next);
      return next;
    });
  }, []);

  const reiniciarTodo = useCallback(() => {
    deleteCookie(COOKIE_KEY);
    setUsados(new Set());
  }, []);

  return (
    <UsadosContext.Provider value={{ usados, marcar, desmarcar, reiniciarTodo, COOKIE_DAYS }}>
      {children}
    </UsadosContext.Provider>
  );
}

export function useUsados() {
  const ctx = useContext(UsadosContext);
  if (!ctx) throw new Error('useUsados debe usarse dentro de <UsadosProvider>');
  return ctx;
}
