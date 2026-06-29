# ChatGPT-Like App

This is a simple Gemini-powered chat app with:

- A clean chat UI
- A Node/Express backend
- A Google Gemini API connection
- Demo mode when no API key is configured

## Run It

Install dependencies:

```bash
npm install
```

Create your environment file:

```bash
copy .env.example .env
```

Then add your Google Gemini API key inside `.env`:

```bash
GOOGLE_GENERATIVE_API=your_google_api_key_here
```

Start the app:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Files

- `server.js` handles the Gemini backend chat API.
- `public/index.html` contains the page structure.
- `public/styles.css` styles the chat interface.
- `public/app.js` handles browser-side chat behavior.
- `.env.example` shows the required environment variables.

## Notes

This project uses the hosted Google Gemini API. It does not train a new model from scratch. Training a real chat model requires a large dataset, GPU infrastructure, model architecture work, safety evaluation, and deployment tooling.
"# AI-Chat-Application" 
