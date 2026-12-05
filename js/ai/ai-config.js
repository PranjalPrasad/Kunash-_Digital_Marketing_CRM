/* AI feature settings. Change values here only.
   MODE "demo": answers are worked out in the browser from the data on the page (no server needed).
   MODE "live": questions go to the backend below (Gemini).
   PAYLOAD "structured": sends { question, today, data, focus, history } to /api/ai/campaigns/ask
                         (the backend builds the prompt, computes totals and calls Gemini).
   PAYLOAD "prompt": old way, the page builds the whole prompt and posts it to /api/ai/test. */
window.AI_CONFIG = {
  MODE: 'live',
  PAYLOAD: 'structured',
  API_BASE_URL: 'http://localhost:8099',     /* live: your deployed backend URL */
  ENDPOINTS: {
    campaigns: '/api/ai/campaigns/ask',
    /* leads: '/api/ai/leads/ask',   add one line per module when you add AI to another page */
  },
  TIMEOUT_MS: 60000,
  HISTORY_TURNS: 6,
};