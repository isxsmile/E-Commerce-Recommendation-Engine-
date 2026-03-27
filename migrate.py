import sqlite3
import os

DB_PATH = "data/app_v2.db"
if os.path.exists(DB_PATH):
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.execute("ALTER TABLE users ADD COLUMN sync_session_id VARCHAR;")
        conn.commit()
        print("Successfully added sync_session_id to users.")
    except Exception as e:
        print("Column might already exist or error:", e)
    finally:
        conn.close()
