import { calculateTotalStats } from '../lib/rpg.js';

export default {
    name: 'heal',
    execute: async (sock, sender, args, { from, userData, db }) => {
        const stats = calculateTotalStats(userData);
        const currentHp = userData.hp || 100;
        const maxHp = stats.maxHp;

        if (currentHp >= maxHp) {
            return sock.sendMessage(from, { text: '❤️ Darahmu sudah penuh!' });
        }

        const missingHp = maxHp - currentHp;
        const costPerHp = 0.1; // Biaya diturunkan untuk ekonomi baru
        const totalCost = missingHp * costPerHp;

        const latestUser = db.getUser(sender);
        const userMoney = Number(latestUser.money || 0);

        if (userMoney < totalCost) {
            const possibleHeal = Math.floor(userMoney / costPerHp);
            const spent = possibleHeal * costPerHp;

            if (possibleHeal <= 0) {
                return sock.sendMessage(from, { 
                    text: `❌ *Koin Tidak Cukup!*\n\n❤️ Missing HP: ${missingHp.toLocaleString()}\n💰 Total Biaya: ${totalCost.toLocaleString()} Coins\n💵 Koin Kamu: ${userMoney.toLocaleString()}\n\n(Minimal butuh ${costPerHp} Coins untuk memulihkan 1 HP)` 
                });
            }

            db.updateUser(sender, {
                hp: currentHp + possibleHeal,
                money: userMoney - spent
            });
            db.updateQuestProgress(sender, 'heal', 1);

            return sock.sendMessage(from, { 
                text: `🩹 *PENGOBATAN DARURAT* 🩹\n\nKoin kamu tidak cukup untuk sembuh total.\n\n❤️ Pulih: +*${possibleHeal.toLocaleString()} HP*\n💰 Biaya: *${spent.toLocaleString()} Coins*\n\n❤️ HP Sekarang: ${(currentHp + possibleHeal).toLocaleString()}/${maxHp.toLocaleString()}` 
            });
        }

        // Heal Total
        db.updateUser(sender, {
            hp: maxHp,
            money: userMoney - totalCost
        });
        db.updateQuestProgress(sender, 'heal', 1);

        await sock.sendMessage(from, { 
            text: `🚑 *PENGOBATAN BERHASIL* 🚑\n\nKamu telah pulih sepenuhnya!\n\n❤️ +${missingHp.toLocaleString()} HP\n💰 Biaya: ${totalCost.toLocaleString()} Coins\n\n❤️ HP Sekarang: ${maxHp.toLocaleString()}/${maxHp.toLocaleString()}` 
        });
    }
};
