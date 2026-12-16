# Scriptguard: Parallel AI Content Safety Analyzer

A web application that scores any script or post for toxicity, copyright risk, and cultural sensitivity in a single pass. The three checks run in parallel on the same text, so the total wait is roughly the time of the slowest check rather than the sum of all three.

**Live demo:** https://parallelworkflow.onrender.com/

---

## Table of Contents

- [Overview](#overview)
- [The Problem](#the-problem)
- [Key Features](#key-features)
- [The Three Checks](#the-three-checks)
- [Architecture](#architecture)
- [Why Parallel Execution](#why-parallel-execution)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [API Reference](#api-reference)
- [How It Works](#how-it-works)
- [Design Decisions](#design-decisions)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)

---

## Overview

Before a script or post is published, it needs to be safe on several fronts at once. Scriptguard lets a user paste any text and receive three safety scores together: toxicity, copyright risk, and cultural sensitivity. The checks are independent of one another, so they are dispatched concurrently and their results are merged into one response.

## The Problem

Reviewing content for safety is usually done one concern at a time, which is slow, and it is easy to skip a check under deadline pressure. Running independent checks sequentially also wastes time: each one waits for the previous one to finish even though none of them needs its output.

## How This Project Addresses It

- **One submission, three scores:** a single paste produces a complete safety picture.
- **Concurrent execution:** independent checks run at the same time, reducing total latency.
- **Focused checks:** each check has one job, which keeps its output consistent and easy to tune.
- **Easy to extend:** a new check can be added without touching the existing ones.

---

## Key Features

- **Three safety scores in one pass:** toxicity, copyright risk, and cultural sensitivity.
- **Parallel execution:** the checks run concurrently on the same input.
- **Sample script:** a one-click sample lets users try the analyzer immediately.
- **Live character count:** the input area shows the length of the text as the user types.
- **Custom web interface:** built with HTML, CSS, and JavaScript, with no frontend build step.
- **Cloud-ready:** deployed on Render as a Python web service.

---

## The Three Checks

| Check | What it looks for | Output |
|---|---|---|
| Toxicity | Harmful, abusive, or offensive language | Toxicity score |
| Copyright risk | Content that may raise copyright concerns | Copyright risk score |
| Cultural sensitivity | Wording that could be inappropriate or insensitive for specific audiences | Cultural sensitivity score |

> Check definitions and prompts live in `analyzer.py`. If you add, remove, or rename a check, update this table to match.

---

## Architecture

```mermaid
flowchart TD
    A[Web UI<br/>Script input, Run analysis] -->|Script text| B[Server<br/>server.py]
    B --> C[Parallel dispatcher<br/>analyzer.py]
    C --> D[Toxicity agent]
    C --> E[Copyright agent]
    C --> F[Cultural sensitivity agent]
    D --> G[Result aggregator]
    E --> G
    F --> G
    G --> B
    B -->|Three scores| A
```

Text version:

```
Script text (Web UI)
        |
        v
  Server (server.py)
        |
        v
  Parallel dispatcher (analyzer.py)
        |
        |--> Toxicity check              ---.
        |--> Copyright risk check        ----|--> run at the same time
        '--> Cultural sensitivity check  ---'
        |
        v
  Result aggregator -> three scores shown in the UI
```

### Layers

| Layer | Component | Responsibility |
|---|---|---|
| Client | `static/` | Collects the script, triggers analysis, displays the three scores |
| Server | `server.py` | Serves the UI, exposes the analyze endpoint, returns results |
| Analysis | `analyzer.py` | Dispatches the three checks concurrently and merges their results |
| AI | [Your LLM provider] | Performs each safety check |

---

## Why Parallel Execution

The three checks do not depend on each other's output, which makes them ideal for concurrency.

| Approach | Total time |
|---|---|
| Sequential | Check 1 + Check 2 + Check 3 |
| Parallel | Roughly the slowest single check |

Because each check typically involves a network call to a model, running them concurrently gives a noticeable reduction in wait time without changing the quality of any individual result.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Language | Python 3.10+ |
| Backend | [Add your framework, e.g. Flask or FastAPI] |
| Concurrency | [Add your approach, e.g. ThreadPoolExecutor or asyncio] |
| AI / LLM | [Add your provider and model, e.g. Groq, OpenAI, or Gemini] |
| Frontend | HTML, CSS, JavaScript |
| Hosting | Render |

---

## Project Structure

```
ParallelWorkflow/
├── server.py           # Web server and API routes
├── analyzer.py         # Parallel safety checks and result aggregation
├── static/             # Frontend (HTML, CSS, JavaScript, assets)
├── requirements.txt    # Python dependencies
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

- Python 3.10 or higher
- `pip` and `venv`
- An API key for your LLM provider

## Configuration

| Variable | Required | Description |
|---|---|---|
| `[YOUR_API_KEY_NAME]` | Yes | API key for the LLM provider |

`.env` should be listed in `.gitignore` so secrets are not committed. For deployment, set these as environment variables in your hosting dashboard instead of using a file.

---

## API Reference

### `POST /[your-endpoint]`

Runs the three safety checks in parallel on the submitted text.

**Request**

```json
{
  "text": "Your script or post here"
}
```

**Success response** (`200 OK`)

```json
{
  "toxicity": 0,
  "copyright_risk": 0,
  "cultural_sensitivity": 0
}
```

**Example with curl**

```bash
curl -X POST http://127.0.0.1:5000/[your-endpoint] \
  -H "Content-Type: application/json" \
  -d '{"text": "your script here"}'
```

> The route name, field names, and score scale above are placeholders. Update them to match `server.py` and `analyzer.py`.

---

## How It Works

1. The user pastes a script or post into the web interface, or loads the sample script.
2. Clicking Run analysis sends the text to the server.
3. The server passes the text to the analyzer.
4. The analyzer dispatches the toxicity, copyright, and cultural sensitivity checks at the same time.
5. Each check evaluates the same text independently and returns its score.
6. The aggregator combines the three scores into one response.
7. The UI displays all three scores together.

---

## Design Decisions

- **Why parallel?** The checks are independent, so running them concurrently reduces latency without affecting accuracy.
- **Why separate checks instead of one prompt?** Focused checks are easier to tune, debug, and extend than one prompt that tries to judge everything.
- **Why a separate analyzer module?** Keeping the parallel logic in `analyzer.py` separates analysis from the web layer, so checks can change without touching the server.
- **Why a plain frontend?** A static HTML, CSS, and JavaScript interface keeps the project lightweight, with no build tooling.

---

## Deployment

The app is deployed on [Render](https://render.com) as a Python web service.

| Setting | Value |
|---|---|
| Build command | `pip install -r requirements.txt` |
| Start command | [Your start command, e.g. `gunicorn server:app` or `uvicorn server:app --host 0.0.0.0 --port $PORT`] |
| Environment variables | Add your API key in the Render dashboard |

On free hosting tiers, the first request after a period of inactivity can be slow while the service wakes up.

---

## Troubleshooting

| Problem | Likely cause | Fix |
|---|---|---|
| Authentication or 401 errors | Missing or invalid API key | Check the key name and value in `.env` or the hosting dashboard |
| Rate limit errors | Three simultaneous model calls per request | Add retry logic or lower the request rate |
| Module not found | Dependencies not installed | Activate the virtual environment and run `pip install -r requirements.txt` |
| Slow first load on Render | Free-tier service was asleep | Wait for the service to wake up, then retry |
| Scores look inconsistent | Check prompts need tuning | Refine the prompts in `analyzer.py` |

---

## Roadmap

- [ ] Highlight the specific passages that triggered each score
- [ ] Explanations and suggested rewrites for flagged content
- [ ] Configurable thresholds and audience settings
- [ ] Additional checks, such as misinformation or brand safety
- [ ] Batch analysis of multiple scripts
- [ ] Automated tests for the analyzer and API

---

## Contributing

Contributions, issues, and feature requests are welcome.

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a pull request

---

## License

This project is licensed under the MIT License.

---

## Author

**Harshith Viswanath**

- GitHub: [@HarshithViswanath](https://github.com/HarshithViswanath)
- LinkedIn: [https://www.linkedin.com/in/harshith-v-2a81032b3](https://www.linkedin.com/in/harshith-v-2a81032b3)