import { items } from '../lib/items.js';
import { calculateTotalStats } from '../lib/rpg.js';

export default {
    name: 'use',
    aliases: ["eat"],
    execute: async (sock, sender, args, { from, userData, db }) => {
        const query = args.join(' ').toLowerCase();
        if (!query) return sock.sendMessage(from, { text: 'Contoh: *.use small potion* atau *.use iron saber*' });

        const inventory = userData.inventory || [];
        
        // Cari item di inventory berdasarkan nama
        const foundInInv = inventory.find(inv => {
            const itemData = items.find(it => it.id === inv.id);
            return itemData && itemData.name.toLowerCase().includes(query);
        });

        if (!foundInInv || foundInInv.count <= 0) {
            return sock.sendMessage(from, { text: `❌ Item *${query}* tidak ditemukan di inventory kamu.` });
        }

        const itemData = items.find(it => it.id === foundInInv.id);
        const stats = calculateTotalStats(userData);

        // --- HANDLING CONSUMABLES (POTIONS) ---
        if (itemData.type === 'potion') {
            const maxHp = stats.maxHp;
            const maxMp = stats.maxMp;

            // Handle Mythic Potion Buffs (TRIAL EFFECTS)
            if (itemData.rarity === 'MYTHIC') {
                const buffs = userData.buffs || [];
                const now = Date.now();
                
                if (itemData.id === 'ambrosia') {
                    // +50% ATK & DEF for 1 Hour
                    buffs.push({ type: 'atk', value: 0.5, expiry: now + (60 * 60 * 1000) });
                    buffs.push({ type: 'def', value: 0.5, expiry: now + (60 * 60 * 1000) });
                } else if (itemData.id === 'dragon_blood_m') {
                    // +200% ATK (3x Damage) for 30 Minutes
                    buffs.push({ type: 'atk', value: 2.0, expiry: now + (30 * 60 * 1000) });
                }

                foundInInv.count -= 1;
                db.updateUser(sender, {
                    hp: maxHp, // Mythic potions also full heal
                    buffs: buffs,
                    inventory: inventory.filter(it => it.count > 0)
                });

                return sock.sendMessage(from, { 
                    text: `🧪 Kamu menggunakan *${itemData.name}* [MYTHIC]!\n✨ *Effect:* ${itemData.effect}\n❤️ HP Pulih Sepenuhnya!` 
                });
            }

            // Normal Potions
            if (itemData.attr.hp) {
                if (userData.hp >= maxHp) return sock.sendMessage(from, { text: '❤️ HP kamu sudah penuh!' });
                
                const newHP = Math.min(maxHp, (userData.hp || 0) + itemData.attr.hp);
                foundInInv.count -= 1;
                db.updateUser(sender, {
                    hp: newHP,
                    inventory: inventory.filter(it => it.count > 0)
                });
                return sock.sendMessage(from, { text: `🧪 Kamu meminum *${itemData.name}*.\n❤️ HP: +${itemData.attr.hp} (Sekarang: ${newHP}/${maxHp})` });
            }
            
            if (itemData.attr.mp) {
                if (userData.mp >= maxMp) return sock.sendMessage(from, { text: '🌀 MP kamu sudah penuh!' });

                const newMP = Math.min(maxMp, (userData.mp || 0) + itemData.attr.mp);
                foundInInv.count -= 1;
                db.updateUser(sender, {
                    mp: newMP,
                    inventory: inventory.filter(it => it.count > 0)
                });
                return sock.sendMessage(from, { text: `🧪 Kamu meminum *${itemData.name}*.\n🌀 MP: +${itemData.attr.mp} (Sekarang: ${newMP}/${maxMp})` });
            }
        }

        // --- HANDLING WEAPON/ARMOR/ACC (EQUIP) ---
        const isGear = ['sword', 'axe', 'spear', 'armor', 'acc'].includes(itemData.type);
        if (isGear) {
            const equipped = userData.equipped || { weapon: null, armor: null, acc: null };
            let slot = 'weapon';
            if (itemData.type === 'armor') slot = 'armor';
            if (itemData.type === 'acc') slot = 'acc';

            if (equipped[slot] === itemData.id) {
                return sock.sendMessage(from, { text: `⚠️ Kamu sudah menggunakan *${itemData.name}*!` });
            }

            equipped[slot] = itemData.id;
            db.updateUser(sender, { equipped });
            
            const finalStats = calculateTotalStats({ ...userData, equipped });
            
            return sock.sendMessage(from, { 
                text: `⚔️ Berhasil menggunakan *${itemData.name}*!\n\n📊 *Stat Terbaru:*\n⚔️ ATK: ${finalStats.atk}\n🛡️ DEF: ${finalStats.def}\n❤️ HP: ${userData.hp}/${finalStats.maxHp}` 
            });
        }

        return sock.sendMessage(from, { text: `❌ Item *${itemData.name}* tidak bisa digunakan secara langsung.` });
    }
};
