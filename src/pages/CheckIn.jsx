import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Card from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import { useHousehold } from '../hooks/useHousehold.js'
import { useCheckins } from '../hooks/useCheckins.js'

const QUESTIONS = [
  {
    key: 'bills_cleared',
    title: 'Did all autopay bills clear this week?',
    options: [
      { value: 'yes', label: 'Yes, all good' },
      { value: 'no', label: 'No, something didn’t clear' },
      { value: 'unsure', label: 'Not sure yet' }
    ]
  },
  {
    key: 'eating_out_pace',
    title: 'How did eating out feel this week?',
    options: [
      { value: 'on_track', label: 'On track' },
      { value: 'a_lot', label: 'A lot' },
      { value: 'minimal', label: 'Barely any' }
    ]
  },
  {
    key: 'large_upcoming',
    title: 'Any large expense coming up?',
    options: [
      { value: 'no', label: 'No' },
      { value: 'soon', label: 'Yes, soon' },
      { value: 'next_month', label: 'Next month' }
    ]
  },
  {
    key: 'savings_status',
    title: 'Should we update savings?',
    options: [
      { value: 'updated', label: 'Already did' },
      { value: 'later', label: 'Will this week' },
      { value: 'skip', label: 'Skip this week' }
    ]
  },
  {
    key: 'overall',
    title: 'Overall this week, we are:',
    options: [
      { value: 'on_track', label: 'On track' },
      { value: 'watch_it', label: 'Worth watching' },
      { value: 'tight', label: 'Feeling tight' }
    ]
  }
]

export default function CheckIn() {
  const navigate = useNavigate()
  const { householdId, member } = useHousehold()
  const { checkin, saveCheckin } = useCheckins(householdId)
  const [answers, setAnswers] = useState(checkin?.answers || {})
  const [notes, setNotes] = useState(checkin?.notes || '')
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)

  const submit = async () => {
    setBusy(true)
    try {
      await saveCheckin.mutateAsync({
        answers,
        notes: notes || null,
        completed_by: member?.id
      })
      setSaved(true)
      setTimeout(() => navigate('/'), 1200)
    } finally { setBusy(false) }
  }

  if (saved) {
    return (
      <div className="pt-24 px-6 text-center space-y-4">
        <div className="text-5xl">·</div>
        <h2 className="text-3xl">Saved.</h2>
        <p className="text-ink-soft text-sm">See you next Sunday.</p>
      </div>
    )
  }

  const answeredCount = Object.keys(answers).length

  return (
    <div className="space-y-4 pt-2 pb-8">
      <div>
        <div className="label-eyebrow">Weekly</div>
        <h2 className="text-2xl mt-1">Money check-in</h2>
        <p className="text-ink-soft text-sm mt-1 leading-relaxed">
          Five soft questions. Tap whichever feels right. No wrong answers.
        </p>
      </div>

      {QUESTIONS.map(q => (
        <Card key={q.key}>
          <div className="text-[15px] font-medium text-ink mb-3 leading-snug">{q.title}</div>
          <div className="flex flex-wrap gap-2">
            {q.options.map(o => {
              const selected = answers[q.key] === o.value
              return (
                <button
                  key={o.value}
                  onClick={() => setAnswers(a => ({ ...a, [q.key]: o.value }))}
                  className={`px-4 h-10 rounded-full text-sm font-medium transition-colors ${
                    selected
                      ? 'bg-accent text-paper'
                      : 'bg-paper-soft border border-hairline text-ink hover:bg-paper-deep'
                  }`}
                >
                  {o.label}
                </button>
              )
            })}
          </div>
        </Card>
      ))}

      <Card>
        <label className="label-eyebrow">Anything else?</label>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          rows={3}
          placeholder="One sentence is plenty."
          className="mt-2 w-full p-3 rounded-2xl bg-paper-soft border border-hairline text-ink placeholder:text-ink-faint focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 resize-none"
        />
      </Card>

      <div className="sticky bottom-24 z-10 pt-2">
        <Button
          onClick={submit}
          disabled={busy || answeredCount === 0}
          size="lg"
          className="w-full shadow-sheet"
        >
          {busy ? 'Saving…' : `Save check-in${answeredCount > 0 ? ` (${answeredCount}/5)` : ''}`}
        </Button>
      </div>
    </div>
  )
}
