/**
 * .cancelmarket [listing_id]
 * Membatalkan penjualan di market dan mengembalikan item ke inventory.
 */
export default {
    name: 'cancelmarket',
    execute: async (sock, sender, args, { from, userData, db }) => {
        const query = args[0]?.trim();
        if (!query) return sock.sendMessage(from, { text: `❌ Masukkan ID Listing atau Nomor urut!\nContoh: *.cancelmarket MKT-ABC123* atau *.cancelmarket 1*` });

        const market = db.getMarket();
        let listing = null;
        let itemIdx = -1;

        // Cek jika input adalah nomor urut
        const index = parseInt(query) - 1;
        if (!isNaN(index) && index >= 0 && index < market.length) {
            listing = market[index];
            itemIdx = index;
        } else {
            // Jika bukan nomor, cari berdasarkan ID
            itemIdx = market.findIndex(i => i.id.toUpperCase() === query.toUpperCase());
            if (itemIdx !== -1) {
                listing = market[itemIdx];
            }
        }

        if (!listing) {
            return sock.sendMessage(from, { text: `❌ Item \`${query}\` tidak ditemukan di pasar.` });
        }

        if (listing.seller !== sender) {
            return sock.sendMessage(from, { text: `❌ Ini bukan barang daganganmu!` });
        }

        // --- PROSES PEMBATALAN ---
        const inventory = userData.inventory || [];
        const invIdx = inventory.findIndex(i => i.id === listing.itemId);
        if (invIdx !== -1) {
            inventory[invIdx].count = (parseInt(inventory[invIdx].count) || 1) + 1;
        } else {
            inventory.push({ id: listing.itemId, name: listing.itemName, count: 1 });
        }

        // 1. Update User (Item Kembali)
        db.updateUser(sender, { inventory: inventory });

        // 2. Hapus dari Market
        market.splice(itemIdx, 1);
        db.updateMarket(market);

        await sock.sendMessage(from, { 
            text: `✅ *PEMBATALAN BERHASIL*\n\nBarang *${listing.itemName}* telah ditarik dari market dan dikembalikan ke inventory kamu.` 
        });
    }
};
