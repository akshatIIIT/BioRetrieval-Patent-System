export function Checkbox({ label, checked, onChange, className = "" }) {
  return (
    <label className={`inline-flex items-center space-x-2 ${className}`}>
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span>{label}</span>
    </label>
  );
}
