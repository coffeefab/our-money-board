export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...rest
}) {
  const base = 'inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100'
  const variants = {
    primary: 'bg-accent text-paper hover:bg-accent-deep',
    secondary: 'bg-paper-soft text-ink border border-hairline hover:bg-paper-deep',
    ghost: 'bg-transparent text-ink hover:bg-paper-soft',
    danger: 'bg-paper text-accent-deep border border-accent-deep/40 hover:bg-accent-soft/40'
  }
  const sizes = {
    sm: 'h-9 px-3 text-sm rounded-full',
    md: 'h-11 px-5 text-[15px] rounded-full',
    lg: 'h-14 px-6 text-base rounded-full'
  }
  return (
    <button type={type} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...rest}>
      {children}
    </button>
  )
}
