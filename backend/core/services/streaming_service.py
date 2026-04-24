import requests
import json
import os

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")

def stream_content(prompt: str):
    """
    Generator that yields token-by-token from Ollama.
    Used with Django StreamingHttpResponse for real-time output.
    """
    try:
        with requests.post(
            f"{OLLAMA_URL}/api/generate",
            json={
                "model":  "mistral",
                "prompt": prompt,
                "stream": True,
                "format": "json"
            },
            stream=True,
            timeout=120
        ) as response:
            response.raise_for_status()
            full_text = ""
            for line in response.iter_lines():
                if line:
                    chunk = json.loads(line)
                    token = chunk.get("response", "")
                    full_text += token
                    # Send each token as an SSE event
                    yield f"data: {json.dumps({'token': token, 'done': chunk.get('done', False)})}\n\n"
                    if chunk.get("done"):
                        # Try to parse the complete JSON and send structured data
                        try:
                            structured = json.loads(full_text)
                            yield f"data: {json.dumps({'structured': structured, 'done': True})}\n\n"
                        except json.JSONDecodeError:
                            yield f"data: {json.dumps({'error': 'Parse error', 'done': True})}\n\n"
                        break
    except requests.exceptions.ConnectionError:
        yield f"data: {json.dumps({'error': 'Ollama not running. Run: ollama serve', 'done': True})}\n\n"
    except Exception as e:
        yield f"data: {json.dumps({'error': str(e), 'done': True})}\n\n"
