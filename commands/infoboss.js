export default {
    name: 'infoboss',
    execute: async (sock, sender, args, { from, db }) => {
        const settings = db.getSettings();
        const bossLevel = settings.bossLevel || 1;
        const scale = 1 + (bossLevel * 0.1);

        const bosses = [
            { name: "🔥 INFERNO DRAGON", hp: 20000, atk: 300, def: 150, lvl: 10, tier: "Normal", ability: "Semburan Api (Burn Damage)" },
            { name: "🐙 KRAKEN OF DEEP", hp: 60000, atk: 650, def: 350, lvl: 25, tier: "Elite", ability: "Lilitan Tentakel (Stun Chance)" },
            { name: "💀 ANCIENT LICH", hp: 250000, atk: 1500, def: 800, lvl: 45, tier: "Legendary", ability: "Life Steal & Curse" },
            { name: "🗿 COLOSSUS RHODOS", hp: 800000, atk: 4500, def: 2000, lvl: 70, tier: "Mythical", ability: "Earthquake (Massive AoE)" },
            { name: "🌌 VOID ENTITY", hp: 2500000, atk: 12000, def: 6000, lvl: 85, tier: "Godly", ability: "Dimension Warp (Insta-Death Chance)" }
        ];

        let msg = `👹 *WORLD BOSS ENCYCLOPEDIA* 👹\n`;
        msg += `📈 *Global Boss Level: ${bossLevel}/500*\n`;
        msg += `_(Stat Boss meningkat 10% setiap level)_\n\n`;

        bosses.forEach((b, i) => {
            const sHP = Math.floor(b.hp * scale);
            const sAtk = Math.floor(b.atk * scale);
            const sDef = Math.floor(b.def * scale);

            msg += `${i + 1}. *${b.name}*\n`;
            msg += `   📊 Tier: ${b.tier}\n`;
            msg += `   🎖️ Min Player Lvl: ${b.lvl}\n`;
            msg += `   ❤️ HP: ${sHP.toLocaleString()}\n`;
            msg += `   ⚔️ ATK: ${sAtk.toLocaleString()} | 🛡️ DEF: ${sDef.toLocaleString()}\n`;
            msg += `   ⚡ Ability: ${b.ability}\n\n`;
        });

        msg += `_Gunakan *.boss* untuk menantang bos sesuai levelmu._`;

        await sock.sendMessage(from, { text: msg });
    }
};
