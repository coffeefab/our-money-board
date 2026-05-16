export default function AlertCard({ alert, onDismiss }) {
  const borderColor =
    alert.severity === 'over' ? 'border-l-accent-deep' :
    alert.severity === 'warn' ? 'border-l-accent' :
    'border-l-clay'

  return (
    <div className={`bg-paper-soft border border-hairline ${borderColor} border-l-[4px] rounded-2xl p-4 flex items-start gap-3`}>
      <div className="flex-1 min-w-0">
        <div className="text-[15px] font-medium text-ink leading-snug">{alert.title}</div>
        {alert.body && <div className="text-sm text-ink-soft mt-1 leading-snug">{alert.body}</div>}
      </div>
      {alert.dismissible && onDismiss && (
        <button
          onClick={() => onDismiss(alert.key)}
          className="text-ink-faint hover:text-ink-soft text-xl h-7 w-7 flex items-center justify-center rounded-full -mr-1 -mt-1"
          aria-label="Dismiss"
        >
          ×
        </button>
      )}
    </div>
  )
}
