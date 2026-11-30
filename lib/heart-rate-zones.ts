/**
 * Zonas de pulso por FC de reserva (Karvonen): reposo + % × (máximo − reposo).
 * Es la misma cuenta que hace el panel (`roberto-parodi/src/lib/heartRate.ts`):
 * si cambian los porcentajes, cambian en los dos lados.
 */
export const HR_ZONES = [
  { zone: 1, from: 0.5, to: 0.6, name: 'Recuperación', color: 'bg-sky-400', text: 'text-sky-300' },
  { zone: 2, from: 0.6, to: 0.7, name: 'Aeróbico suave', color: 'bg-emerald-500', text: 'text-emerald-300' },
  { zone: 3, from: 0.7, to: 0.8, name: 'Aeróbico', color: 'bg-yellow-400', text: 'text-yellow-300' },
  { zone: 4, from: 0.8, to: 0.9, name: 'Umbral', color: 'bg-orange-500', text: 'text-orange-300' },
  { zone: 5, from: 0.9, to: 1, name: 'Máximo', color: 'bg-red-500', text: 'text-red-300' },
] as const;

export interface HeartRate {
  max: number;
  resting: number;
}

export function heartRateZones({ max, resting }: HeartRate) {
  const reserve = max - resting;
  return HR_ZONES.map((z) => ({
    ...z,
    low: Math.round(resting + z.from * reserve),
    high: Math.round(resting + z.to * reserve),
  }));
}

/** Mismos topes que valida el panel; devuelve el error o null. */
export function heartRateError({ max, resting }: HeartRate): string | null {
  if (!Number.isInteger(max) || max < 120 || max > 230) return 'El pulso máximo tiene que estar entre 120 y 230';
  if (!Number.isInteger(resting) || resting < 30 || resting > 110) return 'El pulso en reposo tiene que estar entre 30 y 110';
  if (max - resting < 40) return 'El pulso en reposo tiene que ser bastante más bajo que el máximo';
  return null;
}

/** Estimación del máximo por edad (Tanaka: 208 − 0,7 × edad), para quien no lo sabe. */
export function estimateMaxHeartRate(age: number): number {
  return Math.round(208 - 0.7 * age);
}
