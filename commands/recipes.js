import { recipes } from '../lib/recipes.js';
import { items } from '../lib/items.js';

export default {
    name: 'recipes',
    execute: async (sock, sender, args, { from }) => {
        let msg = `🛠️ *CRAFTING RECIPES* 🛠️\n\n`;

        recipes.forEach((res, i) => {
            const resultItem = items.find(it => it.id === res.result);
            msg += `${i + 1}. *${resultItem.name}*\n`;
            msg += `   📦 Bahan:\n`;
            
            Object.entries(res.materials).forEach(([matId, count]) => {
                const matItem = items.find(it => it.id === matId);
                msg += `   - ${matItem.name} (${count}x)\n`;
            });

            msg += `   💰 Biaya: ${res.money.toLocaleString()} Coins\n`;
            msg += `   📜 _${res.desc}_\n\n`;
        });

        msg += `Cara buat: *.craft [nama barang]*`;
        await sock.sendMessage(from, { text: msg });
    }
};
