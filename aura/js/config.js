/* Connections to the n8n workflows. Nothing secret lives here: this file is public.
   webhook:   Production URL of the "AURA-VISION: write-up" webhook (email me the full write-up).
   subscribe: Production URL of the "AURA-VISION: check-ins" webhook (weekly reminders).
   key:       the same value as AURA_KEY in both workflows. It only stops casual misuse; the rate limit in n8n is the real guard.
   telegramBot: your bot's username without @, so visitors can open it straight from the page.
   whatsapp:  true once the WhatsApp Business number is connected in n8n. */
export const CONFIG = {
  webhook: "",
  subscribe: "",
  key: "",
  telegramBot: "",
  whatsapp: false
};
