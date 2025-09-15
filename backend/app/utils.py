# app/utils.py

import os
import faiss
import numpy as np
import fitz  # PyMuPDF
from sentence_transformers import SentenceTransformer

# Stronger semantic model
MODEL_NAME = "all-mpnet-base-v2"
model = SentenceTransformer(MODEL_NAME)


# Function to extract text from PDF
def extract_text_from_pdf(file_path: str) -> str:
    text = ""
    doc = fitz.open(file_path)
    for page in doc:
        text += page.get_text("text") or ""
    doc.close()
    return text.strip()


# Function to split text into chunks
def split_text(text: str, chunk_size: int = 300, overlap: int = 50) -> list:
    """
    Splits text into overlapping chunks for better semantic matching.
    """
    words = text.split()
    chunks = []
    for i in range(0, len(words), chunk_size - overlap):
        chunk = " ".join(words[i:i + chunk_size])
        chunks.append(chunk)
    return chunks


# Function to create embeddings
def embed_texts(texts: list) -> np.ndarray:
    embeddings = model.encode(texts, convert_to_numpy=True, normalize_embeddings=True)
    return embeddings


# Function to build FAISS index
def build_faiss_index(embeddings: np.ndarray):
    dim = embeddings.shape[1]
    index = faiss.IndexFlatIP(dim)  # Cosine similarity
    index.add(embeddings)
    return index


# Function to search in FAISS index (returns only clean texts)
def search_faiss(query: str, texts: list, index, top_k: int = 5):
    query_vec = model.encode([query], convert_to_numpy=True, normalize_embeddings=True)
    scores, indices = index.search(query_vec, top_k)

    results = []
    for idx in indices[0]:
        if idx < len(texts):
            snippet = texts[idx].strip()
            # Shorten long chunks for readability
            if len(snippet) > 400:
                snippet = snippet[:400] + "..."
            results.append({"text": snippet})
    return results