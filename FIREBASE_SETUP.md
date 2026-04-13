# 🔥 Firebase Setup Guide for HMS

Follow these steps to connect your Hotel Management System to a live database.

## 1. Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **"Create a project"** (or "Add project").
3. Name it (e.g., `vaishnavi-hms`).
4. Disable Google Analytics for now (keeps it simple).
5. Click **"Create Project"**.

## 2. Register Process (Web App)
1. Once inside the project dashboard, look for the icons: iOS, Android, **Web (</>)**.
2. Click the **Web (</>)** icon.
3. App nickname: `hms-web` (or similar).
4. **Don't** check "Firebase Hosting" yet.
5. Click **"Register app"**.

## 3. Get Your API Keys
1. You will see a code block with `const firebaseConfig = { ... }`.
2. Keep this tab open or copy these values. You need them for the next step.
   - `apiKey`
   - `authDomain`
   - `projectId`
   - etc.

## 4. Configure Local Environment
1. In your VS Code project, look for the file named `.env.example`.
2. Right-click it and copy it, then paste it and rename the new file to `.env.local`.
   > **Note:** `.env.local` is ignored by Git, so your secrets remain safe.
3. Open `.env.local` and fill in the values from Step 3:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=vaishnavi-hms.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=vaishnavi-hms
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=vaishnavi-hms.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=12345...
NEXT_PUBLIC_FIREBASE_APP_ID=1:12345...
```

## 5. Enable Firestore Database
1. Go back to Firebase Console sidebar.
2. Click **Build** -> **Firestore Database**.
3. Click **"Create Database"**.
4. **Location:** Choose `asia-south1` (Mumbai) or `asia-southeast1` (Singapore) for best speed in India.
5. **Security Rules:** Start in **Test Mode** (allows read/write for 30 days).
   > *We will secure this properly in Phase 2.*

## 6. Enable Authentication (Optional for now)
1. Click **Build** -> **Authentication**.
2. Click **"Get started"**.
3. Select **Email/Password** provider.
4. Enable the **Email/Password** toggle.
5. Click **Save**.

---

## ✅ Ready to Go!
Restart your development server to load the new keys:

```bash
# In your terminal
Ctrl+C  (to stop)
npm run dev
```

Your app will now be able to connect to Firebase! 🚀
