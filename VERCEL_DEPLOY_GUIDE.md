# Deploying to Vercel (Free) + Neon Postgres (Free)

Your repository is ready for zero-cost, always-on cloud hosting on **Vercel** with **Neon Postgres**.

## 1. Create a Free Neon Postgres Database (inside Vercel)
1. Sign in at [vercel.com](https://vercel.com) with your GitHub account (`kaviya004-k`).
2. Click **Add New… → Project** and import **`japanese-step-by-step-with-maryann-study-studio`**.
3. Leave the Framework Preset as **Vite** and click **Deploy** first (or add environment variables before deploying).
4. Open your new Vercel project → **Storage** tab → **Create Database** → select **Neon (Serverless Postgres)** (Free plan, \$0/month, no credit card).
5. Connect the database to your project (`All Environments`). Vercel automatically sets `DATABASE_URL` / `POSTGRES_URL` for you, and the backend automatically creates the `users` and `user_progress` tables on first login.

## 2. Add Google OAuth & Session Secret
1. Go to [Google Cloud Console — Credentials](https://console.cloud.google.com/apis/credentials) and create an **OAuth 2.0 Web Client ID**.
2. Under **Authorized JavaScript origins**, add:
   - Your Vercel URL (e.g. `https://japanese-step-by-step-with-maryann-study-studio.vercel.app`)
   - `http://localhost:5173` (so local editing & testing also work)
3. In your Vercel project → **Settings → Environment Variables**, add:
   - `GOOGLE_CLIENT_ID` = your Google OAuth Client ID
   - `SESSION_SECRET` = a long random secret string (32+ characters)
   - `ALLOW_DEV_AUTH` = `false`
4. Click **Deployments → Redeploy** once so the new environment variables take effect.

## 3. Editing Later
- Edit code locally (`npm run dev`), commit, and run `git push`.
- Vercel automatically rebuilds and updates your live website while keeping all user accounts and progress safe in Neon Postgres.
