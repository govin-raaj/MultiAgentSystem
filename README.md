# MultiAgentSystem

TripMate AI is a multi-agent travel planner built with a Python backend and a React/Tailwind frontend.

## Project structure

- `backend/` - FastAPI service, LangGraph multi-agent travel orchestration, MongoDB checkpointing
- `frontend/` - Vite + React UI with Tailwind styling for TripMate interactions

## Features

- Planner agent selects the correct travel workflow
- Flight, hotel, itinerary, and final response agents produce travel planning output
- Browser interface for submitting travel prompts and viewing AI results
- Copy final plan to clipboard

## Requirements

- Python 3.11+ (or compatible)
- Node.js 20+ (recommended)
- MongoDB connection configured in `.env` as `MONGODB_URI`
- GROQ API key configured in `.env` as `GROQ_API_KEY`

## Backend setup

1. Open a terminal in `backend/`
2. Install dependencies:
   ```sh
   pip install -r requirements.txt
   ```
3. Create a `.env` file with:
   ```env
   MONGODB_URI=<your_mongodb_uri>
   GROQ_API_KEY=<your_groq_api_key>
   ```
4. Run the FastAPI server:
   ```sh
   uvicorn app:app --reload --port 8000
   ```

## Frontend setup

1. Open a terminal in `frontend/`
2. Install dependencies:
   ```sh
   npm install
   ```
3. Run the Vite development server:
   ```sh
   npm run dev
   ```
4. Visit the local frontend URL shown in the terminal.

## API endpoint

- `POST /api/travel`
  - Request body: `{ "message": "<travel request>", "thread_id": "<optional>" }`
  - Response includes: `answer`, `flight_results`, `hotel_results`, `itinerary`, and `llm_calls`

## Notes

- The frontend is configured to proxy API requests to `http://127.0.0.1:8000`
- If the backend port changes, update `frontend/vite.config.ts`

