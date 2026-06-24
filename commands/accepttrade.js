import { items } from '../lib/items.js';

export default {
    name: 'accepttrade',
    groupOnly: true,
    execute: async (sock, sender, args, { from, db }) => {
        // Cari request trade yang ditujukan ke sender
        const tradeRequests = global.tradeRequests;
        let tradeId = null;
        let trade = null;

        for (let [id, req] of tradeRequests.entries()) {
            if (req.to === sender) {
                tradeId = id;
                trade = req;
                break;
            }
        }

        if (!trade) return sock.sendMessage(from, { text: 'Tidak ada tawaran trade untukmu!' });

        const userA = db.getUser(trade.from);
        const userB = db.getUser(trade.to);
        const itemA = items.find(i => i.id === trade.itemA);
        const itemB = items.find(i => i.id === trade.itemB);

        // 1. Validasi Akhir (Cek apakah barang masih ada)
        const invA = userA.inventory || [];
        const invB = userB.inventory || [];
        
        const ownedA = invA.find(i => i.id === trade.itemA);
        const ownedB = invB.find(i => i.id === trade.itemB);

        if (!ownedA || ownedA.count < trade.qtyA) {
            tradeRequests.delete(tradeId);
            return sock.sendMessage(from, { text: '❌ Trade gagal! Pengirim sudah tidak memiliki item tersebut.' });
        }
        if (!ownedB || ownedB.count < trade.qtyB) {
            tradeRequests.delete(tradeId);
            return sock.sendMessage(from, { text: `❌ Trade gagal! Kamu tidak memiliki *${trade.qtyB}x ${itemB.name}*!` });
        }

        // 2. Eksekusi Tukar Barang
        // Fungsi pembantu untuk unequip otomatis jika barang sedang dipakai
        const autoUnequip = (user, itemId) => {
            if (!user.equipped) return false;
            let changed = false;
            const slots = ['weapon', 'armor', 'acc'];
            
            for (let slot of slots) {
                if (user.equipped[slot] === itemId) {
                    const itemDetail = items.find(it => it.id === itemId);
                    if (itemDetail && itemDetail.attr) {
                        if (itemDetail.attr.atk) user.atk = (user.atk || 0) - itemDetail.attr.atk;
                        if (itemDetail.attr.def) user.def = (user.def || 0) - itemDetail.attr.def;
                        if (itemDetail.attr.maxHp) user.maxHp = (user.maxHp || 0) - itemDetail.attr.maxHp;
                    }
                    user.equipped[slot] = null;
                    changed = true;
                }
            }
            return changed;
        };

        // Cek dan lepas jika sedang dipakai
        const changedA = autoUnequip(userA, trade.itemA);
        const changedB = autoUnequip(userB, trade.itemB);

        // Kurangi A, Tambah B
        ownedA.count -= trade.qtyA;
        const targetInvA = invA.find(i => i.id === trade.itemB);
        if (targetInvA) targetInvA.count += trade.qtyB;
        else invA.push({ id: trade.itemB, count: trade.qtyB });

        // Kurangi B, Tambah A
        ownedB.count -= trade.qtyB;
        const targetInvB = invB.find(i => i.id === trade.itemA);
        if (targetInvB) targetInvB.count += trade.qtyA;
        else invB.push({ id: trade.itemA, count: trade.qtyA });

        // Update DB (Termasuk stats dan equipped jika berubah)
        const updateA = { inventory: invA.filter(i => i.count > 0) };
        if (changedA) {
            updateA.equipped = userA.equipped;
            updateA.atk = userA.atk;
            updateA.def = userA.def;
            updateA.maxHp = userA.maxHp;
        }
        db.updateUser(trade.from, updateA);

        const updateB = { inventory: invB.filter(i => i.count > 0) };
        if (changedB) {
            updateB.equipped = userB.equipped;
            updateB.atk = userB.atk;
            updateB.def = userB.def;
            updateB.maxHp = userB.maxHp;
        }
        db.updateUser(trade.to, updateB);

        tradeRequests.delete(tradeId);

        await sock.sendMessage(from, { 
            text: `✅ *TRADE SUCCESS!* ✅\n\nPertukaran antara @${trade.from.split('@')[0]} dan @${trade.to.split('@')[0]} berhasil diselesaikan!`,
            mentions: [trade.from, trade.to]
        });
    }
};
