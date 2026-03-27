import sys
sys.path.append('.')
import engine
import uuid

user_id = "test_" + str(uuid.uuid4())
# cold start
engine.get_recommendations(user_id=user_id, intent_text="gaming", top_k=5)

# get items
items = engine.col.get(limit=2)
item_id = items['ids'][0]

print("Trying interaction...")
res = engine.record_interaction(user_id, item_id)
print("Result:", res)
