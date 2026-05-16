export default function ProgressBar({ value = 0, max = 100, tone = 'auto', height = 'h-2' }) {
  const ratio = max > 0 ? Math.min(1, value / max) : 0
  const pct = ratio * 100

  let fill = 'bg-accent'
  if (tone === 'auto') {
    if (ratio < 0.5) fill = 'bg-sage'
    else if (ratio < 0.75) fill = 'bg-accent'
    else if (ratio < 1) fill = 'bg-clay'
    else fill = 'bg-accent-deep'
  } else if (tone === 'sage') fill = 'bg-sage'
  else if (tone === 'clay') fill = 'bg-clay'
  else if (tone === 'over') fill = 'bg-accent-deep'
  else if (tone === 'paper') fill = 'bg-paper'

  const track = tone === 'paper' ? 'bg-paper/30' : 'bg-accent-soft/60'

  return (
    <div className={`${height} ${track} rounded-full overflow-hidden w-full`}>
      <div
        className={`h-full ${fill} rounded-full transition-[width] duration-500 ease-out`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
