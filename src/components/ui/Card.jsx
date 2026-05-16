export default function Card({ children, className = '', tone = 'default', as: As = 'div', ...rest }) {
  const toneClass = {
    default: 'bg-paper border border-hairline',
    soft: 'bg-paper-soft border border-hairline',
    deep: 'bg-paper-deep border border-hairline',
    accent: 'bg-accent text-paper border border-accent'
  }[tone] || 'bg-paper border border-hairline'

  return (
    <As className={`${toneClass} rounded-2xl p-5 ${className}`} {...rest}>
      {children}
    </As>
  )
}
