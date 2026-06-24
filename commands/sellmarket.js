import { items, RARITY } from '../lib/items.js';

/**
 * .sellmarket [item_name] [price]
 * Menjual item ke pasar publik. Item akan keluar dari inventory dan menunggu pembeli.
 * Ada pajak 5% yang dibebankan kepada penjual saat item laku.
 */
export default {
    name: 'sellmarket',
    execute: async (sock, sender, args, { from, userData, db, pushName }) => {
        // Parsing Args
        const price = parseInt(args[args.length - 1]);
        const query = args.slice(0, -1).join(' ').toLowerCase();

        if (!query || isNaN(price) || price <= 0) {
            return sock.sendMessage(from, { text: `❌ Format Salah!\n\nGunakan: *.sellmarket [nama item] [harga]*\nContoh: *.sellmarket claymore 5000*` });
        }

        const inventory = userData.inventory || [];
        const invIdx = inventory.findIndex(i => {
            const detail = items.find(it => it.id === i.id);
            return i.id.toLowerCase() === query || 
                   i.id.toLowerCase() === query.replace(/ /g, '_') ||
                   (detail && detail.name.toLowerCase() === query);
        });

        if (invIdx === -1) return sock.sendMessage(from, { text: `❌ Kamu tidak memiliki item *${query}* di inventory.` });

        const invItem = inventory[invIdx];
        const itemDetail = items.find(it => it.id === invItem.id);

        // Cek apakah item sedang dipakai
        const equipped = userData.equipped || {};
        if (equipped.weapon === invItem.id || equipped.armor === invItem.id || equipped.acc === invItem.id) {
            return sock.sendMessage(from, { text: `❌ Lepas dulu item tersebut dengan *.unequip* sebelum menjualnya di market.` });
        }

        // --- PROSES LISTING ---
        const market = db.getMarket();
        const listingId = `MKT-${Date.now().toString(36).toUpperCase()}`;

        const newListing = {
            id: listingId,
            seller: sender,
            sellerName: pushName,
            itemId: itemDetail.id,
            itemName: itemDetail.name,
            price: price,
            rarity: itemDetail.rarity,
            timestamp: Date.now()
        };

        // Kurangi Qty atau Hapus dari Inventory
        if (invItem.count > 1) {
            inventory[invIdx].count -= 1;
        } else {
            inventory.splice(invIdx, 1);
        }

        // Update Market & User
        market.push(newListing);
        db.updateMarket(market);
        db.updateUser(sender, { inventory: inventory });

        const taxPercent = 5;
        const potentialProfit = Math.floor(price * (1 - taxPercent / 100));

        await sock.sendMessage(from, { 
            text: `🏪 *MARKET LISTING BERHASIL* 🏪\n\n📦 Item: *${itemDetail.name}*\n💰 Harga Jual: *${price.toLocaleString()} Coins*\n🆔 Listing ID: \`${listingId}\`\n\n⚠️ *Info:* Item telah dipindahkan ke pasar. Jika laku, kamu akan menerima *${potentialProfit.toLocaleString()} Coins* (setelah dipotong pajak 5%).\n\n_Gunakan .market untuk melihat daganganmu._` 
        });
    }
};
