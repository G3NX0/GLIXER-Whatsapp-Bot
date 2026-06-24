/**
 * .resetplayer [target]
 * Otoritas tertinggi untuk menghapus seluruh progres RPG pemain secara ABSOLUT.
 */
export default {
    name: 'resetplayer',
    ownerOnly: true,
    execute: async (sock, sender, args, { from, db, msg, isOwner }) => {
        // --- TARGET DETECTION (ROBUST) ---
        let jid = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0] || 
                  msg.message?.extendedTextMessage?.contextInfo?.participant;

        // Jika tidak ada reply/tag, cari dari argumen (nomor/tag string)
        if (!jid && args[0]) {
            const cleanJid = args[0].replace(/[^0-9]/g, '');
            if (cleanJid.length >= 10) {
                jid = cleanJid + '@s.whatsapp.net';
            }
        }

        if (!jid) return sock.sendMessage(from, { text: '❌ *AUTHORITY ERROR*\n\nBoss, tentukan siapa yang ingin di-reset progresnya.\nFormat: `.resetuser @user` atau reply pesannya.' });

        const userData = db.getUser(jid);
        if (!userData) return sock.sendMessage(from, { text: '❌ *USER NOT FOUND*\n\nTarget tidak ada dalam database.' });

        // --- ABSOLUTE RESET DATA (v4.2.3) ---
        const resetData = {
            name: userData.name || 'User',
            money: 5000,
            xp: 0,
            level: 1,
            limit: 25,
            role: 'Member 🥉',
            class: null,
            hp: 100,
            maxHp: 100,
            mp: 50,
            maxMp: 50,
            inventory: [],
            equipped: { weapon: null, armor: null, acc: null },
            enhancements: { weapon: 0, armor: 0, acc: 0 },
            buffs: [],
            loan: { amount: 0, borrowDate: 0, lastInterest: 0, daysUnpaid: 0 },
            lastHunt: 0,
            lastDungeon: 0,
            lastBoss: 0,
            lastMiniboss: 0,
            lastQuest: 0,
            quests: null,
            registered: userData.registered || false,
            registeredName: userData.registeredName || ''
        };

        // Menggunakan OVERWRITE = TRUE untuk reset absolut
        db.updateUser(jid, resetData, true);

        const targetName = userData.name || jid.split('@')[0];

        // --- PREMIUM UI ---
        const output = `🚨 *ABSOLUTE SYSTEM FORMAT* 🚨\n` +
            `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
            `┃ 👤 *Target:* ${targetName}\n` +
            `┃ 📅 *Date:* ${new Date().toLocaleString()}\n` +
            `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n\n` +
            `📜 *EXECUTIVE SUMMARY:*\n` +
            `╭──────────────────────────╮\n` +
            `│ • All Stats: Wiped to Base\n` +
            `│ • Inventory: Purged 💀\n` +
            `│ • Bank/Loan: Cleared 🏦\n` +
            `│ • Assets: Reset to $5,000\n` +
            `╰──────────────────────────╯\n\n` +
            `_Database RPG untuk pemain ini telah diformat ulang secara total oleh Otoritas._`;

        await sock.sendMessage(from, { 
            text: output, 
            mentions: [jid] 
        });
    }
};
