/* AI feature settings. Change values here only.
   MODE "demo": answers are worked out in the browser from the data on the page (no server needed).
   MODE "live": questions go to the backend below (Gemini).
   PAYLOAD "prompt": uses the existing endpoint POST /api/ai/test { question }. The page builds the full prompt
                     (instructions + campaign data + question) and sends it as `question`.
   PAYLOAD "structured": for the future Kunash backend (see contract in ai-service.js). */
window.AI_CONFIG = {
  MODE: 'live',
  PAYLOAD: 'prompt',
  API_BASE_URL: 'http://localhost:8099',     /* live: your deployed backend URL */
  ENDPOINTS: {
    campaigns: '/api/ai/test',          /* structured backend later: '/api/ai/campaigns/ask' */
    /* leads: '/api/ai/leads/ask',   add one line per module when you add AI to another page */
  },
  TIMEOUT_MS: 60000,
  HISTORY_TURNS: 6,
};