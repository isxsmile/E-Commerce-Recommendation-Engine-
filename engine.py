import os
import json
from sentence_transformers import SentenceTransformer
import db
import database
import models
import numpy as np
from sqlalchemy.orm import Session

model = SentenceTransformer('all-MiniLM-L6-v2')
col = db.get_product_collection()

def get_recommendations(db_session: Session, user_id: str, intent_text: str = None, top_k: int = 5):
    user = db_session.query(models.User).filter(models.User.id == user_id).first()
    query_vector = user.intent_vector if user else None
    
    if not query_vector and intent_text:
        query_vector = model.encode([intent_text])[0].tolist()
        if user:
            user.intent_vector = query_vector
            db_session.commit()
            
    if user and getattr(user, 'sync_session_id', None):
        peers = db_session.query(models.User).filter(models.User.sync_session_id == user.sync_session_id).all()
        valid_vectors = [np.array(p.intent_vector) for p in peers if p.intent_vector]
        if valid_vectors:
            avg_vector = np.mean(valid_vectors, axis=0)
            avg_vector = avg_vector / np.linalg.norm(avg_vector)
            query_vector = avg_vector.tolist()
            
    if not query_vector:
        results = col.get(limit=top_k)
        return {"items": results["metadatas"], "ids": results["ids"], "distances": [0.0]*len(results["ids"])}
        
    search_res = col.query(
        query_embeddings=[query_vector],
        n_results=top_k
    )
    return {
        "items": search_res["metadatas"][0] if search_res["metadatas"] else [],
        "ids": search_res["ids"][0] if search_res["ids"] else [],
        "distances": search_res["distances"][0] if search_res["distances"] else []
    }

def record_interaction(db_session: Session, user_id: str, item_id: str, interaction_type: str = "click"):
    interaction = models.Interaction(user_id=user_id, item_id=item_id, interaction_type=interaction_type)
    db_session.add(interaction)
    db_session.commit()
    
    user = db_session.query(models.User).filter(models.User.id == user_id).first()
    if not user or not user.intent_vector:
        return {"status": "error", "message": "User has no initialized intent vector"}
        
    current_vector = user.intent_vector
    
    item_res = col.get(ids=[item_id], include=["embeddings"])
    if item_res.get("embeddings") is None or len(item_res["embeddings"]) == 0:
        return {"status": "error", "message": "Item not found in vector space"}
        
    target_vector = np.array(item_res["embeddings"][0])
    current_arr = np.array(current_vector)
    
    new_vector = (0.3 * current_arr) + (0.7 * target_vector)
    new_vector = new_vector / np.linalg.norm(new_vector)
    
    user.intent_vector = new_vector.tolist()
    db_session.commit()
    
    return {"status": "success", "sync_session_id": getattr(user, 'sync_session_id', None)}

def insert_new_item(item_id: str, text_content: str, metadata: dict):
    embedding = model.encode([text_content])[0].tolist()
    col.upsert(
        ids=[item_id],
        embeddings=[embedding],
        metadatas=[metadata]
    )

def process_chat(db_session: Session, user_id: str, message: str):
    user = db_session.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        return {"response": "User not found", "status": "error"}
    
    current_vector = user.intent_vector
    chat_embedding = model.encode([message])[0]
    chat_arr = np.array(chat_embedding)
    
    if current_vector:
        current_arr = np.array(current_vector)
        # Shift vector heavily towards the chat intent
        new_vector = (0.5 * current_arr) + (0.5 * chat_arr)
        new_vector = new_vector / np.linalg.norm(new_vector)
        user.intent_vector = new_vector.tolist()
    else:
        chat_arr = chat_arr / np.linalg.norm(chat_arr)
        user.intent_vector = chat_arr.tolist()
        
    db_session.commit()
    return {"response": f"I've dynamically reshaped your semantic vector! The Storefront is now updating towards: '{message}'.", "status": "success", "sync_session_id": getattr(user, 'sync_session_id', None)}
