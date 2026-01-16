export function Textarea({ value, onChange, placeholder = "", rows = 4, className = "" }) {
  return (
    <textarea
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      className={`border border-gray-300 px-3 py-2 rounded w-full ${className}`}
    />
  );
}
