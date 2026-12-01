'use client';

import { Download, Image as ImageIcon, Map } from 'lucide-react';
import { downloadFile } from '@/lib/download-file';
import { gpxProxyUrl } from '@/lib/gpx-proxy-url';
import type { PersonalAttachment as Attachment } from '@/lib/coachApi';

/**
 * Lo que Rober le subió a este atleta para este ejercicio (una imagen o un GPX).
 * El mapa del GPX lo dibuja quien lo usa: acá van la imagen y la descarga.
 */
export function PersonalAttachment({ attachment }: { attachment: Attachment }) {
  const url = gpxProxyUrl(attachment.url);
  const isGpx = attachment.kind === 'gpx';
  const Icon = isGpx ? Map : ImageIcon;

  return (
    <div className="space-y-2 rounded-lg border border-violet-500/30 bg-violet-500/10 p-3">
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-violet-300">
        <Icon className="h-3.5 w-3.5" /> {isGpx ? 'Recorrido para vos' : 'Imagen para vos'}
      </p>
      {!isGpx && (
        // Pasa por el proxy autenticado: next/image no puede optimizarla.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={attachment.name}
          loading="lazy"
          className="max-h-[70vh] w-full rounded-md bg-neutral-900 object-contain"
        />
      )}
      <button
        type="button"
        onClick={() => downloadFile(url)}
        className="inline-flex h-[36px] items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 text-xs font-medium text-violet-200 transition-colors hover:bg-violet-500/20"
      >
        <Download className="h-3.5 w-3.5" /> {isGpx ? 'Descargar GPX' : 'Descargar imagen'}
      </button>
    </div>
  );
}
