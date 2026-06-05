# DiagPro Training Simulator

## Purpose
This project is a local-first training web app for automotive electrical diagnostics, Autel MK900 workflows, DTC analysis, live data reading, active tests, and automatic transmission diagnosis.

## Stack
- React + TypeScript
- Vite
- Tailwind CSS
- LocalStorage for employee progress, scores, and training case history
- Express backend for Phase 2 AI analysis and cloud case storage

## Project Structure
- `src/components`: shared UI components.
- `src/pages`: feature screens.
- `src/data`: local training data, quizzes, scenarios, and active-test definitions.
- `src/services`: LocalStorage, scoring, and AI-provider placeholder services.
- `server`: backend API, AI provider adapters, parsers, validation, and cloud storage.
- `supabase/schema.sql`: backend-only Supabase schema with RLS enabled.
- `src/types`: shared TypeScript types.
- `src/styles`: global Tailwind and app CSS.

## Development Commands
- `npm install`
- `npm run dev`
- `npm run server`
- `npm run dev:full`
- `npm run build`
- `npm run lint`

## Code Rules
- Keep the UI Arabic-first and RTL.
- Use TypeScript for application code.
- Keep data and business helpers outside UI components when practical.
- Keep secret AI and service-role calls inside `server/`.
- Avoid unnecessary dependencies.
- Keep changes scoped and preserve existing behavior when this app grows.

## Technical Safety Rules
- Never expose, print, hardcode, or commit API keys, tokens, passwords, private URLs, or `.env` values.
- Never store API keys or service-role keys in LocalStorage or frontend code.
- Do not tell trainees to replace parts directly; prefer "افحص قبل التغيير".
- Do not provide exact pinouts or wire colors unless backed by an official local data source.
- Warn before reset, learn, calibration, programming, or module coding flows.
- Require an official wiring diagram for wiring checks and module programming.
