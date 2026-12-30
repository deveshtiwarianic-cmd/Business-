TECH SPARK ATLAS LIVE VOICE WORKER

Yeh LiveKit room mein ek real AI voice participant “ATLAS · Tech Spark AI” join karta hai. Yeh 19 specialist roles ko internally represent karta hai. 19 alag-alag simultaneous bot participants abhi is build mein nahi hain; ek hi voice agent team ke specialist perspectives de sakta hai.

DEPLOY (LiveKit Cloud):
1. LiveKit Cloud project banayein aur CLI install karein (Windows/Mac/Linux). Official guide: https://docs.livekit.io/agents/start/voice-ai/
2. Is livekit-agent folder ko apne PC/laptop par rakhein. Android-only phone se deployment practical nahi; ek baar PC/laptop ya developer ki zarurat hogi.
3. Install uv and LiveKit CLI. Terminal mein: uv sync
4. LiveKit CLI login: lk cloud auth
5. .env.example ko .env.local banayein aur LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET, GOOGLE_API_KEY bharein.
6. Local test: lk agent dev
7. Production deploy: lk agent create (prompts follow karein); later updates: lk agent deploy
8. LiveKit Cloud deployment ke Secrets/Environment mein GOOGLE_API_KEY set karein. LiveKit Cloud project credentials deployment ko milte hain; agar prompt kare to LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET bhi add karein.
9. Deployment status/logs mein tech-spark-atlas agent healthy/available confirm karein.

WEBSITE (Vercel) ENVIRONMENT VARIABLES:
GEMINI_API_KEY = existing Gemini API key (tasks/meeting text API)
GEMINI_MODEL = gemini-2.5-flash
LIVEKIT_URL = wss://...
LIVEKIT_API_KEY = ...
LIVEKIT_API_SECRET = ...
Then Redeploy Vercel.

TEST:
A. Website par same room name se Join live room.
B. “Invite ATLAS AI” dabayein.
C. ATLAS AI participant join karega, greet karega; mic se Hindi/Hinglish mein baat karein.
D. Doosre insaan ko website URL + same room name bhejein.

SECURITY: keys ko GitHub, frontend, WhatsApp group ya public chat mein kabhi na daalein. Sirf Vercel/LiveKit Cloud secrets mein rakhein. Gemini Live voice usage par Google billing/limits apply ho sakte hain.
