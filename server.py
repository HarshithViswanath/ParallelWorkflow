"""Web server for the content safety analyzer.
Save your LangGraph file as analyzer.py (see the note about the __main__ guard).
Run:  uvicorn server:app      then open http://127.0.0.1:8000
"""
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from analyzer import app as graph  # your compiled graph

app = FastAPI()
KEYS = ["toxicity_level", "copyright_risk", "cultural_insensitivity"]


class Body(BaseModel):
    text: str


@app.post("/api/analyze")
def analyze(body: Body):
    text = body.text.strip()
    if not text:
        raise HTTPException(400, "Paste some text to analyze.")
    try:
        state = graph.invoke({"raw_text": text, "safety_scores": {}})
    except Exception as e:  # missing GROQ_API_KEY, network, rate limit
        raise HTTPException(500, str(e))
    s = state.get("safety_scores", {})
    return {k: max(0, min(100, int(s.get(k, 0)))) for k in KEYS}


app.mount("/", StaticFiles(directory="static", html=True), name="static")