export const regions = [
    { 
        name: "🍀 Hutan Pemula", 
        minLvl: 1, 
        monsters: [
            { name: "Slime", emoji: "🟢", hp: 45, atk: 5, def: 2, xp: [35, 55], money: [15, 35] },
            { name: "Wild Rabbit", emoji: "🐰", hp: 60, atk: 8, def: 1, xp: [40, 65], money: [30, 65] },
            { name: "Goblin Scout", emoji: "👺", hp: 85, atk: 12, def: 5, xp: [65, 100], money: [55, 120] }
        ] 
    },
    { 
        name: "🌵 Gurun Tandus", 
        minLvl: 5, 
        monsters: [
            { name: "Scorpion", emoji: "🦂", hp: 250, atk: 25, def: 20, xp: [100, 180], money: [120, 250] },
            { name: "Sand Snake", emoji: "🐍", hp: 300, atk: 35, def: 15, xp: [120, 220], money: [250, 450] },
            { name: "Desert Bandit", emoji: "👤", hp: 450, atk: 50, def: 25, xp: [180, 350], money: [450, 850] }
        ] 
    },
    { 
        name: "🌫️ Lembah Berkabut", 
        minLvl: 15, 
        monsters: [
            { name: "Ghost Knight", emoji: "👻", hp: 850, atk: 110, def: 60, xp: [400, 850], money: [1500, 3500] },
            { name: "Mist Wraith", emoji: "🌫️", hp: 750, atk: 140, def: 40, xp: [500, 1000], money: [2500, 5500] },
            { name: "Ancient Golem", emoji: "🗿", hp: 1500, atk: 80, def: 150, xp: [750, 1500], money: [4500, 8500] }
        ] 
    },
    { 
        name: "❄️ Puncak Salju", 
        minLvl: 30, 
        monsters: [
            { name: "Yeti", emoji: "❄️", hp: 2800, atk: 320, def: 200, xp: [1500, 3200], money: [12000, 25000] },
            { name: "Ice Dragonling", emoji: "🐲", hp: 3500, atk: 450, def: 250, xp: [2000, 4500], money: [25000, 55000] },
            { name: "Frost Mage", emoji: "🧙‍♂️", hp: 2500, atk: 600, def: 120, xp: [1800, 3800], money: [45000, 95000] }
        ] 
    },
    { 
        name: "🧪 Rawa Beracun", 
        minLvl: 45, 
        monsters: [
            { name: "Hydra", emoji: "🐍", hp: 7500, atk: 900, def: 500, xp: [4500, 8500], money: [125000, 250000] },
            { name: "Toxic Toade", emoji: "🐸", hp: 6000, atk: 1100, def: 350, xp: [3800, 7500], money: [185000, 450000] },
            { name: "Plague Doctor", emoji: "🎭", hp: 7500, atk: 1300, def: 450, xp: [6000, 12000], money: [250000, 650000] }
        ] 
    },
    { 
        name: "💎 Gua Kristal", 
        minLvl: 60, 
        monsters: [
            { name: "Crystal Golem", emoji: "💎", hp: 18000, atk: 2500, def: 1200, xp: [12000, 25000], money: [850000, 1850000] },
            { name: "Gem Devourer", emoji: "👾", hp: 15000, atk: 3000, def: 800, xp: [15000, 30000], money: [1250000, 3500000] },
            { name: "Diamond Spider", emoji: "🕷️", hp: 20000, atk: 2800, def: 1800, xp: [18000, 35000], money: [2500000, 5500000] }
        ] 
    },
    { 
        name: "🔥 Gerbang Neraka", 
        minLvl: 80, 
        monsters: [
            { name: "Demon Lord", emoji: "👹", hp: 45000, atk: 5500, def: 2800, xp: [35000, 75000], money: [8500000, 18500000] },
            { name: "Abyssal Knight", emoji: "🤺", hp: 55000, atk: 6500, def: 3800, xp: [45000, 95000], money: [12500000, 35000000] },
            { name: "Hell Hound", emoji: "🐕", hp: 35000, atk: 8000, def: 1500, xp: [38000, 85000], money: [25000000, 65000000] }
        ] 
    },
    { 
        name: "🌌 The Void (ENDGAME)", 
        minLvl: 95, 
        monsters: [
            { name: "Void Stalker", emoji: "👁️", hp: 100000, atk: 10000, def: 5000, xp: [85000, 180000], money: [85000000, 185000000] },
            { name: "Entropy God", emoji: "🌑", hp: 200000, atk: 13000, def: 7000, xp: [150000, 350000], money: [150000000, 450000000] },
            { name: "Dimension Eater", emoji: "🌀", hp: 150000, atk: 18000, def: 4000, xp: [125000, 250000], money: [250000000, 850000000] }
        ] 
    }
];

export const dungeonTiers = [
    { 
        minLvl: 1, 
        locations: [
            { name: "🌑 Gua Bayangan", boss: "Shadow Lurker", hp: 850, atk: 55, def: 25, money: [2500, 8500], xp: [1200, 2500] },
            { name: "🕸️ Sarang Laba-laba", boss: "Brood Mother", hp: 750, atk: 65, def: 20, money: [4500, 12500], xp: [1500, 3500] }
        ] 
    },
    { 
        minLvl: 15, 
        locations: [
            { name: "⚰️ Makam Terlupakan", boss: "Lich King", hp: 6500, atk: 650, def: 250, money: [85000, 250000], xp: [6500, 15000] },
            { name: "🏰 Kastil Berhantu", boss: "Dread Knight", hp: 8500, atk: 550, def: 350, money: [125000, 450000], xp: [8500, 18000] }
        ] 
    },
    { 
        minLvl: 40, 
        locations: [
            { name: "🌌 Dimensi Kosong", boss: "Void Reaver", hp: 25000, atk: 2800, def: 1200, money: [850000, 2500000], xp: [65000, 150000] },
            { name: "🎭 Teater Ilusi", boss: "Mirror Jester", hp: 22000, atk: 3500, def: 850, money: [1250000, 4500000], xp: [85000, 180000] }
        ] 
    },
    { 
        minLvl: 70, 
        locations: [
            { name: "🔥 Jantung Gunung", boss: "Magma Core", hp: 150000, atk: 12000, def: 6500, money: [15000000, 45000000], xp: [250000, 550000] },
            { name: "⚡ Menara Badai", boss: "Storm Sovereign", hp: 120000, atk: 15000, def: 4500, money: [25000000, 85000000], xp: [350000, 750000] }
        ] 
    },
    { 
        minLvl: 90, 
        locations: [
            { name: "🏛️ Kuil Dewa Kuno", boss: "Ancient One", hp: 1500000, atk: 35000, def: 18000, money: [150000000, 450000000], xp: [650000, 1500000] },
            { name: "🌠 Gerbang Galaksi", boss: "Star Devourer", hp: 2500000, atk: 55000, def: 12000, money: [350000000, 950000000], xp: [1500000, 3500000] }
        ] 
    }
];

export const bosses = [
    { name: "🔥 INFERNO DRAGON", hp: 5000000, atk: 85000, def: 35000, rewards: [150000, 450000], weight: 35 },
    { name: "🐙 KRAKEN OF DEEP", hp: 25000000, atk: 250000, def: 120000, rewards: [1500000, 4500000], weight: 20 },
    { name: "💀 ANCIENT LICH", hp: 120000000, atk: 850000, def: 450000, rewards: [8500000, 25000000], weight: 15 },
    { name: "🗿 COLOSSUS RHODOS", hp: 500000000, atk: 2500000, def: 1500000, rewards: [45000000, 125000000], weight: 12 },
    { name: "⚔️ WAR GOD ARES", hp: 1500000000, atk: 8500000, def: 4500000, rewards: [150000000, 450000000], weight: 10 },
    { name: "🌠 COSMIC TITAN", hp: 4500000000, atk: 25000000, def: 12000000, rewards: [550000000, 1500000000], weight: 5 },
    { name: "🌌 VOID ENTITY", hp: 15000000000, atk: 85000000, def: 45000000, rewards: [1500000000, 4500000000], weight: 3 }
];
