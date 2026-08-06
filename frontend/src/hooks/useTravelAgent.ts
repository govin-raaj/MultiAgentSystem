import { useCallback, useState } from 'react'

type TravelResponse = {
  success: boolean
  thread_id?: string
  answer?: string
  flight_results?: string
  hotel_results?: string
  itinerary?: string
  llm_calls?: number
  error?: string
}

type TravelMessage = {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export type TravelState = {
  threadId: string | null
  answer: string
  flightResults: string
  hotelResults: string
  itinerary: string
  llmCalls: number
  history: TravelMessage[]
  loading: boolean
  error: string | null
}

const initialState: TravelState = {
  threadId: null,
  answer: '',
  flightResults: '',
  hotelResults: '',
  itinerary: '',
  llmCalls: 0,
  history: [],
  loading: false,
  error: null,
}

export function useTravelAgent() {
  const [state, setState] = useState<TravelState>(initialState)

  const askAgent = useCallback(async (message: string) => {
    const trimmed = message.trim()
    if (!trimmed) {
      setState((current) => ({
        ...current,
        error: 'Please enter your travel request before sending.',
      }))
      return
    }

    setState((current) => ({
      ...current,
      loading: true,
      error: null,
    }))

    try {
      const response = await fetch('/api/travel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: trimmed,
          thread_id: state.threadId,
        }),
      })

      const payload = (await response.json()) as TravelResponse

      if (!response.ok || !payload.success) {
        throw new Error(payload.error || 'Failed to reach the travel planner.')
      }

      const assistantContent = payload.answer ?? 'No assistant response received.'
      const timestamp = new Date().toLocaleTimeString()

      setState((current) => ({
        ...current,
        loading: false,
        error: null,
        threadId: payload.thread_id ?? current.threadId,
        answer: assistantContent,
        flightResults: payload.flight_results ?? current.flightResults,
        hotelResults: payload.hotel_results ?? current.hotelResults,
        itinerary: payload.itinerary ?? current.itinerary,
        llmCalls: payload.llm_calls ?? current.llmCalls,
        history: [
          ...current.history,
          { role: 'user', content: trimmed, timestamp },
          { role: 'assistant', content: assistantContent, timestamp },
        ],
      }))
    } catch (error) {
      setState((current) => ({
        ...current,
        loading: false,
        error: error instanceof Error ? error.message : 'Unexpected error.',
      }))
    }
  }, [state.threadId])

  return {
    state,
    askAgent,
  }
}
