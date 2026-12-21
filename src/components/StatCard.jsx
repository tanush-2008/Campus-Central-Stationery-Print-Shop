export default function StatCard({ label, value, icon: Icon, subtext = '' }) {
  return (
    <div className="stat-card">
      <div className="stat-header">
        {Icon && <Icon size={16} className="stat-icon" aria-hidden="true" />}
        <span className="stat-label">{label}</span>
      </div>
      <div className="stat-value">{value}</div>
      {subtext && <div className="stat-subtext">{subtext}</div>}
    </div>
  );
}
