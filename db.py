import sqlite3
import chromadb
from chromadb.config import Settings
import json
import os

# Paths
DB_DIR = os.path.dirname(os.path.abspath(__file__))
SQLITE_DB_PATH = os.path.join(DB_DIR, "data", "app.db")
CHROMA_DB_PATH = os.path.join(DB_DIR, "data", "chroma")

def init_sqlite():
    os.makedirs(os.path.dirname(SQLITE_DB_PATH), exist_ok=True)
    conn = sqlite3.connect(SQLITE_DB_PATH)
    cursor = conn.cursor()
    # Users table: store cold-start intent as a json string or directly query vector
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            user_id TEXT PRIMARY KEY,
            intent_vector JSON,
            preferences JSON
        )
    ''')
    # Interactions table: store clicks
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS interactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT,
            item_id TEXT,
            interaction_type TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.commit()
    conn.close()

def get_sqlite_conn():
    return sqlite3.connect(SQLITE_DB_PATH)

def get_chroma_client():
    client = chromadb.PersistentClient(path=CHROMA_DB_PATH)
    return client

def get_product_collection():
    client = get_chroma_client()
    return client.get_or_create_collection(
        name="products",
        metadata={"hnsw:space": "cosine"}
    )
    
if __name__ == "__main__":
    init_sqlite()
    print("Databases initialized.")
