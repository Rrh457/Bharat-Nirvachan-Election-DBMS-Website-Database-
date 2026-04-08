import sqlite3
import os

DB_PATH = 'election_v3.db'

def init_db():
    try:
        # Remove existing db to start fresh with new schema and mock data
        if os.path.exists(DB_PATH):
            os.remove(DB_PATH)
            print(f"Removed existing {DB_PATH}")

        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        with open('schema.sql', 'r', encoding='utf-8') as f:
            sql = f.read()
            # SQLite executescript allows multiple statements
            cursor.executescript(sql)
            
        conn.commit()
        cursor.close()
        conn.close()
        print("Database initialized successfully with mock data.")
    except Exception as e:
        print(f"Error initializing database: {e}")

if __name__ == "__main__":
    init_db()

