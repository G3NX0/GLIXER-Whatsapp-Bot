import config from '../config.js';

export default {
    name: 'restartuser',
    execute: async (sock, sender, args, { from, db, msg }) => {
        // Check if owner
        const isOwner = config.owners.some(o => sender.startsWith(o));
        if (!isOwner) return sock.sendMessage(from, { text: '❌ Hanya Owner yang bisa menggunakan perintah ini!' });

        let target = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0] || 
                     (args[0] && args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net');

        if (!target) return sock.sendMessage(from, { text: '⚠️ Tag user atau masukkan nomor yang ingin di-restart!\nContoh: *.restartuser @user*' });

        const data = db.read();
        if (!data.users[target]) return sock.sendMessage(from, { text: '❌ User tidak ditemukan di database!' });

        // Reset to Default Values
        const defaultData = {
            level: 1,
            xp: 0,
            money: 100, // Beri modal awal kecil
            hp: 100,
            class: 'None',
            inventory: [],
            equipped: {
                weapon: null,
                armor: null,
                accessory: null
            },
            lastHunt: 0,
            lastDungeon: 0,
            lastBoss: 0
        };

        db.updateUser(target, defaultData, true); // True for overwrite/full reset if supported by your DB logic

        await sock.sendMessage(from, { text: `✅ *SUCCESS:* Data RPG @${target.split('@')[0]} telah di-restart total!`, mentions: [target] });
    }
};
