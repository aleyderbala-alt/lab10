# CSE343 Web Development — Lab 10

This standalone Express + MongoDB backend implements the six required Lab 10 tasks. The bonus React frontend is included in the client/ directory.

## 1. Setup and local test

Install Node.js 22, Git, and Docker Desktop. Start Docker Desktop and wait until its engine is running. Open this `lab10` folder in VS Code, then open the terminal.

```bash
npm ci
npm test
docker --version
```

The health test should pass. The project includes the Docker and Compose files, so you do not need to run `docker init`.

## 2. Dockerize the backend (Task 1)

```bash
docker build -t lab10-backend .
docker run --rm --name lab10-api -p 5000:5000 lab10-backend
```

Leave the container running and open http://localhost:5000/api/health in Chrome. Expected JSON: `{"status":"ok"}`.

Optional evidence: show the browser and, in a second terminal, run `docker ps`.

Press Ctrl+C in the first terminal to stop the container (or run `docker stop lab10-api` in the second terminal). Stop it before running Compose so port 5000 is free.

## 3. Docker Compose with MongoDB (Tasks 2 and 3)

```bash
docker compose up --build
```

Open http://localhost:5000/api/db. Expected JSON: `{"database":"MongoDB","status":"connected"}`.
Open http://localhost:5000/api/todos; the first result should be an empty array.

Optional demonstration from Git Bash (while Compose runs):

```bash
curl -X POST http://localhost:5000/api/todos -H "Content-Type: application/json" -d '{"title":"Finish Lab 10"}'
curl http://localhost:5000/api/todos
docker compose ps
```

The app reads PORT and MONGO_URI from the environment. Compose provides both values. The MongoDB service name is `mongo`, and the named volume preserves data. Do not commit a real .env file or database credentials.

To stop Compose, press Ctrl+C and run `docker compose down`. Do not add `-v` if you want to retain the database.

## 4. Push to GitHub

Create an empty repository named lab10 without a README, license or gitignore. Open Git Bash in this project directory.

```bash
git init
git add .
git commit -m "Complete Lab 10 backend and CI"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/lab10.git
git push -u origin main
```

Replace YOUR_USERNAME with your GitHub username. Sign in via the Git credential prompt if needed. Keep the `.github/workflows/ci.yml` file; it is required for Actions.

Open the repository's Actions tab and wait for the initial CI result. The workflow installs dependencies, runs the health test, and builds the Docker image.

## 5. Railway (Task 4)

1. Log into https://railway.com with GitHub and click New Project > Deploy from GitHub repo.
2. Authorize Railway for lab10 and select the repository. The Dockerfile is at the repository root, so leave Root Directory at the default.
3. Add a MongoDB database service: + New > Database > MongoDB.
4. Open the backend service's Variables tab. Add a variable named MONGO_URI, with value `${{MongoDB.MONGO_URL}}`. If the database service has another name, select its MONGO_URL reference instead.
5. Deploy the updated configuration. Check deploy logs for "MongoDB connected" and "Server running on port ...".
6. Backend > Settings > Networking (Public Networking) > Generate Domain. If asked for the target port, select the application port (5000 if PORT is not set).
7. Open https://YOUR-DOMAIN.up.railway.app/api/health and /api/db. Verify status ok and database connected. Save the real public Railway URL for the report.

Railway's hosting may depend on your account's available plan/credits. Its dashboard wording may vary.

## 6. Wait for CI (Task 5)

In Railway, open backend > Settings and enable Wait for CI. Ensure the service is connected to the main branch and the workflow has already run on it.

Capture the green successful GitHub Actions run after all steps finish. The lab requires one green run screenshot and one red run screenshot.

## 7. Deliberately fail CI, then repair it (Task 6)

In app.test.js, temporarily replace:

```js
expect(res.statusCode).toBe(200);
```

with:

```js
expect(res.statusCode).toBe(201);
```

Do NOT change app.js. This intentionally makes only the test fail.

```bash
npm test
git add app.test.js
git commit -m "Intentionally fail CI test for Lab 10"
git push
```

Wait for a red run in GitHub's Actions tab. Screenshot the failed run, including the npm test failure. In Railway, check that the failed commit is not deployed (skipped/blocked) and the prior successful service stays live. Screenshot that if useful.

Now restore 200, save the file, and run:

```bash
npm test
git add app.test.js
git commit -m "Fix health test"
git push
```

Wait for the green run and the successful Railway deployment. The final repository must contain the correct test, not the intentionally failing one.

## Report checklist

Required by the lab sheet:
- [ ] Actual public Railway URL
- [ ] Screenshot of a successful (green) GitHub Actions run
- [ ] Screenshot of a failed (red) GitHub Actions run

Useful additional evidence:
- [ ] Docker running and localhost health endpoint
- [ ] Docker Compose services and connected MongoDB endpoint
- [ ] Railway's active deployment and public URL
- [ ] Wait for CI enabled and the failed deployment being skipped

On Windows press Win + Shift + S to capture each screenshot. Do not expose credentials or Railway variable values in screenshots.


## Bonus: Run the React frontend locally

Start the backend and database with Docker Compose from repository root:

```bash
docker compose up --build
```

In a second terminal:

```bash
cd client
npm ci
npm run dev
```

Open http://localhost:5173. The page shows the live backend and MongoDB connection.
You can create a task, reload the page and confirm its data is persisted.

## Bonus: Deploy React as a separate Railway service

1. In the existing Railway project, add a second GitHub service from this same repository.
2. Set the frontend service Root Directory to `/client`. Railway builds client/Dockerfile.
3. Under frontend Variables, set VITE_API_URL to the real public URL of the backend (without /api/health or a trailing slash).
4. Generate a public domain for the frontend service. Railway will inject PORT; its nginx container defaults to 8080.
5. Under the **backend** service Variables set CLIENT_URL to the frontend's complete public HTTPS origin (no trailing slash).
6. Deploy both service configurations. Open the frontend domain and verify both connection indicators. Add a sample non-sensitive task to confirm MongoDB persistence.
7. Capture the frontend and the two separate services for the bonus evidence.
