import cron from 'node-cron';
import db from '../db/db.js';
import { sendPushNotifications } from '../services/notification.service.js';

/**
 * Run daily checks for Tasks and Events
 * Schedule: Every day at 08:00 AM
 */
export const startDailyReminders = () => {
    cron.schedule('0 8 * * *', async () => {
        console.log('⏰ Running daily reminder check...');

        try {
            // 1. TASKS DUE TODAY
            // -------------------
            const today = new Date().toISOString().split('T')[0];
            const dueTasks = db.prepare(`
                SELECT t.*, u.push_token, u.first_name 
                FROM tasks t
                JOIN users u ON t.assigned_to = u.id
                WHERE t.due_date LIKE ? AND t.status != 'completed' AND u.notify_tasks = 1 AND u.push_token IS NOT NULL
            `).all(`${today}%`);

            for (const task of dueTasks) {
                if (task.push_token) {
                    await sendPushNotifications(
                        [task.push_token],
                        '📅 Tâche à faire aujourd\'hui',
                        `Ne pas oublier : ${task.title}`,
                        { type: 'task', id: task.id }
                    );
                }
            }

            // 2. EVENTS TODAY
            // ----------------
            const eventsToday = db.prepare(`
                SELECT * FROM calendar_events WHERE start_date LIKE ?
            `).all(`${today}%`);

            if (eventsToday.length > 0) {
                // Get all users who want event notifications
                const users = db.prepare('SELECT push_token FROM users WHERE notify_events = 1 AND push_token IS NOT NULL').all();
                const tokens = users.map(u => u.push_token);

                if (tokens.length > 0) {
                    const count = eventsToday.length;
                    const title = count === 1 ? '📅 1 Événement aujourd\'hui' : `📅 ${count} Événements aujourd\'hui`;
                    const body = count === 1 ? eventsToday[0].title : 'Consultez le calendrier pour voir le programme.';

                    await sendPushNotifications(
                        tokens,
                        title,
                        body,
                        { type: 'calendar' }
                    );
                }
            }

        } catch (error) {
            console.error('Error in daily reminder cron:', error);
        }
    });

    console.log('✅ Daily reminders scheduled for 08:00 AM');
};
