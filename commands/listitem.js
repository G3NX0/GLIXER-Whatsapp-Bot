import { items, RARITY } from '../lib/items.js';

export default {
    name: 'listitem',
    execute: async (sock, sender, args, { from }) => {
        const query = args[0]?.toUpperCase();
        
        if (!query || !RARITY[query]) {
            let msg = `╭─── 📂 *GLIXER ITEM CATALOG* ───\n│\n`;
            msg += `│ 💡 *Pilih Rarity untuk melihat:* \n│\n`;
            Object.keys(RARITY).forEach(r => {
                msg += `│ ${RARITY[r].emoji} *.listitem ${r.toLowerCase()}*\n`;
            });
            msg += `│\n├──────────────────────────\n`;
            msg += `│ ✨ *Antigravity Elite Database* \n`;
            msg += `╰──────────────────────────`;
            return sock.sendMessage(from, { text: msg });
        }

        const filtered = items.filter(it => it.rarity === query);
        const rInfo = RARITY[query];

        let msg = `✨ ${rInfo.emoji} *CATALOG: ${query}* ${rInfo.emoji} ✨\n`;
        msg += `_Ditemukan ${filtered.length} item kelas atas._\n\n`;
        
        filtered.forEach((it, i) => {
            msg += `┏━━━ [ ${i + 1} ] ━━━┓\n`;
            msg += `┃ 📦 *${it.name.toUpperCase()}*\n`;
            msg += `┃ 🆔 ID: \`${it.id}\` \n`;
            msg += `┃ 🛠️ Type: ${it.type.toUpperCase()}\n`;
            msg += `┃ 💰 Sell: $${it.sell.toLocaleString()}\n`;
            msg += `┃ 📊 Stats: ${formatAttr(it).join(' | ') || '-'}\n`;
            msg += `┃ 📜 _${it.info || it.desc}_ \n`;
            msg += `┗━━━━━━━━━━━━━━━┛\n\n`;
        });

        if (filtered.length === 0) msg += `_Boss, kategori ini masih kosong di database._`;

        await sock.sendMessage(from, { text: msg });
    }
};

function formatAttr(it) {
    const attr = it.attr;
    if (!attr) return [];
    let res = [];
    if (attr.atk) res.push(`⚔️+${attr.atk.toLocaleString()}`);
    if (attr.def) res.push(`🛡️+${attr.def.toLocaleString()}`);
    if (attr.hp) res.push(`❤️+${attr.hp.toLocaleString()}`);
    if (attr.tier) res.push(`💎 Tier ${attr.tier}`);
    return res;
}
