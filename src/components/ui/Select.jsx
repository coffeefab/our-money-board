export default function Select({ label, value, onChange, options, hint, className = '' }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && <label className="label-eyebrow">{label}</label>}
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="h-12 px-4 rounded-2xl bg-paper border border-hairline text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 transition-colors appearance-none bg-[url('data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%228%22%20viewBox%3D%220%200%2012%208%22%3E%3Cpath%20fill%3D%22%236B5F52%22%20d%3D%22M6%208L0%200h12z%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_1rem_center]"
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && <div className="text-xs text-ink-soft">{hint}</div>}
    </div>
  )
}
