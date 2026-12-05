import argparse
import hashlib
from pathlib import Path
from uuid import NAMESPACE_URL, uuid5

from fastembed import SparseTextEmbedding, TextEmbedding
from qdrant_client import QdrantClient, models

COLLECTION = "tutorial_docs"
DENSE_MODEL = "BAAI/bge-small-en-v1.5"
SPARSE_MODEL = "Qdrant/bm25"

def chunks(text: str, size: int = 1200, overlap: int = 150):
    text = "\n".join(line.strip() for line in text.splitlines() if line.strip())
    start = 0
    while start < len(text):
        end = min(len(text), start + size)
        chunk = text[start:end].strip()
        if chunk:
            yield chunk
        if end == len(text):
            break
        start = end - overlap

def main():
    parser = argparse.ArgumentParser(description="Index UTF-8 Markdown/text files into Qdrant hybrid vectors")
    parser.add_argument("directory", type=Path)
    parser.add_argument("--collection", default=COLLECTION)
    parser.add_argument("--qdrant-url", default="http://qdrant:6333")
    args = parser.parse_args()

    documents = []
    for path in sorted(args.directory.rglob("*")):
        if path.is_file() and path.suffix.lower() in {".txt", ".md"}:
            for index, chunk in enumerate(chunks(path.read_text(encoding="utf-8"))):
                documents.append((path.as_posix(), index, chunk))
    if not documents:
        raise SystemExit("No .txt or .md documents found")

    dense_model = TextEmbedding(model_name=DENSE_MODEL)
    sparse_model = SparseTextEmbedding(model_name=SPARSE_MODEL)
    dense_vectors = list(dense_model.embed([item[2] for item in documents]))
    sparse_vectors = list(sparse_model.embed([item[2] for item in documents]))

    client = QdrantClient(url=args.qdrant_url)
    if not client.collection_exists(args.collection):
        client.create_collection(
            collection_name=args.collection,
            vectors_config={
                "dense": models.VectorParams(size=len(dense_vectors[0]), distance=models.Distance.COSINE)
            },
            sparse_vectors_config={
                "sparse": models.SparseVectorParams(index=models.SparseIndexParams(on_disk=False))
            },
        )

    points = []
    for (source, index, text), dense, sparse in zip(documents, dense_vectors, sparse_vectors):
        stable = uuid5(NAMESPACE_URL, f"{source}:{index}:{hashlib.sha256(text.encode()).hexdigest()}")
        points.append(models.PointStruct(
            id=str(stable),
            vector={
                "dense": dense.tolist(),
                "sparse": models.SparseVector(indices=sparse.indices.tolist(), values=sparse.values.tolist()),
            },
            payload={"source": source, "chunk": index, "text": text},
        ))
    client.upsert(collection_name=args.collection, points=points, wait=True)
    print(f"Indexed {len(points)} chunks into {args.collection}")

if __name__ == "__main__":
    main()
