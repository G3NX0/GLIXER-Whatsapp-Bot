import { items } from '../lib/items.js';

export default {
    name: 'lbmythic',
    desc: 'Menampilkan pahlawan yang memiliki koleksi item Mythic.',
    execute: async (sock, sender, args, { from, db }) => {
        const data = db.read();
        const allUsers = Object.values(data.users);
        
        // Ambil semua ID item yang bertipe MYTHIC
        const mythicItems = items.filter(it => it.rarity === 'MYTHIC');
        const mythicIds = mythicItems.map(it => it.id);
        
        let mythicOwners = [];
        
        allUsers.forEach(user => {
            let foundMythics = [];
            
            // 1. Cek di Inventory
            if (user.inventory) {
                user.inventory.forEach(inv => {
                    if (mythicIds.includes(inv.id)) {
                        foundMythics.push(inv.name);
                    }
                });
            }
            
            // 2. Cek di Equipped
            if (user.equipped) {
                Object.values(user.equipped).forEach(eqId => {
                    if (eqId && mythicIds.includes(eqId)) {
                        const item = mythicItems.find(i => i.id === eqId);
                        if (item) foundMythics.push(item.name);
                    }
                });
            }
            
            // Hapus duplikat nama item
            const uniqueMythics = [...new Set(foundMythics)];
            
            if (uniqueMythics.length > 0) {
                mythicOwners.push({
                    jid: user.id,
                    name: user.name || 'Unknown Hero',
                    phone: user.phone || user.id.split('@')[0],
                    count: uniqueMythics.length,
                    items: uniqueMythics
                });
            }
        });
        
        // Urutkan berdasarkan jumlah koleksi terbanyak
        mythicOwners.sort((a, b) => b.count - a.count);
        
        if (mythicOwners.length === 0) {
            return sock.sendMessage(from, { 
                text: `🔴 *MYTHIC HALL OF FAME* 🔴\n\nBelum ada pahlawan yang berhasil menemukan item kasta Mythic.\n\n_Jadilah yang pertama dengan berburu di Dungeon atau mengalahkan World Boss!_` 
            });
        }
        
        let text = `🏆 *MYTHIC HALL OF FAME* 🏆\n`;
        text += `_Daftar Pahlawan Penguasa Item Terlarang_\n`;
        text += `━━━━━━━━━━━━━━━━━━━━\n\n`;
        
        mythicOwners.forEach((owner, i) => {
            const medal = i === 0 ? '🥇' : (i === 1 ? '🥈' : (i === 2 ? '🥉' : '👤'));
            text += `${medal} *${owner.name.toUpperCase()}*\n`;
            text += `┣ 👤 @${owner.phone}\n`;
            text += `┗ 🎒 [ ${owner.items.join(', ')} ]\n\n`;
        });
        
        text += `━━━━━━━━━━━━━━━━━━━━\n`;
        text += `_Total ${mythicOwners.length} Pahlawan Terdeteksi_`;
        
        await sock.sendMessage(from, { 
            text: text,
            mentions: mythicOwners.map(o => o.jid)
        });
    }
};
