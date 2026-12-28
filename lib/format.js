export function formatAmount(amount) {
  const raw = amount?.toString().trim() || '';
  if (!raw) return '—';

  const value = parseFloat(raw.replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(value)) return raw;

  const unit = raw.match(/[A-Za-z.]+/)?.[0];
  const formatted = value.toLocaleString('en-IN', { maximumFractionDigits: 2 });

  return unit ? `${formatted} ${unit}` : formatted;
}
