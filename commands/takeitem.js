import { items } from '../lib/items.js';

/**
 * .takeitem [target] [item_id/name] [amount]
 * Perintah otoritas tinggi untuk menyita aset dari brankas pemain.
 */
export default {
    name: 'takeitem',
    ownerOnly: true,
    execute: async (sock, sender, args, { from, db, msg }) => {
        // --- JID RESOLVER ---
        const jid = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0] || 
                    (msg.message?.extendedTextMessage?.contextInfo?.participant) ||
                    (args[0] && args[0].includes('@') ? args[0].replace(/[@]/g, '') + '@s.whatsapp.net' : 
                    (args[0] && !isNaN(args[0]) ? args[0] + '@s.whatsapp.net' : null));

        if (!jid) return sock.sendMessage(from, { text: '❌ *AUTHORITY ERROR*\n\nBoss, tentukan siapa yang ingin disita asetnya.\nFormat: `.takeitem @user [item] [jumlah]`' });

        // Geser args jika args[0] adalah target
        const query = args.slice(1, -1).join(' ') || args[1];
        const amount = parseInt(args[args.length - 1]) || 1;

        if (!query) return sock.sendMessage(from, { text: '❌ *DATA ERROR*\n\nBoss, masukkan ID atau Nama item yang ingin disita.' });

        // --- ITEM SEARCH (Flexible) ---
        let item = items.find(it => it.id.toLowerCase() === query.toLowerCase().replace(/ /g, '_'));
        if (!item) item = items.find(it => it.name.toLowerCase().includes(query.toLowerCase()));

        if (!item) return sock.sendMessage(from, { text: `❌ *ITEM NOT FOUND*\n\nItem *${query}* tidak ditemukan dalam database Glixer.` });

        const userData = db.getUser(jid);
        if (!userData) return sock.sendMessage(from, { text: '❌ *USER NOT FOUND*\n\nTarget tidak terdaftar di database Glixer.' });

        let inventory = userData.inventory || [];
        let equipped = userData.equipped || { weapon: null, armor: null, acc: null };
        
        let removedCount = 0;
        let unequipped = false;

        // 1. Ambil dari Inventory
        const invIdx = inventory.findIndex(i => i.id === item.id);
        if (invIdx !== -1) {
            if (inventory[invIdx].count > amount) {
                inventory[invIdx].count -= amount;
                removedCount = amount;
            } else {
                removedCount = inventory[invIdx].count;
                inventory.splice(invIdx, 1);
            }
        }

        // 2. Ambil dari Equipped (Jika masih kurang atau jika item unik)
        // Jika item yang disita sedang dipakai, copot paksa
        if (equipped.weapon === item.id) {
            equipped.weapon = null;
            unequipped = true;
            if (removedCount < amount) removedCount++;
        }
        if (equipped.armor === item.id) {
            equipped.armor = null;
            unequipped = true;
            if (removedCount < amount) removedCount++;
        }
        if (equipped.acc === item.id) {
            equipped.acc = null;
            unequipped = true;
            if (removedCount < amount) removedCount++;
        }

        if (removedCount === 0 && !unequipped) {
            return sock.sendMessage(from, { text: `❌ *EMPTY ASSET*\n\nTarget tidak memiliki item *${item.name}* di inventory maupun di gear.` });
        }

        // Simpan perubahan ke DB
        db.updateUser(jid, { inventory, equipped });

        const targetName = userData.name || jid.split('@')[0];
        
        // --- PREMIUM UI OUTPUT ---
        const output = `🚨 *HIGH AUTHORITY CONFISCATION* 🚨\n` +
            `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
            `┃ 👤 *Target:* ${targetName}\n` +
            `┃ 📦 *Item:* ${item.name}\n` +
            `┃ 🔢 *Taken:* ${removedCount} Unit\n` +
            `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n\n` +
            `📜 *EXECUTIVE SUMMARY:*\n` +
            `╭──────────────────────────╮\n` +
            `│ • Inventory: Cleared (${removedCount} unit)\n` +
            (unequipped ? `│ • Gear Status: Forcibly Removed ⚠️\n` : `│ • Gear Status: Not Equipped\n`) +
            `╰──────────────────────────╯\n\n` +
            `_Aksi ini dilakukan demi menjaga stabilitas ekonomi Glixer._`;

        await sock.sendMessage(from, { text: output, mentions: [jid] });
    }
};
