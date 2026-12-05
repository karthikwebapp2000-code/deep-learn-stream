# Deep Learn Stream

A Vite, React, and TypeScript AI application using Firebase Hosting and Firebase Cloud Functions. Supabase and Cloudflare are not used by the active application.

## Local development

```sh
npm install
npm run dev
```

Start the Firebase emulator:

```sh
npm install -g firebase-tools
cd functions && npm install && cd ..
firebase emulators:start --only functions,hosting
```

Set the AI gateway key as a Firebase secret:

```sh
firebase functions:secrets:set LOVABLE_API_KEY
```

## Firebase deployment

```sh
npm install
cd functions && npm install && cd ..
npm run build
firebase use --add
firebase functions:secrets:set LOVABLE_API_KEY
firebase deploy --only functions,hosting
```

Firebase Hosting rewrites `/api/ai-chat`, `/api/generate-image`, and `/api/edit-image` to the `api` Cloud Function. Never place `LOVABLE_API_KEY` in a `VITE_` environment variable.
