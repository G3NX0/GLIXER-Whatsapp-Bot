import { items } from '../lib/items.js';

export default {
    name: 'giveall',
    ownerOnly: true,
    groupOnly: true,
    execute: async (sock, sender, args, { from, msg, db }) => {
        const type = args[0]?.toLowerCase();
        if (!['coins', 'money', 'xp', 'item', 'limit'].includes(type)) {
            return sock.sendMessage(from, { text: 'Gunakan: *.giveall [coins/xp/item/limit] [jumlah/id_item] [qty]*\n\nContoh:\n.giveall coins 5000\n.giveall item potion_s 5' });
        }

        const groupMetadata = await sock.groupMetadata(from);
        const participants = groupMetadata.participants.map(p => p.id);
        
        // Filter user yang terdaftar di database
        const registeredUsers = participants.filter(jid => db.getUser(jid).registered);

        if (registeredUsers.length === 0) {
            return sock.sendMessage(from, { text: '❌ Tidak ada user terdaftar di grup ini.' });
        }

        let giftMsg = '';
        let count = 0;

        if (type === 'coins' || type === 'money') {
            const amount = parseInt(args[1]);
            if (isNaN(amount)) return sock.sendMessage(from, { text: 'Masukkan jumlah koin yang valid!' });
            
            registeredUsers.forEach(jid => {
                const userData = db.getUser(jid);
                db.updateUser(jid, { money: (userData.money || 0) + amount });
            });
            giftMsg = `💰 *${amount.toLocaleString()} Coins*`;
            count = registeredUsers.length;
        } 
        else if (type === 'xp') {
            const amount = parseInt(args[1]);
            if (isNaN(amount)) return sock.sendMessage(from, { text: 'Masukkan jumlah XP yang valid!' });
            
            registeredUsers.forEach(jid => {
                const userData = db.getUser(jid);
                db.updateUser(jid, { xp: (userData.xp || 0) + amount });
            });
            giftMsg = `📈 *${amount.toLocaleString()} XP*`;
            count = registeredUsers.length;
        }
        else if (type === 'limit') {
            const amount = parseInt(args[1]);
            if (isNaN(amount)) return sock.sendMessage(from, { text: 'Masukkan jumlah Limit yang valid!' });
            
            registeredUsers.forEach(jid => {
                const userData = db.getUser(jid);
                db.updateUser(jid, { limit: (userData.limit || 0) + amount });
            });
            giftMsg = `🎫 *${amount.toLocaleString()} Limit*`;
            count = registeredUsers.length;
        }
        else if (type === 'item') {
            const itemId = args[1]?.toLowerCase();
            const qty = parseInt(args[2]) || 1;
            const item = items.find(it => it.id === itemId || it.name.toLowerCase() === itemId);

            if (!item) return sock.sendMessage(from, { text: '❌ Item tidak ditemukan!' });

            registeredUsers.forEach(jid => {
                const userData = db.getUser(jid);
                const inventory = userData.inventory || [];
                const invIdx = inventory.findIndex(i => i.id === item.id);
                
                if (invIdx !== -1) {
                    inventory[invIdx].count = (parseInt(inventory[invIdx].count) || 1) + qty;
                } else {
                    inventory.push({ id: item.id, name: item.name, count: qty });
                }
                db.updateUser(jid, { inventory });
            });
            giftMsg = `🎁 *${qty}x ${item.name}*`;
            count = registeredUsers.length;
        }

        const finalMsg = `🎊 *GIVEAWAY TIME!* 🎊\n\nOwner telah membagikan hadiah kepada seluruh player terdaftar di grup ini!\n\n🎁 *Hadiah:* ${giftMsg}\n👥 *Penerima:* ${count} User\n\n_Silakan cek saldo/inventory masing-masing!_`;
        
        await sock.sendMessage(from, { 
            text: finalMsg,
            mentions: registeredUsers
        });
    }
};
