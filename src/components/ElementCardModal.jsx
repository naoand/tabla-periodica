/**
 * ElementCardModal.jsx
 * Modal con toda la información de un elemento:
 *  - Cabecera con símbolo, número atómico, masa atómica y badges
 *  - Animación atómica (modelo de Bohr)
 *  - Datos educativos
 *  - Código QR dinámico + botón de descarga PNG
 */

import React, { useEffect, useRef, useCallback } from 'react';
import { X, Download, Atom, BookOpen, Zap } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import AtomoAnimado from './AtomoAnimado.jsx';
import {
  bgClass, hexColor, textClass,
  ICON_BY_ESTADO, BADGE_BY_ESTADO,
} from '../utils/colorPalette.js';

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Construye la URL canónica para el QR a partir de la URL actual del navegador */
function buildQrUrl(numeroAtomico) {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}?z=${numeroAtomico}`;
}

// ── Componente ────────────────────────────────────────────────────────────────
export default function ElementCardModal({ elemento, onClose }) {
  const qrRef    = useRef(null);
  const overlayRef = useRef(null);

  /* Cierre con Escape */
  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose(); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  /* Bloquea scroll del body mientras el modal está abierto */
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  /* Clic fuera del modal → cierra */
  const handleOverlayClick = useCallback((e) => {
    if (e.target === overlayRef.current) onClose();
  }, [onClose]);

  // Desestructuración anticipada para que downloadQR capture las variables en su closure
  const {
    numeroAtomico, simbolo, nombre, masaAtomica,
    clasificacion, animacionAtomica, historia, usoActual,
  } = elemento ?? {};
  const { subcategoria, estado, tipoGeneral } = clasificacion ?? {};
  const bg   = bgClass(subcategoria);
  const hex  = hexColor(subcategoria);
  const text = textClass(subcategoria);
  const qrUrl = elemento ? buildQrUrl(numeroAtomico) : '';

  /* Descarga tarjeta QR como PNG de alta calidad */
  function downloadQR() {
    const qrCanvas = qrRef.current?.querySelector('canvas');
    if (!qrCanvas) return;

    const SCALE   = 3;          // resolución 3×
    const W       = 420 * SCALE;
    const H       = 560 * SCALE;

    const offscreen = document.createElement('canvas');
    offscreen.width  = W;
    offscreen.height = H;
    const ctx = offscreen.getContext('2d');
    ctx.scale(SCALE, SCALE);

    // ── fondo blanco con borde redondeado ──
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, 0, 0, 420, 560, 24);
    ctx.fill();

    // ── franja de color superior ──
    ctx.fillStyle = hex;
    roundRect(ctx, 0, 0, 420, 190, 24);
    ctx.fill();
    // cortar esquinas inferiores de la franja
    ctx.fillRect(0, 166, 420, 24);

    // ── número atómico (Z) ──
    ctx.fillStyle = 'rgba(0,0,0,0.20)';
    roundRect(ctx, 20, 20, 60, 56, 14);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Z', 50, 36);
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText(numeroAtomico, 50, 65);

    // ── símbolo ──
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold 90px system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(simbolo, 100, 155);

    // ── nombre + masa bajo la franja ──
    ctx.fillStyle = hex;
    ctx.font = `bold 24px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(nombre, 210, 230);

    ctx.fillStyle = '#64748B';
    ctx.font = `600 14px system-ui, sans-serif`;
    ctx.fillText(`Masa atómica: ${masaAtomica} u`, 210, 254);

    // ── línea decorativa ──
    ctx.strokeStyle = hex;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(60, 270);
    ctx.lineTo(360, 270);
    ctx.stroke();

    // ── QR en negro sobre fondo blanco ──
    const QR_SIZE = 200;
    const qrX = (420 - QR_SIZE) / 2;
    const qrY = 285;

    // sombra suave del recuadro QR
    ctx.shadowColor = 'rgba(0,0,0,0.12)';
    ctx.shadowBlur  = 16;
    ctx.fillStyle   = '#FFFFFF';
    roundRect(ctx, qrX - 10, qrY - 10, QR_SIZE + 20, QR_SIZE + 20, 16);
    ctx.fill();
    ctx.shadowBlur  = 0;

    // dibujar el canvas del QR (ya renderizado en negro)
    ctx.drawImage(qrCanvas, qrX, qrY, QR_SIZE, QR_SIZE);

    // ── subcategoría ──
    ctx.fillStyle = hex;
    ctx.font = `600 12px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(subcategoria, 210, 512);

    // ── URL pequeña ──
    ctx.fillStyle = '#94A3B8';
    ctx.font = `11px system-ui, sans-serif`;
    ctx.fillText(qrUrl, 210, 532);

    // ── borde exterior de la tarjeta ──
    ctx.strokeStyle = hex + '55';
    ctx.lineWidth   = 2;
    roundRect(ctx, 1, 1, 418, 558, 24);
    ctx.stroke();

    // ── descargar ──
    const link = document.createElement('a');
    link.href  = offscreen.toDataURL('image/png', 1.0);
    link.download = `Elemento_${simbolo}_${nombre}.png`;
    link.click();
  }

  /** Dibuja un rectángulo redondeado como path (sin fill/stroke) */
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

  if (!elemento) return null;

  return (
    /* ── Overlay ── */
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center
                 bg-black/50 backdrop-blur-sm p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={`Información de ${nombre}`}
    >
      {/* ── Tarjeta ── */}
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto
                      bg-white rounded-3xl shadow-2xl animate-bounce-in">

        {/* ─── Cabecera de color ─── */}
        <div className={`${bg} ${text} rounded-t-3xl p-6 relative`}>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-black/10
                       hover:bg-black/25 transition"
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>

          <div className="flex items-start gap-4">
            {/* Número atómico */}
            <div className="flex flex-col items-center bg-black/15 rounded-2xl px-3 py-2 min-w-[56px]">
              <span className="text-xs font-700 opacity-80">Z</span>
              <span className="text-2xl font-900 leading-none">{numeroAtomico}</span>
            </div>

            {/* Símbolo + nombre */}
            <div className="flex-1">
              <p className="text-7xl font-900 leading-none tracking-tight">{simbolo}</p>
              <p className="text-xl font-800 mt-1">{nombre}</p>
              <p className="text-sm opacity-80 font-600 mt-0.5">
                Masa atómica: <strong>{masaAtomica}</strong> u
              </p>
            </div>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-2 mt-4">
            <Badge icon={ICON_BY_ESTADO[estado]} label={estado}
                   cls={BADGE_BY_ESTADO[estado]} />
            <Badge label={tipoGeneral}  cls="bg-black/15 text-current" />
            <Badge label={subcategoria} cls="bg-black/10 text-current" />
          </div>
        </div>

        {/* ─── Cuerpo ─── */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">

          {/* ── Animación atómica ── */}
          <section>
            <SectionTitle icon={<Atom size={16}/>} title="Modelo Atómico de Bohr" />
            <div className="mt-3 bg-slate-50 rounded-2xl p-3">
              <AtomoAnimado animacionAtomica={animacionAtomica} colorHex={hex} />
            </div>
            <p className="mt-2 text-center text-sm font-700 text-slate-600 tracking-wide">
              {animacionAtomica?.configuracionElectronica}
            </p>
            <p className="text-center text-xs text-slate-400 mt-0.5">
              {animacionAtomica?.electronesPorCapa?.join(' · ')} electrones por capa
            </p>
          </section>

          {/* ── Datos educativos + QR ── */}
          <div className="flex flex-col gap-4">

            {/* Historia */}
            <section>
              <SectionTitle icon={<BookOpen size={16}/>} title="Historia" />
              <div className="mt-2 bg-slate-50 rounded-2xl p-3 text-sm text-slate-700 space-y-1">
                {historia?.descubridor && (
                  <p><span className="font-700">Descubridor:</span> {historia.descubridor}</p>
                )}
                {historia?.anio && (
                  <p><span className="font-700">Año:</span> {historia.anio}</p>
                )}
              </div>
            </section>

            {/* Uso actual */}
            <section>
              <SectionTitle icon={<Zap size={16}/>} title="¿Para qué se usa hoy?" />
              <p className="mt-2 bg-yellow-50 border border-yellow-200 rounded-2xl p-3
                            text-sm text-slate-700 leading-relaxed">
                {usoActual || 'Información no disponible.'}
              </p>
            </section>

            {/* Código QR */}
            <section>
              <SectionTitle title="📱 Código QR del Elemento" />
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
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-700
                              ${bg} ${text} hover:opacity-90 transition shadow`}
                >
                  <Download size={15} />
                  Descargar QR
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

function Badge({ icon, label, cls = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1
                      rounded-full text-xs font-700 ${cls}`}>
      {icon && <span>{icon}</span>}
      {label}
    </span>
  );
}

function SectionTitle({ icon, title }) {
  return (
    <div className="flex items-center gap-1.5 text-slate-600 font-800 text-sm">
      {icon}
      <span>{title}</span>
    </div>
  );
}
