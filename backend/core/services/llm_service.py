import requests
import json
import os

OLLAMA_URL     = os.getenv("OLLAMA_URL",     "http://localhost:11434")
OLLAMA_API_KEY = os.getenv("OLLAMA_API_KEY", "")
OLLAMA_MODEL   = os.getenv("OLLAMA_MODEL",   "mistral")


def _ollama_headers() -> dict:
    headers = {"Content-Type": "application/json"}
    if OLLAMA_API_KEY:
        headers["Authorization"] = f"Bearer {OLLAMA_API_KEY}"
    return headers


def _first_available_model(headers: dict) -> str | None:
    try:
        res = requests.get(f"{OLLAMA_URL}/api/tags", headers=headers, timeout=30)
        res.raise_for_status()
        data = res.json() if res.content else {}
        models = data.get("models", []) if isinstance(data, dict) else []
        if models and isinstance(models[0], dict):
            return models[0].get("name")
    except Exception:
        return None
    return None

def generate_content(prompt: str) -> dict:
    headers = _ollama_headers()
    model = OLLAMA_MODEL

    try:
        response = requests.post(
            f"{OLLAMA_URL}/api/generate",
            headers=headers,
            json={
                "model":  model,
                "prompt": prompt,
                "stream": False,
                "format": "json",
            },
            timeout=180  # cloud model may take a bit longer
        )
        response.raise_for_status()
        raw = response.json().get("response", "{}")
        return _normalize_content(raw)

    except requests.exceptions.ConnectionError:
        return _fallback("Cannot connect to Ollama. Make sure Ollama is running: ollama serve")
    except requests.exceptions.Timeout:
        return _fallback("Request timed out. The cloud model may be busy — please try again.")
    except requests.exceptions.HTTPError as e:
        if e.response.status_code == 401:
            return _fallback("Invalid Ollama API key. Check your OLLAMA_API_KEY in .env")
        detail = ""
        try:
            payload = e.response.json()
            detail = payload.get("error", "") if isinstance(payload, dict) else ""
        except Exception:
            detail = e.response.text or ""

        if e.response.status_code == 404:
            lower_detail = detail.lower()
            if "model" in lower_detail and "not found" in lower_detail:
                fallback_model = _first_available_model(headers)
                if fallback_model and fallback_model != model:
                    try:
                        retry = requests.post(
                            f"{OLLAMA_URL}/api/generate",
                            headers=headers,
                            json={
                                "model":  fallback_model,
                                "prompt": prompt,
                                "stream": False,
                                "format": "json",
                            },
                            timeout=180,
                        )
                        retry.raise_for_status()
                        raw = retry.json().get("response", "{}")
                        return _normalize_content(raw)
                    except Exception:
                        pass
                return _fallback(
                    f"Ollama model '{OLLAMA_MODEL}' is not available. Run: ollama pull {OLLAMA_MODEL}"
                )
            return _fallback(
                f"Ollama endpoint not found at {OLLAMA_URL}/api/generate. Check OLLAMA_URL."
            )

        if detail:
            return _fallback(f"HTTP error {e.response.status_code} from Ollama: {detail}")
        return _fallback(f"HTTP error {e.response.status_code} from Ollama.")
    except json.JSONDecodeError:
        return _fallback("Model returned invalid JSON. Try again.")


def _normalize_content(raw: str) -> dict:
    parsed = None
    try:
        parsed = json.loads(raw)
    except Exception:
        parsed = None

    if isinstance(parsed, dict):
        overview = str(parsed.get("overview", "") or "").strip()
        summary = str(parsed.get("summary", "") or "").strip()
        steps = parsed.get("steps") if isinstance(parsed.get("steps"), list) else []
        key_concepts = parsed.get("key_concepts") if isinstance(parsed.get("key_concepts"), list) else []
        flowchart = _normalize_flowchart(parsed.get("flowchart") if isinstance(parsed.get("flowchart"), dict) else {})

        if overview or summary or steps:
            return {
                "overview": overview,
                "steps": steps,
                "flowchart": flowchart,
                "key_concepts": key_concepts,
                "summary": summary,
            }

    # Some small models may not follow strict JSON; keep app usable by shaping plain text.
    text = (raw or "").strip()
    if not text:
        return _fallback("Model returned empty content. Try another prompt or model.")

    concise = text[:800]
    return {
        "overview": concise,
        "steps": [{"step": 1, "title": "Generated response", "description": concise}],
        "flowchart": {"nodes": [{"id": "1", "label": "Input"}, {"id": "2", "label": "Response"}], "edges": [{"from": "1", "to": "2"}]},
        "key_concepts": ["AI", "LLM"],
        "summary": concise[:240],
    }


def _normalize_flowchart(flowchart: dict) -> dict:
    nodes = []
    for i, node in enumerate(flowchart.get("nodes") if isinstance(flowchart.get("nodes"), list) else []):
        if isinstance(node, str):
            nodes.append({"id": f"node-{i+1}", "label": node})
        elif isinstance(node, dict):
            nodes.append({
                "id": str(node.get("id") or f"node-{i+1}"),
                "label": str(node.get("label") or node.get("title") or f"Node {i+1}"),
                "position": node.get("position") if isinstance(node.get("position"), dict) else None,
            })
    edges = []
    for i, edge in enumerate(flowchart.get("edges") if isinstance(flowchart.get("edges"), list) else []):
        if isinstance(edge, str):
            parts = edge.replace(" ", "").split("->")
            if len(parts) == 2:
                edges.append({"from": parts[0], "to": parts[1]})
        elif isinstance(edge, dict):
            edges.append({
                "from": str(edge.get("from") or edge.get("source") or edge.get("from_node") or ""),
                "to": str(edge.get("to") or edge.get("target") or edge.get("to_node") or ""),
                "label": str(edge.get("label") or edge.get("name") or ""),
            })
    return {
        "nodes": [n for n in nodes if n.get("id")],
        "edges": [e for e in edges if e.get("from") and e.get("to")],
    }


def _fallback(reason: str) -> dict:
    return {
        "overview":     f"Content generation failed. Reason: {reason}",
        "steps":        [{"step": 1, "title": "Check setup", "description": reason}],
        "flowchart":    {"nodes": [{"id": "1", "label": "Error"}], "edges": []},
        "key_concepts": ["Setup", "Ollama", "minimax-m2:cloud"],
        "summary":      reason,
    }
