/**
 * AuthContext.jsx
 * Gestiona el estado de autenticación de la sesión.
 * Los usuarios y contraseñas viven aquí; en una app real
 * esto iría en un backend seguro.
 */

import React, { createContext, useContext, useState } from 'react';

const USUARIOS = [
  { username: 'NaoAnd', password: 'Toby123' },
  { username: 'Test',  password: 'QATesting'    },
];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null); // null = no autenticado

  function login(username, password) {
    const encontrado = USUARIOS.find(
      (u) => u.username === username && u.password === password
    );
    if (encontrado) {
      setUsuario(encontrado.username);
      return true;
    }
    return false;
  }

  function logout() {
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
