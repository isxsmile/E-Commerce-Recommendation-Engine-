import json
import os
from sentence_transformers import SentenceTransformer
from db import get_product_collection, init_sqlite

def main():
    # Initialize DBs
    init_sqlite()
    
    # Load products
    data_path = os.path.join(os.path.dirname(__file__), "data", "products.json")
    with open(data_path, "r") as f:
        products = json.load(f)
    
    # Load embedder
    print("Loading sentence-transformer model (all-MiniLM-L6-v2)...")
    model = SentenceTransformer('all-MiniLM-L6-v2')
    
    documents = []
    metadatas = []
    ids = []
    
    for prod in products:
        text_to_embed = f"{prod['title']}. {prod['description']} Category: {prod['category']}. Brand: {prod['brand']}."
        if prod.get('metadata_tags'):
            text_to_embed += f" Tags: {', '.join(prod['metadata_tags'])}."
            
        documents.append(text_to_embed)
        
        metadata = {
            "title": prod["title"],
            "category": prod["category"],
            "brand": prod["brand"],
            "price": float(prod["price"]),
            "tags": ", ".join(prod.get("metadata_tags", []))
        }
        metadatas.append(metadata)
        ids.append(prod["item_id"])
    
    print(f"Computing embeddings for {len(documents)} products...")
    embeddings = model.encode(documents, show_progress_bar=True).tolist()
    
    collection = get_product_collection()
    
    existing = collection.get()
    if existing['ids']:
        print(f"Deleting {len(existing['ids'])} existing items from ChromaDB")
        collection.delete(ids=existing['ids'])
    
    print("Ingesting into ChromaDB...")
    collection.add(
        ids=ids,
        embeddings=embeddings,
        metadatas=metadatas,
        documents=documents
    )
    
    print("Ingestion complete!")
    print(f"Total items in DB: {collection.count()}")

if __name__ == "__main__":
    main()
