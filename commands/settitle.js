import { TITLES } from '../lib/prestige.js';

export default {
    name: 'settitle',
    execute: async (sock, sender, args, { from, userData }) => {
        if (!args[0]) {
            let list = TITLES.map(t => `• *${t.id}*: ${t.name}`).join('\n');
            return sock.sendMessage(from, { text: `🏷️ *LIST TITLE TERSEDIA:*\n\n${list}\n\nKetik *.settitle [ID]* untuk memasang.` });
        }

        const titleId = args[0].toLowerCase();
        const title = TITLES.find(t => t.id === titleId);

        if (!title) return sock.sendMessage(from, { text: '❌ Title tidak ditemukan.' });

        // Logic check achievements (Simplified for now, you can expand this)
        // For example: if (titleId === 'titan' && userData.power < 1000000) return ...

        userData.title = titleId;
        await sock.sendMessage(from, { text: `✅ Berhasil memasang Title: *${title.name}*` });
    }
};
