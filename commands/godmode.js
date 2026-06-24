import config from '../config.js';

export default {
    name: 'godmode',
    execute: async (sock, sender, args, { from, userData, db }) => {
        // Hanya untuk Owner
        const isOwner = config.owners.includes(sender);
        if (!isOwner) return sock.sendMessage(from, { text: '❌ Perintah ini hanya untuk Sang Pencipta (Owner)!' });

        const action = args[0]?.toLowerCase();
        if (action === 'on') {
            if (userData.godMode) return sock.sendMessage(from, { text: '✨ Kamu sudah dalam mode Dewa!' });

            // Backup data asli
            const backup = {
                level: userData.level || 1,
                xp: userData.xp || 0,
                money: userData.money || 0,
                hp: userData.hp || 100,
                equipped: { ...(userData.equipped || {}) },
                enhancements: { ...(userData.enhancements || {}) }
            };

            // Set God Stats (ULTIMATE TRANSCENDENCE)
            const godUpdates = {
                level: 100,
                xp: 999999999,
                money: 999999999999, // 1 Triliun
                hp: 999999999999,
                godMode: true,
                preGodMode: backup,
                equipped: {
                    weapon: 'omega_spear_mythic', // 7.5T ATK Base
                    armor: 'draconic_god_armor_mythic', // 850B DEF/HP
                    acc: 'infinity_gauntlet_godly' // 999B All Stats
                },
                enhancements: {
                    weapon: 100,
                    armor: 100,
                    acc: 100
                }
            };

            db.updateUser(sender, godUpdates);

            const msg = `🌌 *GOD MODE: ULTIMATE TRANSCENDENCE* 🌌\n\n` +
                `Salam, Sang Penguasa Multiverse! Kekuatan mutlak telah menyatu dalam dirimu:\n` +
                `👑 Level: *100 (DIVINE)*\n` +
                `💰 Coins: *Rp 999.999.999.999++*\n` +
                `🔱 Weapon: *Omega Spear - Titik Akhir (+100)*\n` +
                `🐉 Armor: *Dragon God Armor Origin (+100)*\n` +
                `🧤 Acc: *Infinity Gauntlet (+100)*\n\n` +
                `_Seluruh realitas kini berada di bawah kendalimu._`;

            await sock.sendMessage(from, { text: msg });

        } else if (action === 'off') {
            if (!userData.godMode) return sock.sendMessage(from, { text: '❌ Kamu tidak sedang dalam mode Dewa.' });

            const backup = userData.preGodMode;
            if (!backup) {
                // Fallback jika backup hilang
                db.updateUser(sender, { godMode: false, level: 1, xp: 0 });
                return sock.sendMessage(from, { text: '⚠️ Data backup tidak ditemukan! Level di-reset ke 1.' });
            }

            // Restore data asli
            db.updateUser(sender, {
                level: backup.level,
                xp: backup.xp,
                money: backup.money,
                hp: backup.hp,
                equipped: backup.equipped,
                enhancements: backup.enhancements,
                godMode: false,
                preGodMode: null
            });

            await sock.sendMessage(from, { 
                text: `⚖️ *GOD MODE: DEACTIVATED* ⚖️\n\nKekuatan Dewa ditarik kembali. Kamu sekarang kembali menjadi manusia biasa.` 
            });

        } else {
            await sock.sendMessage(from, { text: '💡 Gunakan: *.godmode on* atau *.godmode off*' });
        }
    }
};
