from sqlalchemy import create_engine, event
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

SQLALCHEMY_DATABASE_URL = "postgresql://grou_user:grou_password@db/grou_db"

engine = create_engine(SQLALCHEMY_DATABASE_URL)

# --- BAGIAN BARU: FUNGSI UNTUK MENGAKTIFKAN EXTENSION ---
@event.listens_for(engine, "connect")
def on_connect(dbapi_connection, connection_record):
    cursor = dbapi_connection.cursor()
    try:
        cursor.execute("CREATE EXTENSION IF NOT EXISTS vector;")
        dbapi_connection.commit()
    finally:
        cursor.close()
# ----------------------------------------------------

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()