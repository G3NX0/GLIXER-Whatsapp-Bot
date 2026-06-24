import { items } from '../lib/items.js';

/**
 * .giveitem [target] [item_id/name] [amount]
 * Perintah untuk memberikan aset langsung ke pemain.
 */
export default {
    name: 'giveitem',
    ownerOnly: true,
    execute: async (sock, sender, args, { from, db, msg }) => {
        // --- DETEKSI TARGET ---
        let jid = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0] || 
                  msg.message?.extendedTextMessage?.contextInfo?.participant;

        if (!jid && args[0] && (args[0].includes('@') || !isNaN(args[0]))) {
            jid = args[0].includes('@') ? args[0].replace(/[@]/g, '') + '@s.whatsapp.net' : args[0] + '@s.whatsapp.net';
            args.shift();
        }

        if (!jid) return sock.sendMessage(from, { text: '❌ *AUTHORITY ERROR*\n\nBoss, tentukan siapa penerima itemnya.\nFormat: `.giveitem @user [item] [jumlah]`' });

        // --- PARSING ITEM & JUMLAH ---
        const amount = !isNaN(args[args.length - 1]) ? parseInt(args.pop()) : 1;
        const query = args.join(' ').toLowerCase();

        if (!query) return sock.sendMessage(from, { text: '❌ *DATA ERROR*\n\nBoss, masukkan ID atau Nama item yang ingin diberikan.' });

        // --- ITEM SEARCH (Flexible) ---
        let item = items.find(it => it.id.toLowerCase() === query.replace(/ /g, '_'));
        if (!item) item = items.find(it => it.name.toLowerCase().includes(query));

        if (!item) return sock.sendMessage(from, { text: `❌ *ITEM NOT FOUND*\n\nItem *${query}* tidak ada dalam database Glixer.` });

        const userData = db.getUser(jid);
        if (!userData) return sock.sendMessage(from, { text: '❌ *USER NOT FOUND*\n\nTarget tidak terdaftar di database Glixer.' });

        let inventory = userData.inventory || [];
        const invIdx = inventory.findIndex(i => i.id === item.id);
        
        if (invIdx !== -1) {
            inventory[invIdx].count += amount;
        } else {
            inventory.push({ id: item.id, name: item.name, count: amount });
        }

        db.updateUser(jid, { inventory });

        const targetName = userData.name || jid.split('@')[0];
        
        // --- PREMIUM UI OUTPUT ---
        const output = `🎁 *ASSET DISBURSEMENT SUCCESS* 🎁\n` +
            `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓\n` +
            `┃ 👤 *Receiver:* ${targetName}\n` +
            `┃ 📦 *Item:* ${item.name.toUpperCase()}\n` +
            `┃ 💎 *Rarity:* ${item.rarity}\n` +
            `┃ 🔢 *Amount:* ${amount} Unit\n` +
            `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n\n` +
            `_Aset telah berhasil dipindahkan ke brankas target._`;

        await sock.sendMessage(from, { text: output, mentions: [jid] });
    }
};
