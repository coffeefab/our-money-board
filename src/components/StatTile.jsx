import { Link } from 'react-router-dom'
import ProgressBar from './ui/ProgressBar.jsx'

export default function StatTile({
  to,
  eyebrow,
  title,
  value,
  caption,
  progressValue,
  progressMax,
  progressTone = 'auto',
  tone = 'default'
}) {
  const bg = tone === 'soft' ? 'bg-paper-soft' : 'bg-paper'
  const Wrap = to ? Link : 'div'
  const props = to ? { to } : {}

  return (
    <Wrap
      {...props}
      className={`${bg} border border-hairline rounded-2xl p-3.5 flex flex-col gap-1.5 ${to ? 'active:scale-[0.99] transition-transform' : ''}`}
    >
      {eyebrow && <div className="label-eyebrow">{eyebrow}</div>}
      {title && <div className="text-[13px] text-ink-soft -mt-0.5">{title}</div>}
      <div className="number text-[22px] leading-none text-ink mt-0.5">{value}</div>
      {progressMax !== undefined && (
        <div className="mt-1.5">
          <ProgressBar value={progressValue} max={progressMax} tone={progressTone} height="h-1.5" />
        </div>
      )}
      {caption && <div className="text-[11px] text-ink-soft mt-0.5">{caption}</div>}
    </Wrap>
  )
}
