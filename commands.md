## démarrer l'appli
npx expo start --clear

## créer le fichier base de données (à la racine)
sqlite3 backend/db/database.sqlite < database/schema.sql
