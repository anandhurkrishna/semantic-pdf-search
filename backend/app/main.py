import os
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from app.utils import extract_text_from_pdf, split_text, embed_texts, build_faiss_index, search_faiss

app = FastAPI(title="Semantic PDF Search")

# Enable CORS (only needed for APIs, frontend will load directly now)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global storage
pdf_texts = []
faiss_index = None

# Path to your React build
frontend_path = os.path.join(os.path.dirname(__file__), "static", "frontend_dist")

# Mount static files (assets folder)
app.mount("/assets", StaticFiles(directory=os.path.join(frontend_path, "assets")), name="assets")

# Serve index.html for root and fallback
@app.get("/")
async def serve_root():
    return FileResponse(os.path.join(frontend_path, "index.html"))

@app.get("/{full_path:path}")
async def serve_react_app(full_path: str):
    return FileResponse(os.path.join(frontend_path, "index.html"))

# ---------- APIs ----------
@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    global pdf_texts, faiss_index

    os.makedirs("data", exist_ok=True)
    file_path = os.path.join("data", file.filename)

    with open(file_path, "wb") as f:
        f.write(await file.read())

    # Extract and process text
    text = extract_text_from_pdf(file_path)
    chunks = split_text(text)
    embeddings = embed_texts(chunks)

    # Build FAISS index
    faiss_index = build_faiss_index(embeddings)
    pdf_texts = chunks

    return {"message": f"PDF '{file.filename}' uploaded and indexed successfully!", "chunks": len(chunks)}

@app.post("/search")
async def search_pdf(query: str = Form(...)):
    global pdf_texts, faiss_index

    if faiss_index is None:
        return {"error": "No PDF uploaded yet. Please upload a file first."}

    results = search_faiss(query, pdf_texts, faiss_index)
    return {"query": query, "results":results}