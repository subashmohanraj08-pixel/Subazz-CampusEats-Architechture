# Week 4: Front-End / Back-End Integration Guide
### Stack assumed: React (front-end) + Node/Express (back-end)

This guide walks through everything needed for the assignment: integration code, error handling, project structure, README template, and how to document challenges. Adapt the stack-specific bits if you're actually on Django/Flask or another framework.

---

## 1. Recommended Project Structure

```
project-root/
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── models/
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/          <- centralized API layer
│   │   ├── components/
│   │   ├── hooks/
│   │   └── App.jsx
│   ├── .env.example
│   └── package.json
├── demo/
│   └── demo-video.mp4 (or a link in README)
└── README.md
```

Keeping frontend/backend as siblings in one repo (a "monorepo-lite") makes it easy to zip and submit together.

---

## 2. Integration Points to Check First

Before writing code, confirm:
- **Base URL config**: backend port (e.g. `http://localhost:5000`) is stored in a frontend `.env` (`VITE_API_URL` or `REACT_APP_API_URL`), not hardcoded.
- **CORS**: backend allows requests from the frontend's origin (`http://localhost:3000` / `5173`).
- **Response shape**: front-end code and backend responses agree on JSON structure (e.g. `{ data, error }` vs raw arrays).
- **Auth headers** (if any): token storage/retrieval strategy agreed on both sides.

### Backend CORS setup (Express)
```js
// server.js
const cors = require('cors');
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
```

---

## 3. Centralized API Layer (Frontend)

Don't scatter `fetch` calls across components — centralize them so error handling and base URLs live in one place.

```js
// src/api/client.js
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(endpoint, options = {}) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.message || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  get: (endpoint) => request(endpoint),
  post: (endpoint, body) => request(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  put: (endpoint, body) => request(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
};
```

---

## 4. Async Data Fetching + State Management (React)

A reusable hook pattern for loading/error/data state — avoids repeating `useState`/`useEffect` boilerplate in every component.

```js
// src/hooks/useApi.js
import { useState, useEffect, useCallback } from 'react';

export function useApi(fetchFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  return { data, loading, error, refetch: load };
}
```

Usage in a component:

```jsx
// src/components/TaskList.jsx
import { useApi } from '../hooks/useApi';
import { api } from '../api/client';

export default function TaskList() {
  const { data: tasks, loading, error, refetch } = useApi(() => api.get('/tasks'), []);

  if (loading) return <p>Loading tasks...</p>;
  if (error) return <p role="alert">Error: {error} <button onClick={refetch}>Retry</button></p>;

  return (
    <ul>
      {tasks.map((t) => <li key={t.id}>{t.title}</li>)}
    </ul>
  );
}
```

**Why this matters for grading**: this demonstrates asynchronous fetching, proper state management (loading/error/data), and graceful exception handling — three things explicitly called out in the rubric.

---

## 5. Handling Mutations (POST/PUT/DELETE) with Optimistic or Safe Updates

```jsx
async function handleCreate(newTask) {
  try {
    const created = await api.post('/tasks', newTask);
    setTasks((prev) => [...prev, created]);
  } catch (err) {
    alert(`Could not create task: ${err.message}`);
  }
}
```

For anything more complex, consider adding a small state library (React Query / TanStack Query) — it gives you caching, retries, and loading states for free, and is worth mentioning in your README as a "best practice" choice if you use it.

---

## 6. Backend: Consistent Error Responses

Make sure the backend returns errors in a predictable shape so the frontend's `catch` blocks work uniformly.

```js
// middleware/errorHandler.js
function errorHandler(err, req, res, next) {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
  });
}
module.exports = errorHandler;
```

```js
// server.js (last middleware)
app.use(errorHandler);
```

---

## 7. Testing the Integration

- **Manual**: run backend (`npm run dev` in `/backend`) and frontend (`npm run dev` in `/frontend`) side by side, click through every feature, and check the Network tab for status codes.
- **Automated (optional but strengthens grade)**:
  - Backend: `supertest` + `jest` for endpoint tests.
  - Frontend: `React Testing Library` for component tests, mocking `fetch`.
- **Edge cases to test deliberately** (and mention in your "challenges" doc): backend down, slow network (throttle in DevTools), invalid input, empty list states, 404s, 500s.

---

## 8. README Template

Copy this into your submission's `README.md` and fill in the blanks.

```markdown
# Project Name

## Overview
Brief description of what the app does.

## Tech Stack
- Frontend: React (Vite/CRA), [state lib if used]
- Backend: Node.js, Express, [DB if used]

## Project Structure
(paste the tree from Section 1, adjusted to your actual folders)

## Setup Instructions

### Prerequisites
- Node.js >= 18
- npm or yarn

### 1. Clone and install
\`\`\`bash
git clone <repo-or-unzip-here>
cd project-root

cd backend && npm install
cd ../frontend && npm install
\`\`\`

### 2. Environment variables
Copy `.env.example` to `.env` in both `backend/` and `frontend/` and fill in values:
- backend/.env: `PORT=5000`, `DATABASE_URL=...`
- frontend/.env: `VITE_API_URL=http://localhost:5000/api`

### 3. Run the backend
\`\`\`bash
cd backend
npm run dev
\`\`\`
Runs on http://localhost:5000

### 4. Run the frontend
\`\`\`bash
cd frontend
npm run dev
\`\`\`
Runs on http://localhost:5173

### 5. Open the app
Visit http://localhost:5173 in your browser.

## API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/tasks | List all tasks |
| POST | /api/tasks | Create a task |
| PUT | /api/tasks/:id | Update a task |
| DELETE | /api/tasks/:id | Delete a task |

## Integration Notes
- Centralized API client at `frontend/src/api/client.js`
- Loading/error state handled via `useApi` custom hook
- CORS configured to allow `http://localhost:5173`

## Challenges & Solutions
(See CHALLENGES.md or a section below — document real issues you hit: CORS errors, mismatched JSON shapes, race conditions, env variable typos, etc., and how you fixed each.)

## Demo
- Video: `demo/demo-video.mp4` (or link: [Loom/YouTube URL])
- Live deployment (if any): [URL]
```

---

## 9. Documenting Challenges (Section 10 of the assignment)

Keep a running log while you work — it's much easier than reconstructing it later. A simple table works well:

| Challenge | Root Cause | Fix |
|---|---|---|
| Frontend got CORS error on every request | Backend didn't allow the Vite dev origin | Added `cors()` middleware with explicit origin |
| Data showed `undefined` in table | Backend returned `{ data: [...] }`, frontend expected raw array | Standardized response shape, updated `api.get` to unwrap `.data` |
| Form submit felt frozen with no feedback | No loading state during POST | Added `submitting` state + disabled button while in flight |

Even 4-5 rows like this satisfies the "document challenges" requirement well and shows genuine debugging, which graders like to see.

---

## 10. Screen Recording Tips

- Keep it under 3-5 minutes: show (a) starting both servers, (b) a successful GET populating the UI, (c) a POST/PUT/DELETE working live, (d) one error case handled gracefully (e.g., stop the backend and show the UI's error state).
- Free tools: OBS Studio, Loom (gives you a shareable link instantly — easiest for the "link to deployment" option).

---

## 11. Final Packaging Checklist

- [ ] `/frontend` and `/backend` folders both present, each with their own `package.json`
- [ ] `.env.example` files included (never commit real secrets/`.env`)
- [ ] `node_modules` excluded from the zip (`.gitignore` or just delete before zipping)
- [ ] README fully filled in per the template above
- [ ] Demo video file or link included
- [ ] Zip everything: `zip -r submission.zip frontend backend README.md demo`
