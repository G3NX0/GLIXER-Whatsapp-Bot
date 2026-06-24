import { recipes } from '../lib/recipes.js';
import { items } from '../lib/items.js';

export default {
    name: 'craft',
    execute: async (sock, sender, args, { from, userData, db }) => {
        const query = args.join(' ').toLowerCase();
        if (!query) return sock.sendMessage(from, { text: 'Contoh: *.craft iron saber*' });

        // Cari resep berdasarkan nama item hasil
        const recipe = recipes.find(r => {
            const resultItem = items.find(it => it.id === r.result);
            return resultItem && resultItem.name.toLowerCase().includes(query);
        });

        if (!recipe) return sock.sendMessage(from, { text: `❌ Resep untuk *${query}* tidak ditemukan.` });

        const resultItem = items.find(it => it.id === recipe.result);
        const inventory = userData.inventory || [];

        // 1. Cek Uang
        if (userData.money < recipe.money) {
            return sock.sendMessage(from, { text: `❌ Uangmu tidak cukup! Butuh Rp ${recipe.money.toLocaleString()}` });
        }

        // 2. Cek Bahan
        let hasAllMaterials = true;
        let missingMats = [];

        Object.entries(recipe.materials).forEach(([matId, countNeeded]) => {
            const owned = inventory.find(inv => inv.id === matId);
            const matItem = items.find(it => it.id === matId);
            if (!owned || owned.count < countNeeded) {
                hasAllMaterials = false;
                missingMats.push(`${matItem.name} (${countNeeded - (owned?.count || 0)}x lagi)`);
            }
        });

        if (!hasAllMaterials) {
            return sock.sendMessage(from, { text: `❌ Bahan tidak cukup!\nKurang: ${missingMats.join(', ')}` });
        }

        // 3. Proses Crafting (Kurangi bahan & uang)
        Object.entries(recipe.materials).forEach(([matId, countNeeded]) => {
            const invIdx = inventory.findIndex(inv => inv.id === matId);
            inventory[invIdx].count -= countNeeded;
        });

        // Hapus item yang jumlahnya 0
        const updatedInv = inventory.filter(it => it.count > 0);

        // Tambahkan item hasil
        const resultInInv = updatedInv.find(it => it.id === recipe.result);
        if (resultInInv) {
            resultInInv.count += 1;
        } else {
            updatedInv.push({ id: recipe.result, count: 1 });
        }

        // Update DB
        db.updateUser(sender, {
            money: userData.money - recipe.money,
            inventory: updatedInv
        });
        db.updateQuestProgress(sender, 'craft', 1);

        const successMsg = `🔨 *CRAFTING SUCCESS!* 🔨\n\nSelamat! Kamu berhasil membuat *${resultItem.name}*.\n💰 Biaya: -Rp ${recipe.money.toLocaleString()}\n📦 Item telah ditambahkan ke inventory.`;
        await sock.sendMessage(from, { text: successMsg });
    }
};
