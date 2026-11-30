'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { HeartPulse, Loader2, Pencil } from 'lucide-react';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  estimateMaxHeartRate, heartRateError, heartRateZones, type HeartRate,
} from '@/lib/heart-rate-zones';
import { cn } from '@/lib/utils';

/** Edad cumplida a partir de `YYYY-MM-DD`, o null. */
function ageFrom(birthDate: string | null | undefined): number | null {
  if (!birthDate) return null;
  const [y, m, d] = birthDate.split('-').map(Number);
  const now = new Date();
  let age = now.getFullYear() - y;
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age--;
  return age > 5 && age < 100 ? age : null;
}

/**
 * Medidor de zonas de pulso por FC de reserva. El atleta carga su pulso máximo
 * y en reposo; se guarda en el panel, así Rober también las ve.
 */
export function HeartRateZones({
  heartRate: initial,
  birthDate,
  variant = 'profile',
}: {
  heartRate: HeartRate | null;
  birthDate?: string | null;
  /** `home`: el mismo medidor más compacto, con el título como las otras secciones de Inicio. */
  variant?: 'profile' | 'home';
}) {
  const [heartRate, setHeartRate] = useState(initial);
  const home = variant === 'home';

  return (
    <section className={home ? 'space-y-2' : 'space-y-3'}>
      {home ? (
        <h2 className="px-1 text-sm font-black uppercase italic tracking-wider">Tus zonas de pulso</h2>
      ) : (
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Zonas de pulso</h2>
          <p className="mt-1 text-xs text-muted-foreground">Calculadas con tu frecuencia cardíaca de reserva.</p>
        </div>
      )}
      <div className="rounded-2xl border border-border bg-neutral-900 p-4">
        {heartRate ? (
          home ? <ZonesStrip heartRate={heartRate} /> : <ZonesMeter heartRate={heartRate} />
        ) : (
          <div className="flex items-start gap-3">
            <HeartPulse className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
            <p className="text-sm text-muted-foreground">
              Cargá tu pulso máximo y en reposo y te mostramos tus 5 zonas para entrenar.
            </p>
          </div>
        )}
        <HeartRateDialog
          heartRate={heartRate}
          birthDate={birthDate}
          onSaved={setHeartRate}
          trigger={
            heartRate ? (
              <button
                type="button"
                className={cn(
                  'inline-flex items-center gap-1.5 font-medium text-brand-orange hover:underline',
                  home ? 'mt-3 text-xs' : 'mt-4 text-sm',
                )}
              >
                <Pencil className="h-3.5 w-3.5" /> Cambiar mis pulsaciones
              </button>
            ) : (
              <Button className="mt-4 w-full bg-red-600 text-white hover:bg-red-700">Cargar mis pulsaciones</Button>
            )
          }
        />
      </div>
    </section>
  );
}

function ZonesMeter({ heartRate }: { heartRate: HeartRate }) {
  const zones = heartRateZones(heartRate);
  const reserve = heartRate.max - heartRate.resting;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2 text-center">
        <Stat label="Reposo" value={heartRate.resting} />
        <Stat label="Reserva" value={reserve} />
        <Stat label="Máximo" value={heartRate.max} />
      </div>

      {/* La barra va del reposo al máximo: lo de abajo del 50 % es «sin zona». */}
      <div>
        <div className="flex h-3 overflow-hidden rounded-full bg-neutral-800">
          <div style={{ width: '50%' }} />
          {zones.map((z) => (
            <div key={z.zone} className={cn(z.color, 'border-l border-neutral-900')} style={{ width: '10%' }} />
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[10px] tabular-nums text-muted-foreground">
          <span>{heartRate.resting}</span>
          <span>{heartRate.max} ppm</span>
        </div>
      </div>

      <ul className="space-y-1.5">
        {[...zones].reverse().map((z) => (
          <li key={z.zone} className="flex items-center gap-3 rounded-lg bg-neutral-800/50 px-3 py-2">
            <span className={cn('flex h-7 w-9 shrink-0 items-center justify-center rounded-md text-xs font-bold text-neutral-950', z.color)}>
              Z{z.zone}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium">{z.name}</span>
              <span className="block text-[11px] text-muted-foreground">
                {Math.round(z.from * 100)}–{Math.round(z.to * 100)}% de la reserva
              </span>
            </span>
            <span className={cn('shrink-0 text-sm font-semibold tabular-nums', z.text)}>
              {z.low}–{z.high}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Para Inicio: las 5 zonas en una fila, de la más suave a la más intensa. */
function ZonesStrip({ heartRate }: { heartRate: HeartRate }) {
  const zones = heartRateZones(heartRate);
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        Reposo <span className="font-semibold text-foreground tabular-nums">{heartRate.resting}</span>
        {' · '}Reserva <span className="font-semibold text-foreground tabular-nums">{heartRate.max - heartRate.resting}</span>
        {' · '}Máx. <span className="font-semibold text-foreground tabular-nums">{heartRate.max}</span> ppm
      </p>
      <div className="grid grid-cols-5 gap-1.5">
        {zones.map((z) => (
          <div key={z.zone} className="overflow-hidden rounded-lg bg-neutral-800/60 text-center">
            <div className={cn('py-1 text-xs font-black text-neutral-950', z.color)}>Z{z.zone}</div>
            <div className="px-0.5 py-1.5">
              <p className={cn('text-sm font-bold leading-tight tabular-nums', z.text)}>{z.low}</p>
              <p className="text-[10px] leading-tight text-muted-foreground tabular-nums">a {z.high}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">
        {zones.map((z) => `Z${z.zone} ${z.name.toLowerCase()}`).join(' · ')}
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-neutral-800/50 py-2">
      <p className="text-lg font-bold tabular-nums">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}

function HeartRateDialog({
  heartRate, birthDate, onSaved, trigger,
}: {
  heartRate: HeartRate | null;
  birthDate?: string | null;
  onSaved: (hr: HeartRate | null) => void;
  trigger: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [max, setMax] = useState(heartRate ? String(heartRate.max) : '');
  const [resting, setResting] = useState(heartRate ? String(heartRate.resting) : '');
  const [busy, setBusy] = useState(false);
  const age = ageFrom(birthDate);

  const values = { max: Number(max), resting: Number(resting) };
  const filled = max !== '' && resting !== '';
  const error = filled ? heartRateError(values) : null;

  async function save(next: HeartRate | null) {
    setBusy(true);
    try {
      const res = await fetch('/api/client/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ heartRate: next }),
      });
      if (res.status === 401) {
        router.push('/');
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? 'No se pudo guardar');
      onSaved(next);
      toast.success(next ? '¡Listo! Ya tenés tus zonas' : 'Borramos tus pulsaciones');
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo guardar. Probá de nuevo');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (busy) return;
        setOpen(v);
        if (v) {
          setMax(heartRate ? String(heartRate.max) : '');
          setResting(heartRate ? String(heartRate.resting) : '');
        }
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      {/* En el celular va arriba y no centrado: el teclado numérico tapa la mitad de abajo de la
          pantalla y, centrado, dejaba el pulso máximo y «Guardar» debajo del teclado. */}
      <DialogContent className="top-[calc(env(safe-area-inset-top)+0.75rem)] max-h-[calc(100dvh-1.5rem)] translate-y-0 overflow-y-auto sm:top-[50%] sm:translate-y-[-50%]">
        <DialogHeader>
          <DialogTitle className="text-white">Tus pulsaciones</DialogTitle>
          <DialogDescription>Con estos dos datos calculamos tus zonas. Rober también las va a ver.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          {/* Lado a lado: así los dos campos y «Guardar» entran arriba del teclado. */}
          <div className="grid grid-cols-2 gap-3">
            <NumberField id="fc-reposo" label="En reposo" value={resting} onChange={setResting} />
            <NumberField id="fc-max" label="Máximo" value={max} onChange={setMax} />
          </div>
          <p className="text-xs text-muted-foreground">
            <span className="text-foreground">Reposo:</span> medilo a la mañana, apenas te despertás.{' '}
            <span className="text-foreground">Máximo:</span> el de un test de esfuerzo o el más alto que te marcó
            el reloj.
          </p>
          {age !== null && (
            <button
              type="button"
              onClick={() => setMax(String(estimateMaxHeartRate(age)))}
              className="self-start text-xs font-medium text-brand-orange hover:underline"
            >
              No lo sé: estimarlo por mi edad ({estimateMaxHeartRate(age)} ppm)
            </button>
          )}
          {error && <p className="text-sm text-red-400">{error}</p>}
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          {heartRate && (
            <Button
              variant="ghost"
              onClick={() => save(null)}
              disabled={busy}
              className="text-muted-foreground hover:text-red-400 sm:mr-auto"
            >
              Borrar
            </Button>
          )}
          <Button
            onClick={() => save(values)}
            disabled={busy || !filled || error !== null}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Guardar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NumberField({
  id, label, value, onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-white">
        {label}
      </label>
      <div className="flex h-10 items-center rounded-lg border border-border bg-neutral-900 px-3">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={3}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
          // 16 px: con menos, el iPhone hace zoom al tocar el campo.
          className="min-w-0 flex-1 bg-transparent text-base text-white outline-none"
        />
        <span className="text-xs text-muted-foreground">ppm</span>
      </div>
    </div>
  );
}
