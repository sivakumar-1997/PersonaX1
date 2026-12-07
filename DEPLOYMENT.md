# Deploying PersonaX

## 1. Vercel Deployment
1. Push this repository to GitHub/GitLab/Bitbucket and import it into Vercel.
2. Vercel automatically detects `vercel.json`:
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Serverless Functions: `api/generate-icp.ts` (60s timeout), `api/config-status.ts`, and `api/health.ts`
3. Add Environment Variables in **Vercel Project Settings > Environment Variables** for the AI and search providers you enable in the Settings modal (all keys stay server-side only):
   - `GEMINI_API_KEY`: Google Gemini API key (default search-grounded provider).
   - `XAI_API_KEY`: xAI Grok API key (optional).
   - `OPENAI_API_KEY`: OpenAI API key (optional).
   - `CUSTOM_LLM_API_KEY`: Custom OpenAI-compatible API key (optional).
   - `TAVILY_API_KEY` / `SERPER_API_KEY`: Optional web search adapters.
4. Deploy. Once deployed, copy your Vercel domain (e.g., `https://your-app.vercel.app`) and add it to **Firebase Console > Authentication > Settings > Authorized Domains** so Google Sign-In works on your live Vercel URL.

## 2. Optional Supabase Migration Reference
In AI Studio, user authentication and saved ICP profiles run on Firebase Authentication and Cloud Firestore. If you choose to migrate persistence to a standalone Supabase project:
1. Run `supabase/schema.sql` inside your Supabase **SQL Editor** to create the `profiles` and `icp_profiles` tables with Row-Level Security enabled.
2. Enable Google Auth in **Supabase > Authentication > Providers** and add your Vercel callback URL.
