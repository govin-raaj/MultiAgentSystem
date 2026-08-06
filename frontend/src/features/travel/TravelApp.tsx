import { TravelInput } from './TravelInput'
import { TravelSummary } from './TravelSummary'
import { useTravelAgent } from '../../hooks/useTravelAgent'

export function TravelApp() {
  const { state, askAgent } = useTravelAgent()

  const copyResult = async () => {
    if (!state.answer) return

    try {
      await navigator.clipboard.writeText(state.answer)
      alert('Travel plan copied to clipboard.')
    } catch {
      alert('Unable to copy content. Please try again.')
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-6 h-72 w-72 -translate-x-1/2 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="absolute top-24 left-10 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute right-10 bottom-10 h-80 w-80 rounded-full bg-fuchsia-500/15 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-6 py-12 lg:px-8">
        <section className="mb-12 rounded-4xl border border-slate-700/70 bg-slate-900/80 p-10 shadow-2xl shadow-slate-950/50 backdrop-blur-xl">
          <div className="inline-flex rounded-full bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-200 ring-1 ring-cyan-400/20">
            ✈️ TripMate AI — A Multi-Agent Travel Planner with LangGraph
          </div>

          <div className="mt-8 max-w-3xl">
            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Plan Your Perfect Trip with AI
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              Search flights, discover hotels, and generate a complete travel itinerary using a multi-agent LangGraph system.
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-6 pb-6">
          <div className="w-full">
            <TravelInput onSubmit={askAgent} onQuickPrompt={askAgent} loading={state.loading} />
          </div>
          <div className="w-full">
            <TravelSummary
              answer={state.answer}
              flightResults={state.flightResults}
              hotelResults={state.hotelResults}
              itinerary={state.itinerary}
              llmCalls={state.llmCalls}
              onCopy={copyResult}
            />
          </div>
        </section>
      </div>
    </main>
  )
}
