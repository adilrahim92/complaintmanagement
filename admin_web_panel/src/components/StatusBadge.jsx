export default function StatusBadge({ value }) {
  const lower = String(value).toLowerCase();
  const tone = lower.includes('resolved') || lower.includes('active')
    ? 'success'
    : lower.includes('pending') || lower.includes('assigned') || lower.includes('progress')
      ? 'warning'
      : lower.includes('high') || lower.includes('closed') || lower.includes('inactive')
        ? 'danger'
        : '';

  return <span className={`badge ${tone}`}>{value}</span>;
}
