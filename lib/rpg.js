import { items } from './items.js';

/**
 * RPG Utility: Calculate Total Stats (Base + Equipment + Enhancements)
 */
export const calculateTotalStats = (userData) => {
    // 0. GOD MODE BASE (Additive Power)
    let godAtk = 0;
    let godDef = 0;
    if (userData.godMode) {
        godAtk = 1000000000; // +1B Base God ATK
        godDef = 1000000000; // +1B Base God DEF
    }

    // 0. Apply Level-based Base Stat Scaling (Balanced Economy)
    const currentLevel = Math.max(1, userData.level || 1);
    
    // Base Stats (Constant)
    const baseAtk = 15;
    const baseDef = 25;
    const baseHp = 100;
    const baseMp = 50;

    // Scaling Logic: Base + (Level-1) * Growth (Balanced for Sultan Economy)
    // Dikecilkan lagi agar stat dasar tidak terlalu "gede" di level rendah
    let totalAtk = baseAtk + ((currentLevel - 1) * 10) + godAtk;
    let totalDef = baseDef + ((currentLevel - 1) * 10) + godDef;
    let maxHp = baseHp + ((currentLevel - 1) * 50) + (userData.godMode ? 999999999 : 0);
    let maxMp = baseMp + ((currentLevel - 1) * 20) + (userData.godMode ? 999999 : 0);

    // 1. Add Equipment Stats & Check Passives
    const weapon = items.find(it => it.id === userData.equipped?.weapon);
    const armor = items.find(it => it.id === userData.equipped?.armor);
    const acc = items.find(it => it.id === userData.equipped?.acc);
    
    // Bonus Level Multiplier: +0.1% per level (Additive)
    let atkMultiplier = 1 + (currentLevel * 0.001);
    let defMultiplier = 1 + (currentLevel * 0.001);
    let hpMultiplier = 1 + (currentLevel * 0.001);

    // --- EQUIPMENT PASSIVES ---
    const checkPassives = (item) => {
        if (!item || item.rarity !== 'MYTHIC') return;
        
        // Stat-based passives (applied here)
        if (item.id === 'omega_core') { atkMultiplier += 0.15; defMultiplier += 0.15; }
        if (item.id === 'astral_plate') { defMultiplier += 0.30; }
        if (item.id === 'god_vest') { hpMultiplier += 0.20; }
        if (item.id === 'universe_guard') { defMultiplier += 0.50; }
        if (item.id === 'world_ender' && userData.hp < (maxHp * 0.2)) { atkMultiplier += 0.50; }
    };

    [weapon, armor, acc].forEach(checkPassives);

    if (weapon) {
        totalAtk += (weapon.attr.atk || 0);
        totalDef += (weapon.attr.def || 0);
        maxHp += (weapon.attr.hp || 0);
        maxMp += (weapon.attr.mp || 0);
    }
    if (armor) {
        totalAtk += (armor.attr.atk || 0);
        totalDef += (armor.attr.def || 0);
        maxHp += (armor.attr.hp || 0);
        maxMp += (armor.attr.mp || 0);
    }
    if (acc) {
        totalAtk += (acc.attr.atk || 0);
        totalDef += (acc.attr.def || 0);
        maxHp += (acc.attr.hp || 0);
        maxMp += (acc.attr.mp || 0);
    }

    // --- TEMPORARY BUFFS (TRIAL EFFECTS) ---
    const now = Date.now();
    const buffs = userData.buffs || [];
    buffs.forEach(buff => {
        if (buff.expiry > now) {
            if (buff.type === 'atk') atkMultiplier += buff.value;
            if (buff.type === 'def') defMultiplier += buff.value;
            if (buff.type === 'hp') hpMultiplier += buff.value;
        }
    });

    // 2. Add Enhancement Bonuses (Percentage of Item Stats)
    const enh = userData.enhancements || { weapon: 0, armor: 0, acc: 0 };
    
    if (weapon) {
        totalAtk += Math.floor((weapon.attr.atk || 0) * (enh.weapon * 0.02));
    }
    if (armor) {
        totalDef += Math.floor((armor.attr.def || 0) * (enh.armor * 0.02));
    }
    if (acc) {
        totalAtk += Math.floor((acc.attr.atk || 0) * (enh.acc * 0.02));
        totalDef += Math.floor((acc.attr.def || 0) * (enh.acc * 0.02));
    }

    // Apply Final Multipliers
    totalAtk = Math.floor(totalAtk * atkMultiplier);
    totalDef = Math.floor(totalDef * defMultiplier);
    maxHp = Math.floor(maxHp * hpMultiplier);

    // Final God Multiplier (10x all stats)
    if (userData.godMode) {
        totalAtk *= 10;
        totalDef *= 10;
        maxHp *= 10;
    }

    return { atk: totalAtk, def: totalDef, maxHp, maxMp, multipliers: { atk: atkMultiplier, def: defMultiplier } };
};

/**
 * RPG Utility: Sync Player Stats (Ensure HP doesn't exceed MaxHP, etc)
 */
export const syncPlayerStats = (userData) => {
    const stats = calculateTotalStats(userData);
    if (userData.hp === undefined || userData.hp === null) userData.hp = stats.maxHp;
    if (userData.mp === undefined || userData.mp === null) userData.mp = stats.maxMp;
    
    // Cap to Max
    userData.hp = Math.min(userData.hp, stats.maxHp);
    userData.mp = Math.min(userData.mp, stats.maxMp);
    
    return userData;
};

/**
 * RPG Utility: Get Level-up Benefit Description
 */
export const getLevelBenefit = (level) => {
    const milestones = [
        { lvl: 10, text: "🔓 UNLOCK: Mini Boss (.miniboss) & World Boss Entry!" },
        { lvl: 25, text: "🔓 UNLOCK: Dungeon Tier 2 & Material Tier 3!" },
        { lvl: 45, text: "🔓 UNLOCK: Dungeon Tier 3 & Material Tier 5!" },
        { lvl: 70, text: "🔓 UNLOCK: Dungeon Tier 4 & Material Tier 7!" },
        { lvl: 85, text: "🔓 UNLOCK: Final Dungeon Tier & Mythic Hunt Drops!" },
        { lvl: 90, text: "👑 MAX LEVEL: Kamu telah mencapai puncak kekuatan Hero!" }
    ];

    const achieved = milestones.filter(m => level >= m.lvl).pop();
    let base = `✨ Stat Dasar (ATK/DEF) & Bonus Multiplier (+0.1%/Lvl) meningkat!`;
    
    if (achieved && level === achieved.lvl) {
        return `${base}\n${achieved.text}`;
    }
    
    return base;
};

/**
 * Combat Helper: Apply Mythic & Special Effects during a hit
 * @param {Object} attacker - Player or Monster data
 * @param {Object} defender - Player or Monster data
 * @param {Number} damage - Base damage calculated
 */
export const applyCombatEffects = (attacker, defender, damage) => {
    let result = {
        damage: damage,
        lifesteal: 0,
        reflect: 0,
        ignoreDef: 0,
        mirror: false,
        crit: false,
        logs: []
    };

    // 1. Attacker Effects (Weapon/Acc)
    const weaponId = attacker.equipped?.weapon;
    const accId = attacker.equipped?.acc;
    
    // - God Slayer: Executioner
    if (weaponId === 'god_slayer' && (defender.hp / defender.maxHp) < 0.3) {
        result.damage = Math.floor(result.damage * 1.2);
        result.logs.push("🔴 [EXECUTIONER] Damage +20%!");
    }

    // - Void Reaver: Ignore Def
    if (weaponId === 'void_reaver') {
        result.ignoreDef = 0.25;
        result.logs.push("🌌 [VOID] Ignore 25% DEF!");
    }

    // - Soul Stealer: Lifesteal
    if (weaponId === 'soul_stealer') {
        result.lifesteal = Math.floor(result.damage * 0.10);
    }

    // - Void Mirror: Mirror Image
    if (accId === 'void_mirror' && Math.random() < 0.3) {
        result.mirror = true;
        result.logs.push("🪞 [MIRROR] Dual Strike!");
    }

    // - Eye of Truth: Crit Rate
    if (accId === 'eye_of_truth' && Math.random() < 0.2) {
        result.damage = Math.floor(result.damage * 1.5);
        result.crit = true;
        result.logs.push("✨ [CRIT] Massive Damage!");
    }

    // 2. Defender Effects (Armor)
    const armorId = defender.equipped?.armor;

    // - Chaos Armor: Reflect
    if (armorId === 'chaos_armor') {
        result.reflect = Math.floor(result.damage * 0.25);
    }

    return result;
};
