import { items, RARITY } from '../lib/items.js';

export default {
    name: 'inspect',
    execute: async (sock, sender, args, { from, userData, pushName }) => {
        if (!args[0]) return sock.sendMessage(from, { text: '🔍 *Gunakan:* \`.inspect [Nama/ID Item]\`' });

        const query = args.join(' ').toLowerCase().replace(/_/g, ' ').replace(/-/g, ' ');
        
        // Cari item di database
        let item = items.find(it => it.id.toLowerCase() === query.replace(/\s/g, '_'));
        if (!item) item = items.find(it => it.name.toLowerCase().includes(query));
        if (!item) item = items.find(it => it.id.toLowerCase().includes(query));

        if (!item) return sock.sendMessage(from, { text: `❌ Boss, item *${query}* tidak ada dalam catatan saya.\n_Pastikan ejaan benar!_` });

        const rarityInfo = RARITY[item.rarity] || { name: 'Unknown', emoji: '⚪' };
        const attr = item.attr || {};
        const stats = [];
        
        if (attr.atk) stats.push(`⚔️ *Attack:* +${attr.atk.toLocaleString()}`);
        if (attr.def) stats.push(`🛡️ *Defense:* +${attr.def.toLocaleString()}`);
        if (attr.hp) stats.push(`❤️ *Health:* +${attr.hp.toLocaleString()}`);
        if (attr.mp) stats.push(`💧 *Mana:* +${attr.mp.toLocaleString()}`);
        if (attr.tier) stats.push(`💎 *Tier:* ${attr.tier}`);

        let output = `🔎 *ADVANCED ITEM INSPECTION* 🔎\n`;
        output += `╭──────────────────────────╮\n`;
        output += `│ 📦 *Name:* ${item.name.toUpperCase()}\n`;
        output += `│ 🆔 *ID:* \`${item.id}\`\n`;
        output += `│ ${rarityInfo.emoji} *Rarity:* ${rarityInfo.name}\n`;
        output += `│ 🛠️ *Type:* ${item.type.toUpperCase()}\n`;
        output += `╰──────────────────────────╯\n\n`;
        
        output += `📊 *COMBAT ATTRIBUTES:*\n`;
        output += `╭──────────────────────────╮\n`;
        output += stats.length > 0 ? stats.map(s => `│ ${s}`).join('\n') : `│ _Tidak memiliki stat tempur._`;
        output += `\n╰──────────────────────────╯\n\n`;
        
        output += `📜 *DESCRIPTION:*\n> ${item.desc || '-'}\n\n`;
        
        output += `💡 *LORE/INFO:*\n_${item.info || 'Tidak ada informasi tambahan.'}_\n\n`;

        output += `💰 *ECONOMY:*\n`;
        output += `• *Shop Price:* $${item.price.toLocaleString()}\n`;
        output += `• *Sell Price:* $${item.sell.toLocaleString()}\n`;
        output += `• *Status:* ${item.shop ? 'Tersedia di Toko ✅' : 'Eksklusif (Drop/Event) ❌'}\n\n`;
        
        output += `────────────────\n`;
        output += `✨ *Glixer Elite Inspection Engine*`;

        await sock.sendMessage(from, { text: output });
    }
};
