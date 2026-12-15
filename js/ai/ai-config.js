/* AI feature settings. Change values here only.
   MODE "demo": answers are worked out in the browser from the data on the page (no server needed).
   MODE "live": questions go to the backend (Gemini) through js/api.js, so the login token is sent and the base URL is
                the same domain on the server (or http://localhost:8099 on your laptop). No URL is written here any more.
   PAYLOAD "structured": sends { question, today, data, focus, history } to /api/ai/campaigns/ask
                         (the backend builds the prompt, computes totals and calls Gemini).
   The backend setting app.provider.ai=demo answers without Gemini, so MODE "live" is safe before you have a key.
   Set MODE "demo" only for working on a laptop with no backend running. */
window.AI_CONFIG = {
  MODE: 'live',
  PAYLOAD: 'structured',
  ENDPOINTS: {
    campaigns: '/ai/campaigns/ask',
    /* leads: '/ai/leads/ask',   add one line per module when you add AI to another page */
  },
  TIMEOUT_MS: 60000,
  HISTORY_TURNS: 6,
};
