# Intelligent Web Dashboard (React + Flask + MongoDB)

End-to-end full-stack web application implementing **Experiments 5–12** from `Full_Stack_Development_React_Flask_MongoDB_Beginner_Notes.pdf`.

## Architecture

`Browser -> React (Vite) -> Flask REST API -> MongoDB (PyMongo)`

- **Frontend (`frontend/`)**: React + Vite, Axios API client, React Router, Chart.js (`react-chartjs-2`), Web Speech API (`SpeechRecognition`), responsive mobile-first CSS.
- **Backend (`backend/`)**: Python + Flask REST API, `flask-cors`, `pymongo`, `python-dotenv`, `vaderSentiment`, and `Pillow` image validation/classification.
- **Database**: MongoDB (`ai_fullstack.predictions`) with an automatic local JSON fallback (`backend/.local_store.json`) if a local MongoDB daemon is not running yet.
- **Containers**: `backend/Dockerfile`, `frontend/Dockerfile` (multi-stage Nginx build), and `docker-compose.yml`.

## Folder Structure

```text
fullstack-ai-app/
├── frontend/
│   ├── src/
│   │   ├── components/     # Navbar, Sidebar, StatCard, ChartPanel, FileUploader, DataTable, Alert
│   │   ├── pages/          # Home, Dashboard, Sentiment, ImageClassifier, History
│   │   ├── services/       # api.js (central Axios client using VITE_API_URL)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   ├── .env.example
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── backend/
│   ├── app.py              # Flask application factory + CORS + error handlers
│   ├── db.py               # PyMongo connection + fallback store
│   ├── routes/api.py       # REST endpoints (/api/*)
│   ├── services/ai_service.py
│   ├── models/             # sentiment_model.py, image_model.py
│   ├── requirements.txt
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Running Locally (Two Terminals)

### Terminal 1 — Backend (Flask)

```powershell
cd backend
.\.venv\Scripts\activate
flask --app app run --debug --port 5000
```

Verify health endpoint: `http://127.0.0.1:5000/api/health`

### Terminal 2 — Frontend (React + Vite)

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173/`.

## API Endpoints

| Feature | Method | Endpoint | Purpose |
| --- | --- | --- | --- |
| Health check | `GET` | `/api/health` | Check Flask API and MongoDB status |
| Sentiment analysis | `POST` | `/api/sentiment` | Analyze `{ "text": "..." }` and store result |
| Image classification | `POST` | `/api/classify` | Validate JPEG/PNG (`image` form field) with Pillow and classify |
| List predictions | `GET` | `/api/predictions` | Read saved prediction documents (`?type=sentiment|image`) |
| Create prediction | `POST` | `/api/predictions` | Insert a prediction document |
| Update prediction | `PUT` | `/api/predictions/<id>` | Update `label` or `text` |
| Delete prediction | `DELETE` | `/api/predictions/<id>` | Delete a prediction document |
| Dashboard stats | `GET` | `/api/stats` | Return accuracy, confusion matrix, class counts, and recent logs |

## Docker Commands (Experiment 11)

```bash
# Build and run backend container
docker build -t fullstack-backend ./backend
docker run --rm -p 5000:5000 fullstack-backend

# Or run the full stack (MongoDB + Flask + Nginx React)
docker compose up --build
```

## Cloud Deployment Checklist (Experiment 12)

1. Provision MongoDB Atlas cluster, create a database user, and copy `MONGO_URI`.
2. Deploy `backend/` on Render/AWS with `gunicorn --bind 0.0.0.0:$PORT app:app` and set `MONGO_URI`, `DB_NAME`, `FRONTEND_ORIGIN`, and `SECRET_KEY`.
3. Build `frontend/` with `npm run build` and deploy on Vercel/Netlify with `VITE_API_URL=https://<your-backend-domain>/api`.
4. Connect GitHub remote when ready:
   ```bash
   git remote add origin https://github.com/<your-user>/<your-repo>.git
   git push -u origin main
   ```
