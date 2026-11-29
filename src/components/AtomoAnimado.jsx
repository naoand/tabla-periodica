/**
 * AtomoAnimado.jsx
 * Modelo de Bohr animado en SVG puro.
 * Dibuja el núcleo (protones + neutrones) y hasta 7 órbitas circulares
 * con electrones distribuidos equidistantemente, girando en direcciones alternas.
 */

import React from 'react';

// Radio base del núcleo y paso incremental por capa
const NUCLEUS_R   = 22;
const ORBIT_STEP  = 28;  // px entre cada órbita
const ELECTRON_R  = 5;
const SVG_PADDING = 10;

/**
 * Calcula posiciones (x, y) equidistantes en un círculo de radio `r`.
 * θᵢ = 2π·i/N,  offset inicial de -π/2 para que el primer e⁻ quede arriba.
 */
function electronPositions(n, r) {
  return Array.from({ length: n }, (_, i) => {
    const theta = (2 * Math.PI * i) / n - Math.PI / 2;
    return { x: r * Math.cos(theta), y: r * Math.sin(theta) };
  });
}

export default function AtomoAnimado({ animacionAtomica, colorHex = '#54A0FF' }) {
  const { protones = 1, neutrones = 0, electronesPorCapa = [1] } = animacionAtomica ?? {};

  const capas = electronesPorCapa;
  const numCapas = capas.length;

  // Tamaño total del SVG
  const maxOrbitR = NUCLEUS_R + ORBIT_STEP * numCapas;
  const size = (maxOrbitR + ELECTRON_R + SVG_PADDING) * 2;
  const cx = size / 2;
  const cy = size / 2;

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width="100%"
      style={{ maxWidth: 300, display: 'block', margin: '0 auto' }}
      aria-label={`Modelo atómico de Bohr con ${protones} protones y ${neutrones} neutrones`}
    >
      {/* ── Definiciones de gradiente y filtro glow ── */}
      <defs>
        <radialGradient id="nucleusGrad" cx="40%" cy="35%" r="65%">
          <stop offset="0%"   stopColor="#fff"      stopOpacity="0.9" />
          <stop offset="60%"  stopColor={colorHex}  stopOpacity="0.9" />
          <stop offset="100%" stopColor={colorHex}  stopOpacity="1"   />
        </radialGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="electronGlow">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── Órbitas y electrones ── */}
      {capas.map((numElectrones, idx) => {
        const orbitR      = NUCLEUS_R + ORBIT_STEP * (idx + 1);
        const clockwise   = idx % 2 === 0;
        // Duración varía para que no parezcan sincronizados
        const duration    = 3 + idx * 1.1;
        const animName    = clockwise ? 'orbit' : 'orbit-reverse';
        const positions   = electronPositions(numElectrones, orbitR);

        return (
          <g key={idx}>
            {/* Anillo orbital */}
            <circle
              cx={cx} cy={cy}
              r={orbitR}
              fill="none"
              stroke={colorHex}
              strokeWidth="1.2"
              strokeDasharray="4 3"
              opacity="0.35"
            />

            {/* Grupo que gira — contiene todos los electrones de esta capa */}
            <g
              style={{
                transformOrigin: `${cx}px ${cy}px`,
                animation: `${animName} ${duration}s linear infinite`,
              }}
            >
              {positions.map((pos, eIdx) => (
                <circle
                  key={eIdx}
                  cx={cx + pos.x}
                  cy={cy + pos.y}
                  r={ELECTRON_R}
                  fill="white"
                  stroke={colorHex}
                  strokeWidth="1.5"
                  filter="url(#electronGlow)"
                />
              ))}
            </g>
          </g>
        );
      })}

      {/* ── Núcleo ── */}
      <circle
        cx={cx} cy={cy}
        r={NUCLEUS_R}
        fill="url(#nucleusGrad)"
        filter="url(#glow)"
      />

      {/* Texto del núcleo: protones y neutrones */}
      <text
        x={cx} y={cy - 5}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="10"
        fontWeight="800"
        fontFamily="Nunito, sans-serif"
        fill="white"
      >
        {protones}p
      </text>
      <text
        x={cx} y={cy + 8}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="9"
        fontFamily="Nunito, sans-serif"
        fill="white"
        opacity="0.85"
      >
        {neutrones}n
      </text>
    </svg>
  );
}
