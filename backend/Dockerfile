FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

# Menyalin semua file proyek, termasuk folder 'app' dan lainnya
COPY . .

# Menyalin model yang sudah Anda unduh secara manual
COPY ./models /app/models

EXPOSE 8000

# Menjalankan sebagai root untuk menghindari masalah permission dan path
CMD ["/usr/local/bin/uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]