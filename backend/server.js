import 'dotenv/config';
import http from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import { createMessage, deleteMessage } from './controllers/messages.controller.js';
import config from './config/config.js';
import { startDailyReminders } from './cron/dailyReminders.js';
import cors from 'cors';

const PORT = config.port;
app.use(cors());
const server = http.createServer(app);

// Start Cron Jobs
startDailyReminders();

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    console.log('Utilisateur connecté:', socket.id);

    socket.on('send_message', async (data) => {
        try {
            // Sauvegarder en DB
            const newMessage = await createMessage(data);
            // Envoyer à tout le monde (y compris l'expéditeur pour confirmation ou juste aux autres)
            // Ici on envoie à tout le monde pour que tout soit synchronisé avec les données DB (id, created_at)
            io.emit('receive_message', newMessage);
        } catch (error) {
            console.error('Erreur lors de l\'envoi du message:', error);
            socket.emit('error_message', { message: 'Erreur lors de l\'envoi du message.' });
        }
    });

    socket.on('delete_message', ({ messageId, userId }) => {
        try {
            const result = deleteMessage(messageId, userId);
            if (result.success) {
                io.emit('message_deleted', messageId);
            } else {
                socket.emit('error_message', { message: result.message });
            }
        } catch (error) {
            console.error('Erreur lors de la suppression du message:', error);
            socket.emit('error_message', { message: 'Erreur lors de la suppression du message.' });
        }
    });

    socket.on('disconnect', () => {
        console.log('Utilisateur déconnecté:', socket.id);
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
});
