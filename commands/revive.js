import { calculateTotalStats } from '../lib/rpg.js';

export default {
    name: 'revive',
    execute: async (sock, sender, args, { from, userData, db }) => {
        if (userData.hp > 0) {
            return sock.sendMessage(from, { 
                text: `❤️ *Kamu masih hidup!*\n\nSepertinya kamu tidak butuh ritual kebangkitan. Jika ingin memulihkan darah, gunakan perintah *.heal* saja.` 
            });
        }

        const latestUser = db.getUser(sender);
        const userMoney = Number(latestUser.money || 0);
        const cost = Math.max(100, Math.floor(userMoney * 0.02));

        if (userMoney < cost) {
            return sock.sendMessage(from, { 
                text: `❌ *Kekurangan Biaya!*\n\nCoinsmu tidak cukup untuk membayar ritual kebangkitan!\n💰 Butuh: ${cost.toLocaleString()} Coins\n\n💡 *Tips:* Ketik *.resetchar* jika ingin mengulang dari awal secara gratis.` 
            });
        }

        const stats = calculateTotalStats(latestUser);
        db.updateUser(sender, {
            hp: stats.maxHp,
            money: userMoney - cost
        });

        await sock.sendMessage(from, { 
            text: `😇 *RESURRECTED!* 😇\n\nKamu telah membayar ${cost.toLocaleString()} Coins dan bangkit dari kematian. Seluruh luka-lukamu telah sembuh total!` 
        });
    }
};
