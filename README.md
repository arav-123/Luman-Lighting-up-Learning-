# Lumen – Student Learning Dashboard
## Run
npm install
npm run dev      # open http://localhost:5173
npm run build    # production build
## AI tutor
Copy .env.example to .env and set VITE_AI_ENDPOINT to a backend that accepts POST {message, subject, textbook} and returns {reply}. Keep your AI API key on that server, never in the browser.
