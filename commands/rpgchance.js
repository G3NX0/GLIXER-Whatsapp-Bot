import { RARITY } from '../lib/items.js';

export default {
    name: 'rpgchance',
    aliases: ["rate"],
    execute: async (sock, sender, args, { from }) => {
        let msg = `🎰 *OFFICIAL RPG PROBABILITIES* 🎰\n`;
        msg += `_Informasi transparansi sistem drop & gacha_\n\n`;

        msg += `✨ *GACHA RPG RATES (100.000 Coins)* ✨\n`;
        msg += `🔴 Mythic: *0.0003%*\n`;
        msg += `🟡 Legendary: *0.15%*\n`;
        msg += `🟣 Ultra Rare: *0.2%*\n`;
        msg += `🔵 Rare: *1.5%*\n`;
        msg += `🟢 Uncommon: *~25.0%*\n`;
        msg += `⚪ Common: *~73.0%*\n\n`;

        msg += `⚔️ *GACHA RPG PRIZES* ⚔️\n`;
        msg += `Mendapatkan *Random Equipment* (Weapon, Armor, Acc) sesuai tingkat Rarity yang didapat. Mythic Gacha berisi Artifact terkuat di game!\n\n`;

        msg += `🏹 *ADVENTURE DROP RATES* 🏹\n`;
        msg += `◦ *.hunt*: 9% Item Drop | 35% Mat Drop\n`;
        msg += `◦ *.dungeon*: 15% Item Drop | 40% Mat Drop\n`;
        msg += `◦ *.miniboss*: 15% Peluang Item Legendary\n`;
        msg += `◦ *.quest*: 18% Peluang Bonus Item Ultra Rare\n`;
        msg += `◦ *.boss*: 36% Peluang mendapatkan item MYTHIC.\n\n`;

        msg += `💎 *ENHANCE SUCCESS RATES* 💎\n`;
        msg += `◦ +1 s/d +3: *100%*\n`;
        msg += `◦ +4 s/d +6: *70%*\n`;
        msg += `◦ +7 s/d +9: *40%*\n`;
        msg += `◦ +10 (MAX): *15%*\n\n`;

        msg += `_Note: Angka di atas adalah perhitungan matematis sistem. Keberuntungan setiap pemain berbeda-beda!_`;

        await sock.sendMessage(from, { text: msg });
    }
};
