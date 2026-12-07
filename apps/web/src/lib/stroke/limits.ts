/**
 * Limiti di complessità di un singolo disegno.
 *
 * Sono volutamente generosi: un disegno dettagliato resta possibile.
 * Servono a tenere il payload entro i limiti del backend (~1 MB) e del
 * salvataggio locale, e a dare un tetto prevedibile e visibile a chi disegna.
 */
export const STROKE_LIMITS = {
  /** Numero massimo di tratti in una sessione. */
  maxStrokes: 300,
  /** Numero massimo di punti totali (somma di tutti i tratti). */
  maxPoints: 30000
} as const;

/** Frazione del limite oltre la quale avvisare che ci si sta avvicinando. */
export const STROKE_LIMIT_WARNING_RATIO = 0.8;

/** Es. 1234 -> "1.2k", 30000 -> "30k". */
export function formatCount(value: number): string {
  if (value < 1000) return `${value}`;
  const thousands = value / 1000;
  return `${Number.isInteger(thousands) ? thousands : thousands.toFixed(1)}k`;
}

/** Descrizione leggibile dei limiti, es. "300 tratti · 30k punti". */
export function describeStrokeLimits(): string {
  return `${STROKE_LIMITS.maxStrokes} tratti · ${formatCount(STROKE_LIMITS.maxPoints)} punti`;
}
