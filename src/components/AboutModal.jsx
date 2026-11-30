/**
 * AboutModal.jsx
 * Modal de "acerca de la página" con diseño idéntico a ElementCardModal.
 * Se abre al hacer clic en "⚗️ ¡No es magia es ciencia!" del header.
 * El QR lleva a la URL raíz de la aplicación.
 */

import React, { useEffect, useRef, useCallback } from 'react';
import { X, Download, Atom, BookOpen, Sparkles } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import AtomoAnimado from './AtomoAnimado.jsx';

// ── Datos fijos de la "tarjeta de la página" ─────────────────────────────────
const COLOR_HEX   = '#6366F1';          // indigo-500
const COLOR_BG    = 'bg-indigo-500';
const COLOR_TEXT  = 'text-white';

const PAGE_DATA = {
  simbolo:    'Tp',
  nombre:     'Tabla Periódica Interactiva',
  grado:      '3ro "H"',
  version:    '1.0',
  elementos:  118,
  funciones:  ['Tabla interactiva', 'Quiz de elementos', 'Ruleta de repaso', 'Modelo de Bohr animado'],
  historia: {
    creador: 'NaoAnd',
    anio:    2026,
  },
  descripcion:
    'Explora los 118 elementos de la tabla periódica con animaciones atómicas, ' +
    'quizzes y una ruleta de repaso. Haz clic en cualquier elemento para ver su ' +
    'historia, usos y modelo de Bohr animado.',
};

// Átomo decorativo: carbono (6e⁻) como representación genérica de "química"
const ATOMO_DECORATIVO = {
  protones:          6,
  neutrones:         6,
  electronesPorCapa: [2, 4],
  configuracionElectronica: '1s² 2s² 2p²',
};

// ── Helpers canvas ────────────────────────────────────────────────────────────
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// ── Componente ────────────────────────────────────────────────────────────────
export default function AboutModal({ onClose }) {
  const qrRef      = useRef(null);
  const overlayRef = useRef(null);

  const qrUrl = window.location.origin + window.location.pathname.replace(/\/[^/]*$/, '/').replace(/\/\/$/, '/');

  /* Cierre con Escape */
  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose(); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  /* Bloquea scroll del body */
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  /* Clic fuera → cierra */
  const handleOverlayClick = useCallback((e) => {
    if (e.target === overlayRef.current) onClose();
  }, [onClose]);

  /* Descarga la tarjeta como PNG */
  function downloadQR() {
    const qrCanvas = qrRef.current?.querySelector('canvas');
    if (!qrCanvas) return;

    const SCALE = 3;
    const W = 420 * SCALE;
    const H = 560 * SCALE;

    const offscreen = document.createElement('canvas');
    offscreen.width  = W;
    offscreen.height = H;
    const ctx = offscreen.getContext('2d');
    ctx.scale(SCALE, SCALE);

    // Fondo blanco
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, 0, 0, 420, 560, 24);
    ctx.fill();

    // Franja indigo superior
    ctx.fillStyle = COLOR_HEX;
    roundRect(ctx, 0, 0, 420, 190, 24);
    ctx.fill();
    ctx.fillRect(0, 166, 420, 24);

    // Símbolo "Tp"
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold 90px system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(PAGE_DATA.simbolo, 90, 155);

    // Versión badge
    ctx.fillStyle = 'rgba(0,0,0,0.20)';
    roundRect(ctx, 20, 20, 60, 56, 14);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('v', 50, 36);
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(PAGE_DATA.version, 50, 62);

    // Nombre + grado
    ctx.fillStyle = COLOR_HEX;
    ctx.font = `bold 20px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(PAGE_DATA.nombre, 210, 225);

    ctx.fillStyle = '#64748B';
    ctx.font = `600 14px system-ui, sans-serif`;
    ctx.fillText(PAGE_DATA.grado + ' · ' + PAGE_DATA.elementos + ' elementos', 210, 250);

    // Línea decorativa
    ctx.strokeStyle = COLOR_HEX;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(60, 266);
    ctx.lineTo(360, 266);
    ctx.stroke();

    // QR
    const QR_SIZE = 200;
    const qrX = (420 - QR_SIZE) / 2;
    const qrY = 280;

    ctx.shadowColor = 'rgba(0,0,0,0.12)';
    ctx.shadowBlur  = 16;
    ctx.fillStyle   = '#FFFFFF';
    roundRect(ctx, qrX - 10, qrY - 10, QR_SIZE + 20, QR_SIZE + 20, 16);
    ctx.fill();
    ctx.shadowBlur  = 0;
    ctx.drawImage(qrCanvas, qrX, qrY, QR_SIZE, QR_SIZE);

    ctx.fillStyle = COLOR_HEX;
    ctx.font = `600 12px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('⚗️ ¡No es magia, es ciencia!', 210, 508);

    ctx.fillStyle = '#94A3B8';
    ctx.font = `11px system-ui, sans-serif`;
    ctx.fillText(qrUrl, 210, 528);

    // Borde tarjeta
    ctx.strokeStyle = COLOR_HEX + '55';
    ctx.lineWidth   = 2;
    roundRect(ctx, 1, 1, 418, 558, 24);
    ctx.stroke();

    const link = document.createElement('a');
    link.href  = offscreen.toDataURL('image/png', 1.0);
    link.download = 'TablaPeriodica_QR.png';
    link.click();
  }

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center
                 bg-black/50 backdrop-blur-sm p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Acerca de la Tabla Periódica Interactiva"
    >
      {/* ── Tarjeta ── */}
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto
                      bg-white rounded-3xl shadow-2xl animate-bounce-in">

        {/* Botón cerrar — fuera de la cabecera para evitar conflictos de z-index y overflow */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-black/30
                     hover:bg-black/50 transition z-20 text-white"
          aria-label="Cerrar"
          style={{ zIndex: 20 }}
        >
          <X size={20} />
        </button>

        {/* ─── Cabecera indigo ─── */}
        <div className={`${COLOR_BG} ${COLOR_TEXT} rounded-t-3xl p-6 relative overflow-hidden`}>

          {/* Partículas decorativas de fondo */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {['⚗️','🔬','⚡','🧬','💡','🔭','🧪','⚛️'].map((emoji, i) => (
              <span
                key={i}
                className="absolute text-white/10 text-4xl select-none"
                style={{
                  left:  `${10 + i * 12}%`,
                  top:   `${20 + (i % 3) * 25}%`,
                  transform: `rotate(${i * 23}deg)`,
                }}
              >
                {emoji}
              </span>
            ))}
          </div>

          <div className="flex items-start gap-4 relative z-10">
            {/* Badge de versión */}
            <div className="flex flex-col items-center bg-black/15 rounded-2xl px-3 py-2 min-w-[56px]">
              <span className="text-xs font-700 opacity-80">v</span>
              <span className="text-2xl font-900 leading-none">{PAGE_DATA.version}</span>
            </div>

            {/* Símbolo + nombre */}
            <div className="flex-1">
              <p className="text-7xl font-900 leading-none tracking-tight">
                {PAGE_DATA.simbolo}
              </p>
              <p className="text-xl font-800 mt-1">{PAGE_DATA.nombre}</p>
              <p className="text-sm opacity-80 font-600 mt-0.5">
                Grado: <strong>{PAGE_DATA.grado}</strong> · {PAGE_DATA.elementos} elementos
              </p>
            </div>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-2 mt-4 relative z-10">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full
                             text-xs font-700 bg-black/15 text-white">
              🎓 Proyecto Escolar
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full
                             text-xs font-700 bg-black/15 text-white">
              ⚛️ React + Tailwind
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full
                             text-xs font-700 bg-black/10 text-white">
              📅 2026
            </span>
          </div>
        </div>

        {/* ─── Cuerpo ─── */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">

          {/* ── Átomo decorativo ── */}
          <section>
            <SectionTitle icon={<Atom size={16}/>} title="Átomo representativo (Carbono)" />
            <div className="mt-3 bg-slate-50 rounded-2xl p-3">
              <AtomoAnimado animacionAtomica={ATOMO_DECORATIVO} colorHex={COLOR_HEX} />
            </div>
            <p className="mt-2 text-center text-sm font-700 text-slate-600 tracking-wide">
              {ATOMO_DECORATIVO.configuracionElectronica}
            </p>
            <p className="text-center text-xs text-slate-400 mt-0.5">
              {ATOMO_DECORATIVO.electronesPorCapa.join(' · ')} electrones por capa
            </p>
          </section>

          {/* ── Info + QR ── */}
          <div className="flex flex-col gap-4">

            {/* Descripción */}
            <section>
              <SectionTitle icon={<BookOpen size={16}/>} title="¿Qué es esta página?" />
              <p className="mt-2 bg-slate-50 rounded-2xl p-3 text-sm text-slate-700 leading-relaxed">
                {PAGE_DATA.descripcion}
              </p>
            </section>

            {/* Funciones */}
            <section>
              <SectionTitle icon={<Sparkles size={16}/>} title="¿Qué puedes hacer aquí?" />
              <ul className="mt-2 bg-indigo-50 border border-indigo-100 rounded-2xl p-3
                             text-sm text-slate-700 space-y-1.5">
                {PAGE_DATA.funciones.map((f, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-500 text-white
                                     flex items-center justify-center text-[10px] font-800 shrink-0">
                      {i + 1}
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            </section>

            {/* Creadores
            /* <section>
              <SectionTitle icon={<BookOpen size={16}/>} title="Creado por" />
              <div className="mt-2 bg-slate-50 rounded-2xl p-3 text-sm text-slate-700 space-y-1">
                <p><span className="font-700">Autoras:</span> {PAGE_DATA.historia.creador}</p>
                <p><span className="font-700">Año:</span> {PAGE_DATA.historia.anio}</p>
              </div>
            </section>
             */}

            {/* QR de la página principal */}
            <section>
              <SectionTitle title="📱 Escanea para visitar la página" />
              <div className="mt-2 bg-slate-50 rounded-2xl p-4 flex flex-col items-center gap-3">
                <div ref={qrRef}>
                  <QRCodeCanvas
                    value={qrUrl}
                    size={220}
                    bgColor="#ffffff"
                    fgColor="#000000"
                    level="H"
                    includeMargin={true}
                  />
                </div>
                <p className="text-xs text-slate-400 text-center break-all">{qrUrl}</p>
                <button
                  onClick={downloadQR}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-700
                             bg-indigo-500 text-white hover:opacity-90 transition shadow"
                >
                  <Download size={15} />
                  Descargar tarjeta QR
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Sub-componentes ───────────────────────────────────────────────────────────
function SectionTitle({ icon, title }) {
  return (
    <div className="flex items-center gap-1.5 text-slate-600 font-800 text-sm">
      {icon}
      <span>{title}</span>
    </div>
  );
}
