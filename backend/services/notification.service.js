import { Expo } from 'expo-server-sdk';

const expo = new Expo();

/**
 * Send push notifications to a list of tokens.
 * @param {string[]} tokens - Array of Expo push tokens.
 * @param {string} title - Notification title.
 * @param {string} body - Notification body.
 * @param {object} data - Optional data payload.
 */
export const sendPushNotifications = async (tokens, title, body, data = {}) => {
    const messages = [];

    for (let pushToken of tokens) {
        if (!Expo.isExpoPushToken(pushToken)) {
            console.error(`Push token ${pushToken} is not a valid Expo push token`);
            continue;
        }

        messages.push({
            to: pushToken,
            sound: 'default',
            title: title,
            body: body,
            data: data,
        });
    }

    const chunks = expo.chunkPushNotifications(messages);
    const tickets = [];

    for (let chunk of chunks) {
        try {
            const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
            tickets.push(...ticketChunk);
        } catch (error) {
            console.error('Error sending chunks:', error);
        }
    }

    // Optional: Handle receipts logic later if needed
    return tickets;
};
