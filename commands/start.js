export default {
    name: 'startrpg',
    aliases: ['start'],
    execute: async (sock, sender, args, { from, userData, db }) => {
        if (userData.class !== 'None') {
            return sock.sendMessage(from, { text: `⚠️ Kamu sudah memiliki karakter dengan class *${userData.class}*.\nKetik *.profile* untuk melihat statusmu.` });
        }

        const classes = {
            'warrior': { hp: 150, atk: 15, def: 10, mp: 30, desc: 'Darah tebal dan pertahanan kuat.' },
            'mage': { hp: 80, atk: 25, def: 5, mp: 100, desc: 'Serangan sihir dahsyat tapi darah tipis.' },
            'archer': { hp: 100, atk: 20, def: 7, mp: 50, desc: 'Serangan seimbang dan lincah.' },
            'assassin': { hp: 90, atk: 30, def: 4, mp: 40, desc: 'Serangan kritikal yang mematikan.' }
        };

        const chosen = args[0]?.toLowerCase();

        if (!chosen || !classes[chosen]) {
            let msg = `✨ *SELAMAT DATANG DI DUNIA RPG* ✨\n\nSilakan pilih Class karaktermu untuk memulai petualangan:\n\n`;
            for (const [name, info] of Object.entries(classes)) {
                msg += `🔹 *${name.toUpperCase()}*\n`;
                msg += `   ❤️ HP: ${info.hp} | ⚔️ ATK: ${info.atk} | 🛡️ DEF: ${info.def}\n`;
                msg += `   📜 _${info.desc}_\n\n`;
            }
            msg += `Cara pilih: *.start warrior*`;
            return sock.sendMessage(from, { text: msg });
        }

        const stats = classes[chosen];
        db.updateUser(sender, {
            class: chosen.toUpperCase(),
            hp: stats.hp,
            maxHp: stats.hp,
            atk: stats.atk,
            def: stats.def,
            mp: stats.mp,
            maxMp: stats.mp
        });

        const successMsg = `🎊 *CHARACTER CREATED!* 🎊\n\nSelamat! Kamu sekarang adalah seorang *${chosen.toUpperCase()}*.\n\n📊 *Stat Dasar:*\n❤️ HP: ${stats.hp}\n⚔️ ATK: ${stats.atk}\n🛡️ DEF: ${stats.def}\n\nKetik *.hunt* untuk mulai berburu monster!`;
        await sock.sendMessage(from, { text: successMsg });
    }
};
