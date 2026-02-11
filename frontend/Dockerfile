# Étape 1 : Construction - On passe en Node 22
FROM node:22-alpine AS build

WORKDIR /app

# Installation des dépendances
COPY package*.json ./
RUN npm install

# Copie du code et export web
COPY . .
RUN npx expo export --platform web

# Étape 2 : Serveur de production (Nginx)
FROM nginx:stable-alpine
# Expo exporte par défaut dans le dossier "dist"
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]