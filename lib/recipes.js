/**
 * Recipe List V2.0 - Antigravity Crafting System (REBALANCED)
 * Format: { result: 'item_id', materials: { material_id: count }, money: cost, desc: 'description' }
 * Cost is usually 30-50% of shop price, but requires materials.
 */

export const recipes = [
    // --- 🧪 POTIONS ---
    { 
        result: 'potion_m', 
        materials: { 'potion_s': 2, 'glass_shard': 5 }, 
        money: 0.5,
        desc: 'Ramuan menengah untuk pemulihan yang lebih baik.'
    },
    { 
        result: 'potion_l', 
        materials: { 'potion_m': 2, 'crystal_dust': 10 }, 
        money: 1.5,
        desc: 'Ramuan besar hasil pemurnian kristal.'
    },

    // --- ⚔️ SWORDS ---
    { 
        result: 'gladius', 
        materials: { 'wood_sword': 1, 'iron_ore': 15 }, 
        money: 1,
        desc: 'Tempa pedang kayu latihanmu menjadi pedang besi pendek.'
    },
    { 
        result: 'iron_saber', 
        materials: { 'gladius': 1, 'iron_ore': 30, 'steel_ingot': 5 }, 
        money: 4,
        desc: 'Saber besi standar dengan ketajaman yang ditingkatkan.'
    },
    { 
        result: 'steel_katana', 
        materials: { 'iron_saber': 1, 'steel_ingot': 45, 'titanium_ore': 25 }, 
        money: 45,
        desc: 'Katana baja murni dengan campuran titanium yang sangat kuat.'
    },
    { 
        result: 'claymore', 
        materials: { 'steel_katana': 1, 'platinum_ore': 50, 'obsidian_ore': 35, 'essence_fire': 5 }, 
        money: 120,
        desc: 'Pedang raksasa penghancur pertahanan musuh dengan inti api.'
    },
    { 
        result: 'excalibur', 
        materials: { 'claymore': 1, 'mythril_ingot': 150, 'adamantine_ore': 85, 'angelic_soul': 1 }, 
        money: 850,
        desc: 'Pedang suci legendaris yang memancarkan cahaya raja sejati.'
    },

    // --- 🛡️ ARMORS ---
    { 
        result: 'cloth_tunic', 
        materials: { 'traveler_robe': 2, 'thin_leather': 10 }, 
        money: 0.8,
        desc: 'Tunik kain berlapis kulit tipis.'
    },
    { 
        result: 'leather_armor', 
        materials: { 'cloth_tunic': 1, 'thick_hide': 20 }, 
        money: 3.5,
        desc: 'Zirah kulit binatang yang tangguh.'
    },
    { 
        result: 'iron_plate', 
        materials: { 'leather_armor': 1, 'scrap_metal': 80, 'steel_plate_mat': 45 }, 
        money: 65,
        desc: 'Lempeng besi padat untuk perlindungan maksimal.'
    },
    { 
        result: 'knight_armor', 
        materials: { 'iron_plate': 1, 'heavy_steel': 120, 'enchanted_fabric': 60, 'royal_seal': 5 }, 
        money: 450,
        desc: 'Zirah ksatria kerajaan yang sangat legendaris.'
    },

    // --- 💍 ACCESSORIES ---
    { 
        result: 'copper_brace', 
        materials: { 'stone_amulet': 1, 'glass_shard': 15 }, 
        money: 5,
        desc: 'Gelang tembaga penambah pertahanan diri.'
    },
    { 
        result: 'iron_ring', 
        materials: { 'copper_brace': 1, 'crystal_dust': 20, 'ruby_chip': 10 }, 
        money: 12,
        desc: 'Cincin besi standar dengan kekuatan mana.'
    },
    { 
        result: 'gold_ring', 
        materials: { 'iron_ring': 1, 'sapphire_gem': 45, 'emerald_gem': 30, 'pure_gold': 10 }, 
        money: 650,
        desc: 'Cincin emas murni dengan batu permata langka kerajaan.'
    },

    // --- 🪓 AXES ---
    { 
        result: 'iron_axe', 
        materials: { 'stone_hatchet': 1, 'iron_ore': 20 }, 
        money: 1.2,
        desc: 'Tempa kapak batu menjadi kapak besi yang lebih kuat.'
    },
    { 
        result: 'battle_axe', 
        materials: { 'iron_axe': 1, 'steel_ingot': 15, 'iron_ore': 40 }, 
        money: 8,
        desc: 'Kapak perang dengan keseimbangan sempurna.'
    },
    { 
        result: 'executioner_axe', 
        materials: { 'battle_axe': 1, 'platinum_ore': 60, 'obsidian_shard': 30, 'demon_horn': 10 }, 
        money: 180,
        desc: 'Kapak algojo yang dingin dan mematikan.'
    },
    { 
        result: 'leviathan_axe', 
        materials: { 'executioner_axe': 1, 'adamantine_ore': 100, 'celestial_ore': 50, 'void_essence': 25 }, 
        money: 1200,
        desc: 'Kapak legendaris es yang bisa dipanggil kembali.'
    },

    // --- 🔱 SPEARS ---
    { 
        result: 'iron_spear', 
        materials: { 'short_spear': 1, 'iron_ore': 20, 'wood_log': 10 }, 
        money: 1.5,
        desc: 'Tombak besi standar dengan jangkauan lebih baik.'
    },
    { 
        result: 'halberd', 
        materials: { 'iron_spear': 1, 'steel_ingot': 20, 'bronze_bar': 15 }, 
        money: 12,
        desc: 'Gabungan kapak dan tombak untuk pertempuran jarak menengah.'
    },
    { 
        result: 'dragon_spear', 
        materials: { 'halberd': 1, 'dragon_bone': 40, 'phoenix_ash': 20, 'ruby_gem': 35 }, 
        money: 200,
        desc: 'Tombak pembantai naga dengan racun maut.'
    },
    { 
        result: 'gae_bolg', 
        materials: { 'dragon_spear': 1, 'star_dust': 80, 'void_essence': 40, 'chaos_matter': 5 }, 
        money: 1500,
        desc: 'Tombak kutukan darah yang selalu mengenai jantung musuh.'
    },

    // --- 💍 HIGH-TIER ACCESSORIES ---
    { 
        result: 'jade_pendant', 
        materials: { 'gold_ring': 1, 'emerald_gem': 50, 'spirit_shard': 20 }, 
        money: 85,
        desc: 'Liontin giok kuno dengan aliran energi yang kuat.'
    },
    { 
        result: 'dragon_eye', 
        materials: { 'jade_pendant': 1, 'dragon_bone': 30, 'diamond_gem': 25, 'nebula_crystal': 5 }, 
        money: 350,
        desc: 'Mata naga yang memberi pandangan tembus pandang.'
    },
    { 
        result: 'star_fragment', 
        materials: { 'dragon_eye': 1, 'star_dust': 60, 'celestial_ore': 30, 'titan_blood': 15 }, 
        money: 900,
        desc: 'Pecahan bintang jatuh dengan kekuatan kosmik.'
    }
];
