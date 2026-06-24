/**
 * .buymarket [listing_id]
 * Membeli item dari global market.
 */
export default {
    name: 'buymarket',
    execute: async (sock, sender, args, { from, userData, db, pushName }) => {
        const query = args[0]?.trim();
        if (!query) return sock.sendMessage(from, { text: `❌ Masukkan ID Listing atau Nomor urut!\nContoh: *.buymarket MKT-ABC123* atau *.buymarket 1*` });

        const market = db.getMarket();
        let listing = null;
        let itemIdx = -1;

        // Cek jika input adalah nomor urut (1, 2, 3...)
        const index = parseInt(query) - 1;
        if (!isNaN(index) && index >= 0 && index < market.length) {
            listing = market[index];
            itemIdx = index;
        } else {
            // Jika bukan nomor, cari berdasarkan ID (case-insensitive)
            itemIdx = market.findIndex(i => i.id.toUpperCase() === query.toUpperCase());
            if (itemIdx !== -1) {
                listing = market[itemIdx];
            }
        }

        if (!listing) {
            return sock.sendMessage(from, { text: `❌ Item \`${query}\` tidak ditemukan di pasar.\n\n_Tips: Pastikan ID benar atau gunakan nomor urut dari daftar .market_` });
        }

        if (listing.seller === sender) {
            return sock.sendMessage(from, { text: `❌ Kamu tidak bisa membeli barang daganganmu sendiri! Gunakan *.cancelmarket* jika ingin membatalkan.` });
        }

        if (userData.money < listing.price) {
            return sock.sendMessage(from, { text: `❌ Coins kamu tidak cukup! Butuh *${listing.price.toLocaleString()} Coins*.` });
        }

        // --- PROSES TRANSAKSI ---
        const taxPercent = 5;
        const sellerEarnings = Math.floor(listing.price * (1 - taxPercent / 100));

        // 1. Update Buyer (Uang Berkurang, Item Bertambah)
        const inventory = userData.inventory || [];
        const invIdx = inventory.findIndex(i => i.id === listing.itemId);
        if (invIdx !== -1) {
            inventory[invIdx].count = (inventory[invIdx].count || 1) + 1;
        } else {
            inventory.push({ id: listing.itemId, count: 1 });
        }

        db.updateUser(sender, {
            money: userData.money - listing.price,
            inventory: inventory
        });

        // 2. Update Seller (Uang Bertambah)
        const sellerData = db.getUser(listing.seller);
        db.updateUser(listing.seller, {
            money: sellerData.money + sellerEarnings
        });

        // 3. Hapus dari Market
        market.splice(itemIdx, 1);
        db.updateMarket(market);

        // --- NOTIFIKASI ---
        await sock.sendMessage(from, { 
            text: `🛍️ *PEMBELIAN BERHASIL* 🛍️\n\n✅ Berhasil membeli *${listing.itemName}* dari *${listing.sellerName}*.\n💰 Harga: *${listing.price.toLocaleString()} Coins*\n\nBarang sudah masuk ke inventory kamu.` 
        });

        // Notifikasi ke Seller (jika di grup yang sama atau japri)
        // Untuk kemudahan, kita asumsikan notifikasi cukup di grup saat ini jika seller ada
        await sock.sendMessage(from, {
            text: `🔔 *INFO MARKET*\n\n@${listing.seller.split('@')[0]}, barang daganganmu (*${listing.itemName}*) telah laku dibeli oleh *${pushName}*!\n💰 Kamu menerima: *+${sellerEarnings.toLocaleString()} Coins* (Pajak 5% applied).`,
            mentions: [listing.seller]
        });
    }
};
