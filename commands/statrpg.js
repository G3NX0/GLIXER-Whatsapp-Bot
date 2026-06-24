import { items } from '../lib/items.js';
import { calculateTotalStats } from '../lib/rpg.js';

export default {
    name: 'statrpg',
    execute: async (sock, sender, args, { from, userData, pushName, msg, db }) => {
        // 1. Deteksi Target (Mention > Reply > Self)
        const targetJid = msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0] || 
                         msg.message.extendedTextMessage?.contextInfo?.participant ||
                         (args[0] && args[0].includes('@s.whatsapp.net') ? args[0] : (args[0] && args[0].includes('@') ? args[0].replace('@', '') + '@s.whatsapp.net' : sender));
        
        // Safety check agar tidak cek profil grup
        const finalTarget = (targetJid.endsWith('@g.us') && targetJid !== sender) ? sender : targetJid;
        
        const targetData = db.getUser(finalTarget);
        const targetName = finalTarget === sender ? pushName : (targetData.name || 'Player');

        if (!targetData.registered) {
            return sock.sendMessage(from, { text: '❌ Pemain tersebut belum terdaftar di sistem RPG.' });
        }

        const equipped = targetData.equipped || { weapon: null, armor: null, acc: null };
        const stats = calculateTotalStats(targetData);
        const currentLevel = targetData.level || 1;
        const nextLevelXP = 500 * (currentLevel * currentLevel);
        const xp = targetData.xp || 0;

        // Fungsi pembantu untuk mengambil nama item dari ID
        const getItemName = (id) => {
            if (!id) return '_Kosong_';
            const item = items.find(it => it.id === id);
            return item ? `*${item.name}*` : '_Unknown_';
        };

        let caption = `📊 *KARAKTER STATS - ${targetName.toUpperCase()}* 📊\n\n`;
        
        caption += `🛡️ *Role:* ${targetData.role || 'Member'}\n`;
        caption += `📜 *Class:* ${targetData.class || 'None'}\n`;
        caption += `🌟 *Level:* ${currentLevel} (${xp.toLocaleString()} / ${nextLevelXP.toLocaleString()} XP)\n\n`;

        caption += `⚔️ *ATTACK POWER:* ${stats.atk.toLocaleString()}\n`;
        caption += `🛡️ *DEFENSE:* ${stats.def.toLocaleString()}\n`;
        caption += `❤️ *HEALTH:* ${targetData.hp?.toLocaleString()} / ${stats.maxHp.toLocaleString()}\n\n`;

        caption += `⚙️ *EQUIPMENT:* ⚙️\n`;
        caption += `🗡️ *Weapon:* ${getItemName(equipped.weapon)}\n`;
        caption += `👕 *Armor:* ${getItemName(equipped.armor)}\n`;
        caption += `💍 *Accessory:* ${getItemName(equipped.acc)}\n\n`;

        caption += `_Stat di atas sudah termasuk Bonus Level (+0.1%/Lvl) & Equipment._\n`;
        caption += `_Gunakan .statrpg @tag untuk melihat stats orang lain._`;

        await sock.sendMessage(from, { text: caption, mentions: [finalTarget] });
    }
};
