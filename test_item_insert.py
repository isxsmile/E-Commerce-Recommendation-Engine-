import sys
sys.path.append('.')
import engine
import json

metadata = {
    "title": "Quantum AI Neural Headset",
    "category": "Electronics",
    "brand": "NeuroTech",
    "tags": "ai, premium, neural, headset",
    "price": 999.99
}

print("Inserting item...")
res = engine.insert_new_item(
    item_id="new_super_item",
    text_content="Quantum AI Neural Headset. A brand new revolutionary headset that reads brainwaves. Category: Electronics. Brand: NeuroTech. Tags: ai, premium, neural, headset.",
    metadata=metadata
)
print("Insert result:", res)

# Querying this exact text
print("Querying for new item...")
q = engine.model.encode(["I am looking for revolutionary AI headsets and neural technology"])[0].tolist()
search_res = engine.col.query(query_embeddings=[q], n_results=5)
print("Search Results:", json.dumps(search_res['ids'], indent=2))
