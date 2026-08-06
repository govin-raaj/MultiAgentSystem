type TravelSummaryProps = {
  answer: string
  flightResults: string
  hotelResults: string
  itinerary: string
  llmCalls: number
  onCopy: () => void
}

export function TravelSummary({
  answer,
  flightResults,
  hotelResults,
  itinerary,
  llmCalls,
  onCopy,
}: TravelSummaryProps) {
  if (!answer) {
    return (
      <div className="rounded-4xl border border-slate-700/80 bg-slate-900/90 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/80">AI Travel Plan</p>
          <h2 className="text-3xl font-semibold text-white">Your travel result will appear here</h2>
          <p className="text-sm leading-6 text-slate-400">
            Enter a travel request to generate a flight, hotel, and itinerary summary from TripMate.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 rounded-4xl border border-slate-700/80 bg-slate-900/90 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/80">Your AI Travel Plan</p>
          <h2 className="text-3xl font-semibold text-white">Your AI Travel Plan</h2>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            LLM calls: <span className="text-slate-100">{llmCalls}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onCopy}
            className="rounded-3xl border border-slate-700/90 bg-slate-950/95 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-cyan-400 hover:text-cyan-300"
          >
            Copy
          </button>
        </div>
      </div>

      <div className="space-y-4 rounded-[1.75rem] border border-slate-700/80 bg-slate-950/95 p-5 text-sm leading-7 text-slate-200 shadow-inner shadow-slate-950/10">
        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2">
          <h3 className="text-base font-semibold text-white">Final answer</h3>
          <p className="whitespace-pre-wrap">{answer}</p>
        </div>

        {flightResults && (
          <div className="space-y-2 border-t border-slate-700/80 pt-4">
            <h3 className="text-base font-semibold text-white">Flight results</h3>
            <pre className="whitespace-pre-wrap text-slate-200">{flightResults}</pre>
          </div>
        )}

        {hotelResults && (
          <div className="space-y-2 border-t border-slate-700/80 pt-4">
            <h3 className="text-base font-semibold text-white">Hotel recommendations</h3>
            <pre className="whitespace-pre-wrap text-slate-200">{hotelResults}</pre>
          </div>
        )}

        {itinerary && (
          <div className="space-y-2 border-t border-slate-700/80 pt-4">
            <h3 className="text-base font-semibold text-white">Itinerary</h3>
            <pre className="whitespace-pre-wrap text-slate-200">{itinerary}</pre>
          </div>
        )}
      </div>

    </div>
  )
}
