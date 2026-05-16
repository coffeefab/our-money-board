import { forwardRef } from 'react'

const Input = forwardRef(function Input(
  { label, error, hint, className = '', containerClassName = '', ...rest },
  ref
) {
  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && <label className="label-eyebrow">{label}</label>}
      <input
        ref={ref}
        className={`h-12 px-4 rounded-2xl bg-paper border border-hairline text-ink placeholder:text-ink-faint focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 transition-colors ${className}`}
        {...rest}
      />
      {hint && !error && <div className="text-xs text-ink-soft">{hint}</div>}
      {error && <div className="text-xs text-accent-deep">{error}</div>}
    </div>
  )
})

export default Input
