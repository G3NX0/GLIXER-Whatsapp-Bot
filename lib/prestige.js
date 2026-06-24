/**
 * Glixer RPG Prestige System
 * Defines Ranks, Titles, and their Requirements/Bonuses
 */

export const RANKS = [
    { id: 'bronze', name: '🟤 BRONZE', minPower: 0, bonus: 1.0 },
    { id: 'silver', name: '⚪ SILVER', minPower: 5000, bonus: 1.05 },
    { id: 'gold', name: '🟡 GOLD', minPower: 25000, bonus: 1.10 },
    { id: 'platinum', name: '💎 PLATINUM', minPower: 100000, bonus: 1.20 },
    { id: 'diamond', name: '🔷 DIAMOND', minPower: 500000, bonus: 1.35 },
    { id: 'master', name: '🔮 MASTER', minPower: 2000000, bonus: 1.50 },
    { id: 'grandmaster', name: '🔥 GRANDMASTER', minPower: 10000000, bonus: 1.75 },
    { id: 'challenger', name: '⚡ CHALLENGER', minPower: 50000000, bonus: 2.0 },
    { id: 'legend', name: '👑 LEGEND', minPower: 250000000, bonus: 2.5 },
    { id: 'mythic', name: '🔴 MYTHIC', minPower: 1000000000, bonus: 4.0 }
];

export const TITLES = [
    { id: 'beginner', name: 'Adventurer Novice', req: 'None', bonusAtk: 0 },
    { id: 'hunter', name: 'Expert Hunter', req: '100 Hunt wins', bonusAtk: 50 },
    { id: 'dungeon_master', name: 'Dungeon Master', req: '50 Dungeon wins', bonusDef: 50 },
    { id: 'slayer', name: 'Monster Slayer', req: 'Level 50', bonusAtk: 200 },
    { id: 'rich', name: 'The Millionaire', req: 'Have 1M Money', bonusAtk: 0 },
    { id: 'collector', name: 'Mythic Collector', req: 'Own 5 Mythic items', bonusAtk: 500 },
    { id: 'titan', name: 'Titan of Glixer', req: 'Power Level 1M', bonusAtk: 1000, bonusDef: 1000 },
    { id: 'god_hand', name: 'God Hand', req: 'Enhance item to +20', bonusAtk: 5000 },
    { id: 'void_walker', name: 'Void Walker', req: 'Win 10 Minibosses', bonusAtk: 2500 },
    { id: 'emperor', name: 'Glixer Emperor', req: 'Defeat Final Boss 10x', bonusAtk: 15000, bonusDef: 15000 },
    { id: 'untouchable', name: 'The Untouchable', req: 'Def 1M+', bonusDef: 20000 },
    { id: 'world_ender', name: 'World Ender', req: 'Win all Quest stages', bonusAtk: 50000 }
];

/**
 * Get Rank based on Power Level
 */
export const getRankByPower = (power) => {
    return [...RANKS].reverse().find(r => power >= r.minPower) || RANKS[0];
};

/**
 * Format Title display
 */
export const formatPlayerName = (name, titleId) => {
    const title = TITLES.find(t => t.id === titleId);
    return title ? `[${title.name}] ${name}` : name;
};
