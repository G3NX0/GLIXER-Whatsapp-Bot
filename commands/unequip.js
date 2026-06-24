import { items } from '../lib/items.js';

export default {
    name: 'unequip',
    execute: async (sock, sender, args, { from, userData, db }) => {
        const slot = args[0]?.toLowerCase();
        const validSlots = ['weapon', 'armor', 'acc'];

        if (!slot || !validSlots.includes(slot)) {
            return sock.sendMessage(from, { text: 'Sebutkan slot yang ingin dilepas! (weapon/armor/acc)\nContoh: *.unequip weapon*' });
        }

        const equipped = userData.equipped || { weapon: null, armor: null, acc: null };
        if (!equipped[slot]) return sock.sendMessage(from, { text: `❌ Kamu tidak memakai apa pun di slot *${slot}*.` });

        const itemId = equipped[slot];
        const itemDetail = items.find(it => it.id === itemId);
        
        let inventory = userData.inventory || [];
        const invIdx = inventory.findIndex(i => i.id === itemId);
        
        if (invIdx > -1) {
            inventory[invIdx].count += 1;
        } else {
            inventory.push({ id: itemId, count: 1 });
        }

        let updates = { 
            equipped: { ...equipped, [slot]: null },
            inventory: inventory
        };

        db.updateUser(sender, updates);

        await sock.sendMessage(from, { 
            text: `📴 Berhasil melepas *${itemDetail ? itemDetail.name : slot}* dan menyimpannya di inventory.\nStat kamu telah disesuaikan secara otomatis.` 
        });
    }
};
