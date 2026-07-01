export default function StatCard({ label, value, hint }) {
  return (
    <div className="panel panel-body stat-card">
      <h3>{label}</h3>
      <strong>{value}</strong>
      {hint ? <p className="muted">{hint}</p> : null}
    </div>
  );
}
