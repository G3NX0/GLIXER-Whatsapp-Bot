/**
 * Visual Utilities for RPG Combat - Antigravity
 */

/**
 * Generates a visual progress bar (e.g., [████░░░░])
 * @param {number} current Current value
 * @param {number} max Maximum value
 * @param {number} size Number of segments
 * @param {string} filled Char for filled segment
 * @param {string} empty Char for empty segment
 */
export const generateBar = (current, max, size = 10, filled = '█', empty = '░') => {
    const percentage = Math.min(Math.max(current / max, 0), 1);
    const filledSize = Math.round(percentage * size);
    const emptySize = size - filledSize;
    return `[${filled.repeat(filledSize)}${empty.repeat(emptySize)}]`;
};

/**
 * Formats a health/shield display
 */
export const formatLife = (hp, maxHp, shield = 0, maxShield = 0, isMonster = false) => {
    const hpBar = generateBar(hp, maxHp, 8, '❤️', '🖤');
    let res = `${hpBar} ${Math.ceil(hp).toLocaleString()} / ${maxHp.toLocaleString()} HP`;
    if (maxShield > 0) {
        const shieldEmoji = isMonster ? '🔮' : '🛡️';
        const emptyEmoji = isMonster ? '🔘' : '🔘';
        const shBar = generateBar(shield, maxShield, 8, shieldEmoji, emptyEmoji);
        res += `\n${shBar} ${Math.ceil(shield).toLocaleString()} / ${maxShield.toLocaleString()} SHIELD`;
    }
    return res;
};

/**
 * Handles complex combat turn logic with shield absorption
 */
export const processTurn = (attackerAtk, targetDef, targetHP, targetShield, divisor = 100000) => {
    let dmgRaw = attackerAtk * (divisor / (divisor + (targetDef || 0)));
    dmgRaw = Math.max(dmgRaw, attackerAtk * 0.01); // Min 1% damage
    const dmg = Math.floor(dmgRaw * (0.9 + Math.random() * 0.2));

    let finalHP = targetHP;
    let finalShield = targetShield;
    let hitShield = 0;
    let hitHP = 0;

    if (finalShield > 0) {
        if (dmg <= finalShield) {
            finalShield -= dmg;
            hitShield = dmg;
        } else {
            hitShield = finalShield;
            hitHP = dmg - finalShield;
            finalShield = 0;
            finalHP -= hitHP;
        }
    } else {
        hitHP = dmg;
        finalHP -= hitHP;
    }

    return {
        totalDmg: dmg,
        hitShield,
        hitHP,
        newHP: Math.max(0, finalHP),
        newShield: Math.max(0, finalShield)
    };
};

/**
 * Dynamically scales monster stats based on player's current strength.
 * Ensures the fight is never too easy (one-shot) or too hard.
 */
export const scaleMonsterStats = (baseMonster, playerStats, playerLevel, multiplier = 1) => {
    // Safety check for playerStats
    const pAtk = playerStats?.atk || 10;
    const pMaxHp = playerStats?.maxHp || 100;
    const pDef = playerStats?.def || 0;
    const pLvl = playerLevel || 1;

    // 1. Level-based scaling (Slightly more aggressive for high levels)
    const levelFactor = 1 + (pLvl * pLvl * 0.175 * multiplier);

    // 2. Stat-based scaling (Safety Net for Sultan Economy)
    const minHp = pAtk * 2.1;
    const minAtk = pMaxHp * 0.084;

    return {
        ...baseMonster,
        hp: Math.max(Math.floor((baseMonster.hp || 100) * levelFactor), Math.floor(minHp)),
        atk: Math.max(Math.floor((baseMonster.atk || 10) * levelFactor), Math.floor(minAtk)),
        def: Math.max(Math.floor((baseMonster.def || 5) * levelFactor), Math.floor(pDef * 0.175)),
        shield: Math.max(Math.floor((baseMonster.def || 5) * levelFactor * 1.4), Math.floor(pDef * 0.49), Math.floor(pAtk * 0.35))
    };
};
