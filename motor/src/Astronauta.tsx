// Astronauta de Cloud Station: sale en todos los reels, se mueve entre escenas y señala los datos.
// Mismo estilo del isotipo: trazo grueso con detalles naranja, de cuerpo entero.
import React from 'react';
import {useCurrentFrame, Easing, interpolate} from 'remotion';
import {C, FPS, T} from './brand';
import type {Escena} from './guion';

type Pose = [number, number, number, number]; // brazo der, antebrazo der, brazo izq, antebrazo izq (grados, 90 = abajo)
type Estado = {x: number; y: number; s: number; pose: (t: number) => Pose; o: number};

const rad = (a: number) => (a * Math.PI) / 180;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

// poses
const quieto = (): Pose => [70, 105, 112, 78];
const saluda = (t: number): Pose => [-30, -62 + 24 * Math.sin(t * 11), 110 + 4 * Math.sin(t * 2), 76];
// señala hacia arriba, a los datos (con un pequeño "toque" cada tanto)
const senalaDer = (t: number): Pose => [-58 + 3 * Math.sin(t * 3), -64 + 7 * Math.max(0, Math.sin(t * 4)), 112, 80];
const senalaIzq = (t: number): Pose => [72, 104, -122 - 3 * Math.sin(t * 3), -116 - 7 * Math.max(0, Math.sin(t * 4))];

// colores según el estilo del reel
const paleta = () =>
  T.estilo === 'tarjetas' ? {stk: C.azul, fill: '#ffffff'} : T.estilo === 'blueprint' ? {stk: '#ffffff', fill: C.noche} : {stk: '#eef2ff', fill: '#132157'};

const IZQ = 160, DER = 920, PISO = 1728, ESC = 0.62;
const modoCam = (e: Escena, i: number) => e.camara ?? (i === 0 || e.tipo === 'cta' ? 'completa' : 'burbuja');

const estadoDe = (e: Escena, i: number, conCamara: boolean): Estado => {
  const cam = conCamara ? modoCam(e, i) : null;
  const o = cam === 'completa' || cam === 'oculta' ? 0 : 1;
  if (e.tipo === 'cta') return {x: 880, y: 1728, s: 0.62, pose: saluda, o};
  const lado = cam === 'burbuja' ? 'izq' : i % 2 === 0 ? 'izq' : 'der'; // con cámara, el recuadro va abajo a la derecha
  const pose = e.tipo === 'hook' ? saluda : lado === 'izq' ? senalaDer : senalaIzq;
  return {x: lado === 'izq' ? IZQ : DER, y: PISO, s: ESC, pose, o};
};

const Extremidad: React.FC<{pts: number[][]; w: number; stk: string; fill: string}> = ({pts, w, stk, fill}) => {
  const d = 'M' + pts.map((p) => p.join(' ')).join(' L');
  return <>
    <path d={d} stroke={stk} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke={fill} strokeWidth={w - 26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </>;
};

const Brazo: React.FC<{sx: number; sy: number; a1: number; a2: number; stk: string; fill: string}> = ({sx, sy, a1, a2, stk, fill}) => {
  const ex = sx + 92 * Math.cos(rad(a1)), ey = sy + 92 * Math.sin(rad(a1));
  const hx = ex + 86 * Math.cos(rad(a2)), hy = ey + 86 * Math.sin(rad(a2));
  return <>
    <Extremidad pts={[[sx, sy], [ex, ey], [hx, hy]]} w={58} stk={stk} fill={fill} />
    <circle cx={hx} cy={hy} r={30} fill={fill} stroke={stk} strokeWidth={13} />
  </>;
};

const Cuerpo: React.FC<{pose: Pose; t: number}> = ({pose, t}) => {
  const {stk, fill} = paleta();
  const [rU, rF, lU, lF] = pose;
  const sw = Math.sin(t * 2.4);
  const g = {fill, stroke: stk, strokeWidth: 13, strokeLinejoin: 'round' as const};
  const parpadeo = Math.sin(t * 6) > 0 ? 1 : 0.45;
  const pies = [[-48 + 10 * sw, 240], [70 - 8 * sw, 232]];
  return <>
    <rect x={-112} y={-150} width={224} height={170} rx={40} {...g} />
    <Extremidad pts={[[-42, 30], [-60 + 6 * sw, 140], pies[0]]} w={66} stk={stk} fill={fill} />
    <Extremidad pts={[[42, 30], [66 - 6 * sw, 130], pies[1]]} w={66} stk={stk} fill={fill} />
    {pies.map(([bx, by], i) => <rect key={i} x={bx - 44} y={by - 8} width={88} height={54} rx={24} {...g} />)}
    <Brazo sx={-88} sy={-100} a1={lU} a2={lF} stk={stk} fill={fill} />
    <rect x={-92} y={-150} width={184} height={200} rx={52} {...g} />
    <rect x={-44} y={-92} width={88} height={64} rx={16} fill="none" stroke={stk} strokeWidth={9} />
    <circle cx={-18} cy={-60} r={9} fill={C.naranja} opacity={parpadeo} />
    <circle cx={18} cy={-60} r={9} fill={C.ok} opacity={1.45 - parpadeo} />
    <line x1={-86} y1={14} x2={86} y2={14} stroke={stk} strokeWidth={9} strokeLinecap="round" />
    <circle cx={0} cy={-262} r={128} {...g} />
    {[-1, 1].map((s) => <rect key={s} x={s * 128 - 22} y={-306} width={44} height={92} rx={20} {...g} />)}
    <ellipse cx={0} cy={-258} rx={96} ry={71} fill="url(#visorCS)" stroke={stk} strokeWidth={13} />
    <path d={arco(70, -150, -128)} stroke={C.naranja} strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d={arco(70, -112, -48)} stroke={C.naranja} strokeWidth={12} fill="none" strokeLinecap="round" />
    <line x1={70} y1={-366} x2={92} y2={-414} stroke={stk} strokeWidth={9} strokeLinecap="round" />
    <circle cx={94} cy={-420} r={12} fill={C.naranja} opacity={0.6 + 0.4 * Math.sin(t * 5)} />
    <Brazo sx={88} sy={-100} a1={rU} a2={rF} stk={stk} fill={fill} />
  </>;
};
// brillo del visor: arco de una elipse achatada (como el logo)
const arco = (r: number, a0: number, a1: number) => {
  const p = (a: number) => `${r * Math.cos(rad(a))} ${-258 + 0.74 * r * Math.sin(rad(a))}`;
  return `M${p(a0)} A${r} ${0.74 * r} 0 0 1 ${p(a1)}`;
};

export const Astronauta: React.FC<{escenas: Escena[]; inicios: number[]; conCamara: boolean}> = ({escenas, inicios, conCamara}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  let i = 0;
  inicios.forEach((x, j) => { if (f >= x) i = j; });
  const actual = estadoDe(escenas[i], i, conCamara);
  // entrada volando desde abajo a la izquierda; después vuela de una posición a la otra al cambiar de escena
  const previo: Estado = i === 0 ? {...actual, x: -260, y: 2250, pose: quieto} : estadoDe(escenas[i - 1], i - 1, conCamara);
  const dur = i === 0 ? 28 : 24;
  const k = interpolate(f - inicios[i], [0, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const x = mix(previo.x, actual.x, k), y = mix(previo.y, actual.y, k), s = mix(previo.s, actual.s, k);
  const o = i === 0 ? actual.o : mix(previo.o, actual.o, k);
  const p0 = previo.pose(t), p1 = actual.pose(t);
  const pose = p0.map((a, j) => mix(a, p1[j], k)) as Pose;
  const inclina = ((actual.x - previo.x) / 40) * Math.sin(Math.PI * k);
  const flota = Math.sin(t * 2) * 12, gira = Math.sin(t * 1.3) * 3;
  if (o < 0.01) return null;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none'}}>
      <defs>
        <linearGradient id="visorCS" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24408f" /><stop offset="1" stopColor="#0a1230" />
        </linearGradient>
      </defs>
      <g transform={`translate(${x} ${y + flota}) rotate(${gira + inclina}) scale(${s})`}>
        <Cuerpo pose={pose} t={t} />
      </g>
    </svg>
  );
};
