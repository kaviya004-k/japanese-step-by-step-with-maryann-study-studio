# Setting Up Real Google Sign-In

Your website (**Japanese Step-by-Step with Maryann Study Studio**) already has the Google Identity Services frontend button and Express token verification (`google-auth-library`) wired up. To activate real Google account sign-in:

1. Go to [Google Cloud Console — Credentials](https://console.cloud.google.com/apis/credentials).
2. Create or select a project, then configure the **OAuth consent screen** (User Type: *External*, App Name: *Japanese Step-by-Step with Maryann Study Studio*).
3. Click **Create Credentials → OAuth client ID** and choose **Web application**.
4. Under **Authorized JavaScript origins**, add:
   - `http://localhost:5173`
   - (Also add your deployed domain later when hosting online.)
5. Copy the generated **Client ID** (looks like `1234567890-abc.apps.googleusercontent.com`).
6. Open `.env` in the project root and set:
   ```env
   GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
   ```
7. (Optional) Once Google Sign-In is working and you want to disable the local test login form, set:
   ```env
   ALLOW_DEV_AUTH=false
   ```
8. Restart the app (`npm run dev`). The official **Sign in with Google** button will automatically appear on the login page, and every user's Kana, Vocabulary, Kanji, XP, streak, and Quiz history will be saved to `server/data/study.db` under their Google account.
