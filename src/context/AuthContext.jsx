/**
 * AuthContext.jsx
 * Gestiona el estado de autenticación de la sesión.
 * La sesión persiste en localStorage y expira a las 4 horas.
 */

import React, { createContext, useContext, useState } from 'react';

const USUARIOS = [
  { username: 'NaoAnd', password: 'Toby123'     },
  { username: 'Test',   password: 'QATesting'   },
];

const SESSION_KEY    = 'tp_session';
const SESSION_TTL_MS = 4 * 60 * 60 * 1000; // 4 horas en milisegundos

// Lee la sesión guardada; devuelve el username si aún es válida, null si expiró o no existe.
function leerSesion() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const { username, expiresAt } = JSON.parse(raw);
    if (Date.now() < expiresAt) return username;
    localStorage.removeItem(SESSION_KEY); // sesión expirada, limpiar
    return null;
  } catch {
    return null;
  }
}

function guardarSesion(username) {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ username, expiresAt: Date.now() + SESSION_TTL_MS })
  );
}

function borrarSesion() {
  localStorage.removeItem(SESSION_KEY);
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Inicializa desde localStorage para sobrevivir recargas
  const [usuario, setUsuario] = useState(() => leerSesion());

  function login(username, password) {
    const encontrado = USUARIOS.find(
      (u) => u.username === username && u.password === password
    );
    if (encontrado) {
      guardarSesion(encontrado.username);
      setUsuario(encontrado.username);
      return true;
    }
    return false;
  }

  function logout() {
    borrarSesion();
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
