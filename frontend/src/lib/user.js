export function firstName(nombre) {
  return String(nombre || '').trim().split(/\s+/)[0] || 'atleta';
}

export function initials(nombre) {
  const parts = String(nombre || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'FG';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return `${parts[0][0]}${last}`.toUpperCase();
}
