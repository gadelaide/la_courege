FROM node:22-slim

RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /usr/src/app

COPY package*.json ./
# On force la réinstallation propre
RUN npm install --omit=dev

COPY . .
RUN mkdir -p uploads/documents db

EXPOSE 3000
CMD ["node", "server.js"]