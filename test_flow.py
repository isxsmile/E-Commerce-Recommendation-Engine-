import sys
sys.path.append('.')
import engine
import json
import uuid

# 1. Add item
metadata = {
    "title": "Quantum AI Neural Headset",
    "category": "Electronics",
    "brand": "NeuroTech",
    "tags": "ai, premium, neural, headset",
    "price": 999.99
}
engine.insert_new_item(
    item_id="new_super_item",
    text_content="Quantum AI Neural Headset. A brand new revolutionary headset that reads brainwaves. Category: Electronics. Brand: NeuroTech. Tags: ai, premium, neural, headset.",
    metadata=metadata
)

# 2. Onboarding
user_id = "test_" + str(uuid.uuid4())
engine.get_recommendations(user_id=user_id, intent_text="I am looking for revolutionary AI headsets and neural technology", top_k=1)

# 3. Storefront
res = engine.get_recommendations(user_id=user_id, top_k=8)
print("Storefront:", res['ids'])
