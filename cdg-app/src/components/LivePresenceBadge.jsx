import React from 'react';
import { formatVisits } from '../utils/visits.js';

/**
 * Indicador en vivo ("Estudiando ahora") con punto verde animado.
 */
export default function LivePresenceBadge({ count, variant = 'hero', style }) {
  if (typeof count !== 'number' || !Number.isFinite(count) || count <= 0) {
    return null;
  }

  const formatted = formatVisits(count);
  let label = '';
  if (variant === 'hero') {
    label = count === 1 ? 'estudiando ahora' : 'estudiando ahora';
  } else if (variant === 'header') {
    label = count === 1 ? 'estudiando esta materia' : 'estudiando esta materia';
  } else if (variant === 'admin') {
    label = 'en línea ahora';
  } else {
    label = 'ahora';
  }

  return (
    <span
      className={`live-badge live-badge--${variant}`}
      style={style}
      title={`${formatted} ${label}`}
    >
      <span className="live-dot" aria-hidden="true" />
      <span className="live-badge__value">{formatted}</span>
      <span className="live-badge__label">{label}</span>
    </span>
  );
}
