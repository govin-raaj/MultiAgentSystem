import { useState, type FormEvent } from 'react'

type TravelInputProps = {
  onSubmit: (query: string) => void
  onQuickPrompt: (query: string) => void
  loading: boolean
}

const prompts = [
  {
    label: 'Japan Trip',
    value: 'Plan a complete 7 days Japan trip from Bangladesh including flights, hotels and sightseeing under 2 lakhs.',
  },
  {
    label: 'Dubai Trip',
    value: 'Plan a 5 days Dubai trip from Dhaka with flights, hotels and sightseeing.',
  },
  {
    label: 'Thailand Trip',
    value: 'Plan a 7 days Thailand trip from Bangladesh with budget hotels and sightseeing.',
  },
  {
    label: 'Global Flights',
    value: 'Give me all country flight info.',
  },
]

export function TravelInput({ onSubmit, onQuickPrompt, loading }: TravelInputProps) {
  const [query, setQuery] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit(query)
  }

  return (
    <div className="rounded-4xl border border-slate-700/80 bg-slate-900/90 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/80">
            Travel prompt
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-white">Where do you want to go?</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
            Example: Plan a complete 7 days Japan trip from Bangladesh including flights, hotels and sightseeing under 2 lakhs.
          </p>
        </div>
      </div>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block">
          <textarea
            aria-label="Travel request"
            className="min-h-42.5 w-full rounded-3xl border border-slate-700/80 bg-slate-950/95 px-5 py-4 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
            placeholder="Plan a complete 7 days Japan trip including flights, hotels and sightseeing under 2 lakhs..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center rounded-3xl bg-linear-to-r from-violet-500 via-fuchsia-500 to-cyan-400 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? 'Generate plan...' : 'Generate Plan'}
          </button>
          <p className="text-sm text-slate-400">
            Tailored travel planning for flights, stays, and itinerary.
          </p>
        </div>
      </form>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {prompts.map((prompt) => (
          <button
            key={prompt.label}
            type="button"
            onClick={() => onQuickPrompt(prompt.value)}
            className="rounded-3xl border border-slate-700/80 bg-slate-950/95 px-4 py-3 text-left text-sm font-medium text-slate-100 transition hover:border-cyan-400 hover:bg-slate-900"
          >
            {prompt.label}
          </button>
        ))}
      </div>
    </div>
  )
}
