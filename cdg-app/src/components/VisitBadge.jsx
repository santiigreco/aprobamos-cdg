import React from 'react';
import { Eye } from 'lucide-react';
import { formatVisits } from '../utils/visits.js';

/**
 * Badge visual para mostrar el contador de visitas (total, por materia o por guía).
 * No se renderiza si aún no hay datos disponibles (por ejemplo, en dev local sin Netlify).
 */
export default function VisitBadge({ count, variant = 'compact', totalLabel = false, style }) {
  if (typeof count !== 'number' || !Number.isFinite(count)) {
    return null;
  }

  const formatted = formatVisits(count);
  const unit = totalLabel
    ? (count === 1 ? 'visita total' : 'visitas totales')
    : (count === 1 ? 'visita' : 'visitas');
  const iconSize = variant === 'hero' ? 15 : 13;

  return (
    <span
      className={`visit-badge visit-badge--${variant}`}
      style={style}
      title={`${formatted} ${unit}`}
    >
      <Eye size={iconSize} aria-hidden="true" />
      <span className="visit-badge__value">{formatted}</span>
      <span className="visit-badge__label">{unit}</span>
    </span>
  );
}
