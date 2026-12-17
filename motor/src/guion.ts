// El guion de cada reel vive en src/guion.json (lo escribe la tarea de guiones).
// Cada escena recibe sus tiempos reales desde la transcripción de la nota de voz.
import data from './guion.json';
import type {Estilo} from './brand';

export type Escena = {
  id: string;
  // lista: hook, puntos, codigo, terminal, web, nube, ia, proyectos · mito/realidad · error/solucion · linea · versus · cifra · checklist · pregunta · cta
  tipo: string;
  numero?: number;
  titulo: string;           // *palabra* = resaltada en naranja
  texto?: string;           // bajada corta
  grande?: string;          // hook: número o palabra gigante
  claves?: string[];
  items?: string[];
  lineas?: string[];        // codigo/terminal: lo que se ve en pantalla. Terminal: '$ comando' se escribe; '✓ …' sale en verde, '✗ …' / '■ …' en rojo         // checklist; pregunta: opciones A, B…
  nodos?: string[];         // web: las 3 cajas (por defecto Navegador · API · Base de datos)
  flechas?: string[];       // web: las 2 etiquetas entre cajas (por defecto HTTP · SQL)
  etiqueta?: string;        // nube: insignia verde ('✓ en producción'); ia: sello ('✓ entendé cada línea')
  prompt?: string;          // ia: lo que se le pide a la IA (ia usa también lineas para la respuesta)
  veredicto?: string;       // mito: FALSO / MITO / VERDAD
  hora?: string;            // linea: "VIE 18:04"
  valor?: string;           // cifra: "8 h 45 min"
  a?: {nombre: string; puntos: string[]};  // versus
  b?: {nombre: string; puntos: string[]};
  // mcp: herramientas [{nombre, icono: caja|calendario|pagos|datos|correo|chat|bodega, via: 'MCP'|'A2A'}], activa (índice consultado), prompt (pregunta del cliente), lineas[0] (respuesta), etiqueta (nombre del agente)
  // a2a: agentes [A, B], dialogo [{de: 'a'|'b', t, mcp?}], herramientas[0] (la de B, por MCP)
  // union: items ['MCP|las manos', 'A2A|el idioma'], etiqueta (caja que los junta), texto
  herramientas?: {nombre: string; icono?: string; via?: string}[];
  activa?: number;
  agentes?: string[];
  dialogo?: {de: 'a' | 'b'; t: string; mcp?: boolean}[];
  camara?:'completa' | 'burbuja' | 'oculta'; // solo si hay video de Gerardo: completa = cara a pantalla completa
  voz: string;
  seg: number;
};

const d = data as any;
export const SERIE: string = d.serie;
export const PILAR: string = d.pilar;
export const ESTILO: Estilo = d.estilo ?? 'espacio';
export const FORMATO: string = d.formato ?? 'lista';
export const guion: Escena[] = d.escenas as Escena[];
export const WHATSAPP = '+506 8339 3375';
// Comunidad de WhatsApp: va en el cierre de todos los videos (QR en public/qr-comunidad.png)
export const COMUNIDAD = 'https://chat.whatsapp.com/BfxfN6J8qDvEsu8GfMtpXE';
