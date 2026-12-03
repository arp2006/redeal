# ReDeal

A full-stack marketplace application built with **React**, **Node.js**, **Express**, and **PostgreSQL**. ReDeal supports marketplace listings, user accounts, and real-time messaging.

<p align="center">
  <a href="https://redeal-rust.vercel.app/">Live Demo</a> ·
  <a href="https://github.com/arp2006/redeal">Repository</a>
</p>

---

## Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Run Locally](#run-locally)
- [Docker](#docker)
- [CI/CD](#cicd)
- [Environment Variables](#environment-variables)
- [Known Issues](#known-issues)
- [Planned Improvements](#planned-improvements)

---

## Features

- Register, log in, and log out
- JWT-based authentication and protected API routes
- Create, edit, browse, and manage marketplace listings
- Real-time messaging with Socket.io
- User profiles and account settings
- Image uploads through Cloudinary
- Responsive interface built with Tailwind CSS
- Containerized backend and Docker Compose workflow

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| Realtime | Socket.io |
| Media | Cloudinary |
| Email | Resend |
| DevOps & CI/CD | Docker, Docker Compose, Jenkins, GitHub Actions |
| Backend testing | Vitest |

---

## Architecture

```text
Browser
  └── React + Vite frontend
        └── Express REST API
              ├── PostgreSQL
              ├── Cloudinary
              ├── Resend
              └── Socket.io realtime messaging

CI workflows
  ├── GitHub Actions
  │     └── Workflow files in .github/workflows/
  └── Jenkins
        └── Docker-based build agent
              ├── Backend tests
              ├── Frontend lint and build
              ├── Dependency audit
              └── Docker Compose image build
```

Jenkins runs the pipeline defined in [`Jenkinsfile`](./Jenkinsfile). The controller and build agent are separate containers. The custom agent image is published as:

[`arp2006/redeal-jenkins-agent:node20`](https://hub.docker.com/r/arp2006/redeal-jenkins-agent)

---

## Project Structure

```text
redeal/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── emails/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── app.js
│   │   ├── server.js
│   │   └── socket.js
│   ├── Dockerfile
│   ├── package.json
│   └── querries.sql
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── config/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── agent/
│   └── Dockerfile
├── jenkins/
│   ├── compose.yaml
│   ├── casc.yaml
│   └── plugins.txt
├── Jenkinsfile
└── README.md
```

> The `agent/` and `jenkins/` paths describe the CI setup being added. The application currently has a root `docker-compose.yml`; keep that separate from `jenkins/compose.yaml`, which runs the Jenkins controller.

---

## Run Locally

### Prerequisites

- Node.js and npm
- PostgreSQL
- Docker and Docker Compose (for the containerized workflow)

### 1. Clone the repository

```bash
git clone https://github.com/arp2006/redeal.git
cd redeal
```

### 2. Configure the database

Create a PostgreSQL database, then run the schema file:

```bash
psql -U youruser -d yourdb -f backend/querries.sql
```

### 3. Configure backend environment

Create `backend/.env` and provide the required values. See [Environment Variables](#environment-variables).

### 4. Start the backend

```bash
cd backend
npm ci
npm run dev
```

### 5. Start the frontend

In another terminal:

```bash
cd frontend
npm ci
npm run dev
```

The Vite development server is typically available at `http://localhost:5173`. Configure the frontend API URL to point to your local backend.

---

## Docker

Build and start the application services from the repository root using the existing `docker-compose.yml`:

```bash
docker compose up --build -d
```

To inspect service logs:

```bash
docker compose logs -f
```

To stop the services:

```bash
docker compose down
```

The backend API is expected to be available at `http://localhost:3000` when configured with the local port shown in your Compose setup.

---

## CI/CD

ReDeal has CI workflows configured with **GitHub Actions** and **Jenkins**. GitHub Actions workflow definitions are stored in [`.github/workflows/`](./.github/workflows/); Jenkins pipeline configuration is maintained in the [`Jenkinsfile`](./Jenkinsfile) and the Jenkins setup files described below.

### GitHub Actions

GitHub Actions workflows are version-controlled under `.github/workflows/` and can be inspected from the repository's [Actions tab](https://github.com/arp2006/redeal/actions). Check the workflow YAML files for their exact triggers and jobs.

### Jenkins

Jenkins is used to automate validation of changes.

### Pipeline stages

The `Jenkinsfile` defines the CI pipeline. The current workflow includes:

1. **Backend Tests** — install backend dependencies and run the test suite.
2. **Frontend Checks** — install frontend dependencies, run linting, and build the frontend.
3. **Dependency Audit** — run `npm audit` with the configured severity threshold.
4. **Docker Build** — build the application images using Docker Compose.

The pipeline uses a Docker-based Node.js agent. The custom agent image includes Node.js along with Docker CLI and the Compose plugin so the pipeline can run application checks and build container images.

### Jenkins setup files

| File | Responsibility |
|---|---|
| [`Jenkinsfile`](./Jenkinsfile) | Pipeline stages and build steps |
| [`jenkins/compose.yaml`](./jenkins/compose.yaml) | Runs the Jenkins controller |
| [`agent/Dockerfile`](./agent/Dockerfile) | Builds the custom Jenkins build-agent image |
| [`jenkins/casc.yaml`](./jenkins/casc.yaml) | Jenkins Configuration as Code |
| [`jenkins/plugins.txt`](./jenkins/plugins.txt) | Required Jenkins plugins |

Jenkins needs the **Docker Pipeline** plugin (`docker-workflow`) for the `agent { docker { ... } }` syntax. If using `jenkins/casc.yaml`, install the **Configuration as Code** plugin (`configuration-as-code`) as well. Keep plugin installation reproducible through the Jenkins image/plugin installation setup; `plugins.txt` is a list of required plugins, not a substitute for installing them.

### Build-agent image

The custom agent image is published on Docker Hub:

```text
arp2006/redeal-jenkins-agent:node20
```

Build and push it when updating the agent Dockerfile:

```bash
docker build -t arp2006/redeal-jenkins-agent:node20 ./agent
docker push arp2006/redeal-jenkins-agent:node20
```

### Local Jenkins notes

- A local Jenkins instance cannot receive GitHub webhooks from GitHub.com unless it is exposed through a reachable endpoint or tunnel.
- For local development, use Jenkins SCM polling or trigger builds manually until webhook access is configured.
- Jenkins configuration, plugin declarations, the pipeline, and the agent Dockerfile should be version-controlled. Do **not** commit Jenkins home data, credentials, API tokens, or secret environment files.
- Mounting `/var/run/docker.sock` gives Jenkins control over the host Docker daemon. A read-only mount flag does not make the Docker API read-only. Restrict Jenkins access and do not run untrusted pipeline code on this instance.

---

## Environment Variables

Create `backend/.env` locally. Do not commit this file.

```env
PORT=3000
DATABASE_URL=your_postgres_connection_string
JWT_SECRET=your_secret_key

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

RESEND_API_KEY=your_resend_api_key
```

Use real values in your local environment or deployment secret manager. Never put production credentials in the README, source control, or Jenkinsfile.

---

## Known Issues

- Some CSS layouts may break in specific sections
- Mobile mode needs further work
- Dark mode needs further work
- Manage-posts UI may appear for both buying and selling

## Planned Improvements

- Chat notifications
- API rate limiting
- Pagination for listings and chats
- Email verification
- Improved mobile responsiveness
- Elasticsearch integration

## Major Improvements Implemented

- Refactored backend into routes, controllers, and services
- Centralized error handling
- Fixed environment variable loading order
- Implemented real-time chat with Socket.io
- Added welcome email system
- Improved UI consistency and conversation ordering
- Added production deployment setup
- Containerized the application
- Added backend tests and a Jenkins CI pipeline

---

## Notes

- Frontend and backend are maintained separately.
- Authentication state is managed using React Context.
- Protected routes are enforced on both the client and server.
- `temp/` is used for temporary files and uploads.
