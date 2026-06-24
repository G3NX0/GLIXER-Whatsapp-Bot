/**
 * .resetchar
 * Perintah pemain untuk menghapus progresnya sendiri secara total.
 */
export default {
    name: 'resetchar',
    execute: async (sock, sender, args, { from, db, pushName }) => {
        const userData = db.getUser(sender);

        const resetData = {
            name: pushName,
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

        // Menggunakan OVERWRITE = TRUE
        db.updateUser(sender, resetData, true);

        const output = `♻️ *CHARACTER RESET SUCCESS* ♻️\n` +
            `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
            `┃ 👤 *User:* ${pushName}\n` +
            `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n\n` +
            `Karaktermu telah dihapus secara absolut.\n` +
            `Silakan ketik *.start* untuk memilih class baru dan memulai petualangan dari nol.`;

        await sock.sendMessage(from, { text: output });
    }
};
