/**
 * Quiz.jsx
 * Tab de quiz sobre elementos de la tabla periódica.
 * El estado de "usados" lo lee de UsadosContext (compartido con Ruleta).
 */

import React, { useState, useCallback } from 'react';
import elementos from '../data/elementos.json';
import { bgClass, textClass, hexColor, ICON_BY_ESTADO } from '../utils/colorPalette.js';
import { useUsados } from '../context/UsadosContext.jsx';
import ListaUsados from './ListaUsados.jsx';

// ── Helpers ───────────────────────────────────────────────────────────────────

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function nRandom(arr, n, excludeZ) {
  const pool = arr.filter((e) => e.numeroAtomico !== excludeZ);
  return shuffle(pool).slice(0, n);
}

const TIPOS = ['simbolo', 'nombre', 'numeroAtomico', 'grupo', 'periodo', 'estado', 'tipoGeneral'];

function generarPregunta(elemento) {
  const tipo = TIPOS[Math.floor(Math.random() * TIPOS.length)];
  const { nombre, simbolo, numeroAtomico, grupo, periodo, clasificacion } = elemento;
  const { estado, tipoGeneral } = clasificacion;

  const opciones4 = (correcta, getter) => {
    const distractores = nRandom(elementos, 3, numeroAtomico).map(getter);
    return shuffle([correcta, ...distractores]);
  };

  switch (tipo) {
    case 'simbolo':
      return { tipo, texto: `¿Cuál es el símbolo químico del ${nombre}?`, correcta: simbolo, opciones: opciones4(simbolo, (e) => e.simbolo), elemento };
    case 'nombre':
      return { tipo, texto: `¿Cómo se llama el elemento con símbolo "${simbolo}"?`, correcta: nombre, opciones: opciones4(nombre, (e) => e.nombre), elemento };
    case 'numeroAtomico':
      return { tipo, texto: `¿Cuál es el número atómico del ${nombre}?`, correcta: String(numeroAtomico), opciones: opciones4(String(numeroAtomico), (e) => String(e.numeroAtomico)), elemento };
    case 'grupo': {
      const c = `Grupo ${grupo}`;
      return { tipo, texto: `¿A qué grupo pertenece el ${nombre}?`, correcta: c, opciones: opciones4(c, (e) => `Grupo ${e.grupo}`), elemento };
    }
    case 'periodo': {
      const c = `Periodo ${periodo}`;
      return { tipo, texto: `¿En qué periodo se encuentra el ${nombre}?`, correcta: c, opciones: opciones4(c, (e) => `Periodo ${e.periodo}`), elemento };
    }
    case 'estado':
      return { tipo, texto: `¿En qué estado físico se encuentra el ${nombre} a temperatura ambiente?`, correcta: estado, opciones: shuffle(['Sólido', 'Líquido', 'Gas', 'Desconocido']), elemento };
    case 'tipoGeneral':
      return { tipo, texto: `¿Cuál es la clasificación general del ${nombre}?`, correcta: tipoGeneral, opciones: shuffle(['Metal', 'Semimetal', 'No metal', 'Desconocido']), elemento };
    default:
      return generarPregunta(elemento);
  }
}

// ── Componente ────────────────────────────────────────────────────────────────

export default function Quiz() {
  const { usados, marcar, reiniciarTodo, agregarHistorial, COOKIE_DAYS } = useUsados();

  const [pregunta,    setPregunta]    = useState(null);
  const [preguntaKey, setPreguntaKey] = useState(0);
  const [seleccion,   setSeleccion]   = useState(null);
  const [respondido,  setRespondido]  = useState(false);
  const [puntaje,     setPuntaje]     = useState({ correctas: 0, incorrectas: 0 });
  const [agotado,     setAgotado]     = useState(false);
  const [elementoVisible, setElementoVisible] = useState(false);

  const totalUsados    = usados.size;
  const totalElementos = elementos.length;

  const nuevaPregunta = useCallback(() => {
    const disponibles = elementos.filter((e) => !usados.has(e.numeroAtomico));
    if (disponibles.length === 0) {
      setAgotado(true);
      setPregunta(null);
      return;
    }
    const elegido = disponibles[Math.floor(Math.random() * disponibles.length)];
    marcar(elegido.numeroAtomico);
    setPregunta(generarPregunta(elegido));
    setPreguntaKey((k) => k + 1);
    setSeleccion(null);
    setRespondido(false);
    setElementoVisible(false);
  }, [usados, marcar]);

  const reiniciar = useCallback(() => {
    reiniciarTodo();
    setPregunta(null);
    setSeleccion(null);
    setRespondido(false);
    setPuntaje({ correctas: 0, incorrectas: 0 });
    setAgotado(false);
  }, [reiniciarTodo]);

  // Si se desmarca un elemento desde la lista estando agotado, desbloquear
  const handleDesmarcar = useCallback(() => {
    if (agotado) setAgotado(false);
  }, [agotado]);

  const elegirOpcion = useCallback((opcion) => {
    if (respondido) return;
    setSeleccion(opcion);
    setRespondido(true);
    setElementoVisible(true);
    const esCorrecta = opcion === pregunta.correcta;
    setPuntaje((p) => ({
      correctas:   p.correctas   + (esCorrecta ? 1 : 0),
      incorrectas: p.incorrectas + (esCorrecta ? 0 : 1),
    }));
    agregarHistorial({
      texto:     pregunta.texto,
      correcta:  pregunta.correcta,
      seleccion: opcion,
      acerto:    esCorrecta,
      elemento: {
        simbolo:       pregunta.elemento.simbolo,
        nombre:        pregunta.elemento.nombre,
        numeroAtomico: pregunta.elemento.numeroAtomico,
      },
      timestamp: Date.now(),
    });
  }, [respondido, pregunta, agregarHistorial]);

  const el  = pregunta?.elemento;
  const bg  = el ? bgClass(el.clasificacion.subcategoria)  : 'bg-indigo-500';
  const txt = el ? textClass(el.clasificacion.subcategoria) : 'text-white';

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">

      {/* Encabezado */}
      <div className="bg-white rounded-3xl shadow-md p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex-1 space-y-1">
          <h2 className="text-xl font-900 text-slate-800">🧪 Quiz de Elementos</h2>
          <p className="text-sm text-slate-500">
            Probaste&nbsp;<span className="font-800 text-indigo-600">{totalUsados}</span>
            &nbsp;de&nbsp;<span className="font-800 text-indigo-600">{totalElementos}</span>&nbsp;elementos
          </p>
          <div className="w-full bg-slate-100 rounded-full h-2 mt-1">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-indigo-400 to-purple-500 transition-all duration-500"
              style={{ width: `${(totalUsados / totalElementos) * 100}%` }}
            />
          </div>
        </div>
        <div className="flex gap-3">
          <ScoreBadge emoji="✅" count={puntaje.correctas}   color="text-emerald-600 bg-emerald-50" label="correctas" />
          <ScoreBadge emoji="❌" count={puntaje.incorrectas} color="text-rose-600 bg-rose-50"       label="incorrectas" />
        </div>
      </div>

      {/* Fin de partida */}
      {agotado && (
        <div className="bg-white rounded-3xl shadow-md p-8 text-center space-y-4">
          <p className="text-5xl">🏆</p>
          <h3 className="text-2xl font-900 text-slate-800">¡Completaste los 118 elementos!</h3>
          <p className="text-slate-500 text-sm">
            Respondiste <span className="font-800 text-emerald-600">{puntaje.correctas}</span> correctas
            y <span className="font-800 text-rose-500">{puntaje.incorrectas}</span> incorrectas.
          </p>
          <button onClick={reiniciar} className={REINICIAR_CLS}>🔄 Nueva partida</button>
        </div>
      )}

      {/* Pantalla de inicio */}
      {!agotado && !pregunta && (
        <div className="bg-white rounded-3xl shadow-md p-8 text-center space-y-4">
          <p className="text-5xl">⚗️</p>
          <h3 className="text-xl font-800 text-slate-700">
            {totalUsados === 0 ? '¡Comienza el quiz!' : 'Continúa donde lo dejaste'}
          </h3>
          <p className="text-slate-500 text-sm">
            {totalUsados === 0
              ? 'Presiona "Generar pregunta" para empezar.'
              : `Llevas ${totalUsados} elemento${totalUsados !== 1 ? 's' : ''} vistos.`}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button onClick={nuevaPregunta} className={GENERAR_CLS}>🎲 Generar pregunta</button>
            {totalUsados > 0 && (
              <button onClick={reiniciar} className={REINICIAR_CLS}>🔄 Reiniciar partida</button>
            )}
          </div>
        </div>
      )}

      {/* Tarjeta de pregunta */}
      {!agotado && pregunta && (
        <div key={preguntaKey} className="bg-white rounded-3xl shadow-md overflow-hidden">
          <div className={`${bg} ${txt} p-5 flex items-start gap-4 relative`}>
            {/* Overlay arcoíris que oculta el elemento */}
            {!elementoVisible && (
              <div className="rainbow-overlay absolute inset-0 rounded-t-3xl flex items-center justify-center z-10">
                <span className="text-white text-sm font-700 tracking-wide select-none drop-shadow">
                  👁️ Responde para revelar el elemento
                </span>
              </div>
            )}
            <div className="bg-black/15 rounded-2xl px-3 py-2 text-center min-w-[52px]">
              <span className="text-[10px] font-700 block opacity-80">Z</span>
              <span className="text-2xl font-900 leading-none">{el.numeroAtomico}</span>
            </div>
            <div>
              <p className="text-5xl font-900 leading-none">{el.simbolo}</p>
              <p className="text-base font-800 mt-0.5 opacity-90">{el.nombre}</p>
            </div>
            <div className="ml-auto text-right text-xs opacity-70 space-y-0.5">
              <p>{ICON_BY_ESTADO[el.clasificacion.estado]} {el.clasificacion.estado}</p>
              <p className="font-600">{el.clasificacion.subcategoria}</p>
            </div>
            {/* Botón ojo */}
            <button
              onClick={() => setElementoVisible((v) => !v)}
              title={elementoVisible ? 'Ocultar elemento' : 'Mostrar elemento'}
              className="absolute top-3 right-3 z-20 bg-black/20 hover:bg-black/35 text-white rounded-full p-1.5 transition"
            >
              {elementoVisible ? (
                // Ojo abierto
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              ) : (
                // Ojo tachado
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              )}
            </button>
          </div>

          <div className="p-5 space-y-4">
            <p className="text-slate-800 font-800 text-lg leading-snug">{pregunta.texto}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {pregunta.opciones.map((opcion) => {
                const esEsta     = seleccion === opcion;
                const esCorrecta = opcion === pregunta.correcta;
                let cls = 'w-full text-left px-4 py-3 rounded-2xl border-2 font-700 text-sm transition-all duration-200 ';
                if (!respondido) {
                  cls += 'border-slate-200 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer';
                } else if (esCorrecta) {
                  cls += 'border-emerald-400 bg-emerald-50 text-emerald-700 cursor-default';
                } else if (esEsta && !esCorrecta) {
                  cls += 'border-rose-400 bg-rose-50 text-rose-700 cursor-default';
                } else {
                  cls += 'border-slate-200 bg-slate-50 text-slate-400 cursor-default opacity-60';
                }
                return (
                  <button key={opcion} onClick={() => elegirOpcion(opcion)} disabled={respondido} className={cls}>
                    {respondido && esCorrecta  && <span className="mr-1.5">✅</span>}
                    {respondido && esEsta && !esCorrecta && <span className="mr-1.5">❌</span>}
                    {opcion}
                  </button>
                );
              })}
            </div>

            {respondido && (
              <div className={`rounded-2xl px-4 py-3 text-sm font-700 mt-1
                ${seleccion === pregunta.correcta
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                {seleccion === pregunta.correcta ? '¡Correcto! 🎉' : `Incorrecto. La respuesta era: "${pregunta.correcta}"`}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                onClick={nuevaPregunta}
                className={GENERAR_CLS}
                disabled={!respondido}
                style={{ opacity: respondido ? 1 : 0.4, cursor: respondido ? 'pointer' : 'not-allowed' }}
              >
                🎲 Siguiente pregunta
              </button>
              <button onClick={reiniciar} className={REINICIAR_CLS}>🔄 Reiniciar partida</button>
            </div>
          </div>
        </div>
      )}

      {/* Lista compartida de usados */}
      <ListaUsados onDesmarcar={handleDesmarcar} />

      <p className="text-center text-xs text-slate-400">
        Los elementos ya vistos se guardan en una cookie por {COOKIE_DAYS} días.
        Al reiniciar la partida la cookie se borra.
      </p>
    </div>
  );
}

const GENERAR_CLS =
  'flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl font-800 text-sm ' +
  'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow hover:opacity-90 transition';

const REINICIAR_CLS =
  'flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl font-800 text-sm ' +
  'bg-slate-100 text-slate-600 hover:bg-slate-200 transition';

function ScoreBadge({ emoji, count, color, label }) {
  return (
    <div className={`flex flex-col items-center px-3 py-2 rounded-2xl ${color}`}>
      <span className="text-lg leading-none">{emoji}</span>
      <span className="text-xl font-900 leading-none">{count}</span>
      <span className="text-[10px] font-600 opacity-70">{label}</span>
    </div>
  );
}
