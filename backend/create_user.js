import sqlite3 from 'sqlite3';
import bcrypt from 'bcrypt';
import config from './config/config.js';

const db = new sqlite3.Database(config.dbPath);

// Paramètres depuis la ligne de commande
const username = process.argv[2] || 'gabriel';
const firstName = process.argv[3] || 'Gabriel';
const lastName = process.argv[4] || 'Adelaide';
const plainPassword = process.argv[5] || 'password123';

// Nombre de rounds (10 est un bon compromis dev/prod)
const saltRounds = 10;

// Hash du mot de passe
bcrypt.hash(plainPassword, saltRounds, (err, hash) => {
    if (err) return console.error('Erreur hash:', err);

    db.run(
        'INSERT INTO users (first_name, last_name, pseudo, password, role) VALUES (?, ?, ?, ?, ?)',
        [firstName, lastName, username, hash, 'admin'],
        function (err) {
            if (err) console.error('Erreur création utilisateur:', err);
            else console.log('Utilisateur créé avec ID:', this.lastID);
            db.close();
        }
    );
});
