try:
    import chromadb
    from sentence_transformers import SentenceTransformer
    _chromadb_available = True
except ImportError:
    _chromadb_available = False
    chromadb = None
    SentenceTransformer = None

_client     = None
_model      = None
_collection = None

def _get_collection():
    global _client, _model, _collection
    if not _chromadb_available:
        raise Exception("chromadb not available")
    if _collection is None:
        _client     = chromadb.Client()
        _model      = SentenceTransformer("all-MiniLM-L6-v2")
        _collection = _client.get_or_create_collection("content_embeddings")
    return _collection, _model

def store_embedding(doc_id: str, text: str, metadata: dict):
    try:
        col, model = _get_collection()
        embedding  = model.encode(text).tolist()
        col.add(ids=[doc_id], embeddings=[embedding], documents=[text], metadatas=[metadata])
    except Exception:
        pass

def search_similar(query: str, top_k: int = 3) -> list:
    try:
        col, model = _get_collection()
        q_emb      = model.encode(query).tolist()
        results    = col.query(query_embeddings=[q_emb], n_results=top_k)
        return results["documents"][0] if results.get("documents") else []
    except Exception:
        return []
