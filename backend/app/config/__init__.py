import os

try:
    # En tu PC: lee el archivo local
    from .local_settings import DATABASE_URL
except ImportError:
    # En Render: no existe ese archivo, usa la variable de entorno
    DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError("Falta DATABASE_URL (local_settings.py o variable de entorno)")