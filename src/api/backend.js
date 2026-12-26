// true  = talk to the real ASP.NET backend (login + Points APIs)
// false = demo mode (local / mock data, no backend needed)
// Set it in `.env.local`:  VITE_USE_BACKEND=true  and  VITE_API_BASE_URL=https://localhost:7179/api
export const USE_BACKEND = import.meta.env.VITE_USE_BACKEND === 'true'
