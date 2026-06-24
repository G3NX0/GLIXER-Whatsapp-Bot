import { RARITY } from '../lib/items.js';

export default {
    name: 'inforpg',
    execute: async (sock, sender, args, { from }) => {
        const sub = args[0]?.toLowerCase();

        if (!sub) {
            let menu = `📖 *ANTIGRAVITY RPG GUIDE* 📖\n\n`;
            menu += `Pilih topik informasi:\n`;
            menu += `1. *.inforpg gacha* (Gacha & Probabilitas)\n`;
            menu += `2. *.inforpg chance* (Drop Rate & Sukses Rate) [NEW]\n`;
            menu += `3. *.inforpg rarity* (Detail Rarity Item)\n`;
            menu += `4. *.inforpg class* (Detail Profesi)\n`;
            menu += `5. *.inforpg craft* (Cara Menempa & Enhance)\n`;
            menu += `6. *.inforpg trade* (Cara Barter)\n`;
            menu += `7. *.inforpg death* (Sistem Kematian)\n\n`;
            menu += `_Ketik perintah di atas untuk detailnya._`;
            return sock.sendMessage(from, { text: menu });
        }

        let msg = '';
        switch (sub) {
            case 'gacha':
                msg = `🎰 *GACHA RPG PROBABILITY* 🎰\n\n`;
                msg += `📊 *Peluang per Spin (v3.4.0):*\n`;
                msg += `• 🔴 MYTHIC: 0.0003% (Artifact Dewa)\n`;
                msg += `• 🟡 LEGENDARY: 0.15% (Ksatria)\n`;
                msg += `• 🟣 ULTRA RARE: 0.2% (Elite)\n`;
                msg += `• 🔵 RARE: 1.5% (Eksklusif)\n`;
                msg += `• 🟢 UNCOMMON: ~25.0%\n`;
                msg += `• ⚪ COMMON: ~73.0%\n\n`;
                msg += `💰 *Harga:* 100.000 Coins / Spin\n`;
                msg += `_Dapatkan item dewa hanya di Gacha atau World Boss!_`;
                break;
            
            case 'chance':
                msg = `📊 *RPG DROP & SUCCESS RATES* 📊\n\n`;
                msg += `🏹 *ADVENTURE DROPS (v3.4.0):*\n`;
                msg += `• 🏹 *Hunt:* 9% Chance (Max Legendary)\n`;
                msg += `• 🏰 *Dungeon:* 15% Chance (Mythic at Lvl 30+)\n`;
                msg += `• 👹 *Miniboss:* 15% Chance (Legendary Drop)\n`;
                msg += `• 👺 *World Boss:* 36% Mythic | 100% Tier 9 Mat\n`;
                msg += `• 📜 *Daily Quest:* 18% Bonus Item (Ultra Rare)\n\n`;
                msg += `⚒️ *ENHANCEMENT SUCCESS:*\n`;
                msg += `• +1 s/d +3: *100%*\n`;
                msg += `• +4 s/d +6: *70%*\n`;
                msg += `• +7 s/d +9: *40%*\n`;
                msg += `• +10 (MAX): *15%*\n\n`;
                msg += `_Note: Gagal tidak menurunkan level slot, tapi material hancur._`;
                break;
            case 'rarity':
                msg = `💎 *ITEM RARITY & DROP RATE* 💎\n\n`;
                Object.entries(RARITY).forEach(([key, info]) => {
                    const rate = (info.chance * 100).toFixed(4); // Use more precision
                    msg += `${info.emoji} *${info.name}*\n`;
                    msg += `   📊 Global Chance: ${rate}%\n`;
                    msg += `   📝 Ket: ${getEx(key)}\n\n`;
                });
                break;
            
            case 'class':
                msg = `🛡️ *RPG CLASSES* 🛡️\n\n`;
                msg += `⚔️ *WARRIOR*\n   Stat: Tinggi HP & DEF. Cocok untuk tanking.\n\n`;
                msg += `🪄 *MAGE*\n   Stat: Tinggi MP & ATK. Ahli sihir penghancur.\n\n`;
                msg += `🏹 *ARCHER*\n   Stat: Seimbang. Serangan jarak jauh yang stabil.\n\n`;
                msg += `👤 *ASSASSIN*\n   Stat: Sangat Tinggi ATK, rendah DEF. Mematikan.\n\n`;
                msg += `_Gunakan *.startrpg* untuk memilih._`;
                break;

            case 'craft':
                msg = `⚒️ *CRAFTING SYSTEM* ⚒️\n\n`;
                msg += `Kamu bisa membuat item kuat dengan menggabungkan material.\n\n`;
                msg += `1. Cek resep: *.recipes*\n`;
                msg += `2. Siapkan bahan & koin.\n`;
                msg += `3. Ketik: *.craft [nama barang]*\n\n`;
                msg += `_Contoh: .craft iron saber_`;
                break;

            case 'trade':
                msg = `🤝 *TRADE SYSTEM* 🤝\n\n`;
                msg += `Tukarkan itemmu dengan aman antar pemain.\n\n`;
                msg += `Format: *.trade @tag [BarangKamu] [Qty] [BarangDia] [Qty]*\n\n`;
                msg += `_Contoh: .trade @Azzam iron_ore 5 potion_s 2_`;
                break;

            case 'death':
                msg = `⚰️ *DEATH SYSTEM* ⚰️\n\n`;
                msg += `Jika HP mencapai 0, karaktermu akan mati!\n\n`;
                msg += `*Pilihan saat mati:*\n`;
                msg += `1. *.revive*: Bayar 20.000 Coins untuk bangkit (Darah Penuh).\n`;
                msg += `2. *.resetchar*: Mengulang dari nol (Gratis).\n\n`;
                msg += `_Sediakan koin untuk berjaga-jaga!_`;
                break;

            default:
                msg = `❌ Topik *${sub}* tidak ditemukan.`;
        }

        await sock.sendMessage(from, { text: msg });
    }
};

function getEx(rarity) {
    const desc = {
        COMMON: "Mudah ditemukan di mana saja.",
        UNCOMMON: "Barang standar petualang.",
        RARE: "Cukup sulit didapat, stat bagus.",
        ULTRA_RARE: "Sangat langka dan kuat.",
        LEGENDARY: "Item ksatria legendaris.",
        MYTHIC: "Hanya dimiliki oleh para Dewa."
    };
    return desc[rarity] || "";
}
