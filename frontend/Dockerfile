# Memulai dari image resmi Node.js
FROM node:18-alpine

# Menetapkan direktori kerja
WORKDIR /app

# Menyalin package.json dan package-lock.json
COPY package*.json ./

# Menginstal semua dependensi
RUN npm install

# Menyalin sisa kode aplikasi kita
COPY . .

# Memberitahu Docker port mana yang akan digunakan
EXPOSE 3000

# Perintah untuk menjalankan server dalam MODE DEVELOPMENT
CMD ["npm", "run", "dev"]