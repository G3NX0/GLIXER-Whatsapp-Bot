import fs from 'fs';

const DB_PATH = './database.json';

// --- IN-MEMORY CACHE (V12) ---
// Loading DB into memory once to prevent redundant file IO bottleneck
let cache = { users: {}, groups: {}, chats: {}, market: [], bounties: [], settings: {}, statistics: { commands: {}, totalMessages: 0 } };

const db = {
    load: () => {
        if (!fs.existsSync(DB_PATH)) {
            db.save();
            return;
        }
        try {
            const data = JSON.parse(fs.readFileSync(DB_PATH));
            cache = { ...cache, ...data };
            console.log(`[DATABASE] Loaded successfully (${Object.keys(cache.users).length} users)`);
        } catch (e) {
            console.error('[DATABASE ERROR] Failed to parse JSON, starting fresh.');
        }
    },
    
    // Throttled Save: Hanya tulis ke disk maksimal sekali setiap 5 detik
    // Ini mencegah lag parah saat banyak user spam command sekaligus
    saveTimeout: null,
    save: () => {
        if (db.saveTimeout) return;
        
        db.saveTimeout = setTimeout(() => {
            try {
                fs.writeFileSync(DB_PATH, JSON.stringify(cache, null, 2));
                // console.log('[DATABASE] Disk sync completed.');
            } catch (err) {
                console.error('[DATABASE SAVE ERROR]', err.message);
            }
            db.saveTimeout = null;
        }, 5000); // 5 Detik Delay
    },
    
    // Force Save: Gunakan saat bot akan dimatikan
    saveNow: () => {
        if (db.saveTimeout) {
            clearTimeout(db.saveTimeout);
            db.saveTimeout = null;
        }
        fs.writeFileSync(DB_PATH, JSON.stringify(cache, null, 2));
    },
    read: () => {
        return cache;
    },
    write: (data) => {
        cache = data;
        db.save();
    },

    // Ambil atau buat user baru
    getUser: (jid, name = 'User') => {
        let data = db.read();
        
        // --- JID BRIDGING (NEW) ---
        // Mencari user berdasarkan ID asli atau ID yang tersimpan di field 'id'
        // Ini mencegah dual-identity antara LID dan PN
        let userJid = jid;
        const allUsers = Object.values(data.users);
        const existingUser = allUsers.find(u => u.id === jid || u.phone === jid.split('@')[0]);
        if (existingUser) userJid = existingUser.id;

        const defaultUser = {
            id: userJid,
            phone: userJid.split('@')[0],
            name: name,
            money: 100,
            xp: 0,
            level: 1,
            limit: 25,
            lastClaim: 0,
            role: 'Member 🥉',
            lastDaily: 0,
            class: 'None',
            hp: 100,
            maxHp: 100,
            mp: 50,
            maxMp: 50,
            atk: 15,
            def: 25,
            inventory: [
                { id: 'wood_sword', name: 'Wooden Sword', count: 1 },
                { id: 'leather_armor', name: 'Leather Armor', count: 1 }
            ],
            equipped: {
                weapon: 'wood_sword',
                armor: 'leather_armor',
                acc: null
            },
            enhancements: {
                weapon: 0,
                armor: 0,
                acc: 0
            },
            lastHunt: 0,
            loan: {
                amount: 0,
                borrowDate: 0,
                lastInterest: 0,
                daysUnpaid: 0
            },
            registered: false,
            registeredName: '',
            dmResponded: false,
            afk: { status: false, reason: '', time: 0 }
        };

        if (!data.users[userJid]) {
            data.users[userJid] = defaultUser;
            db.write(data);
        } else {
            // MERGE & FIX NULLS (V11)
            for (let key in defaultUser) {
                if (data.users[userJid][key] === undefined || data.users[userJid][key] === null) {
                    data.users[userJid][key] = defaultUser[key];
                }
            }
            
            // Sync specific nested structures
            if (!data.users[userJid].equipped) data.users[userJid].equipped = defaultUser.equipped;
            if (!data.users[userJid].enhancements) data.users[userJid].enhancements = defaultUser.enhancements;
            
            // Cap Level 90
            if (data.users[userJid].level > 90) data.users[userJid].level = 90;

            db.write(data); // SAVE THE MERGED DATA
        }
        return data.users[userJid];
    },

    updateUser: (jid, updates, overwrite = false) => {
        const data = db.read();
        
        // JID Bridging for Update
        let userJid = jid;
        const existingUser = Object.values(data.users).find(u => u.id === jid || u.phone === jid.split('@')[0]);
        if (existingUser) userJid = existingUser.id;

        if (data.users[userJid]) {
            if (overwrite) {
                data.users[userJid] = { ...updates, id: userJid, phone: userJid.split('@')[0] };
            } else {
                data.users[userJid] = { ...data.users[userJid], ...updates };
            }
            db.write(data);
        }
    },

    addItem: (jid, itemId, itemName, count = 1) => {
        const data = db.read();

        // JID Bridging
        let userJid = jid;
        const existingUser2 = Object.values(data.users).find(u => u.id === jid || u.phone === jid.split('@')[0]);
        if (existingUser2) userJid = existingUser2.id;

        const user = data.users[userJid];
        if (!user) return;

        // Handle legacy 3-arg calls: addItem(jid, itemName, count)
        // In this case itemName becomes a number (the count) and itemId is the name
        let finalId = itemId;
        let finalName = itemName;
        let finalCount = count;
        if (typeof itemName === 'number') {
            // Legacy call: addItem(jid, nameOrId, countNumber)
            finalId = String(itemId).toLowerCase().replace(/ /g, '_');
            finalName = String(itemId);
            finalCount = itemName;
        }

        if (!user.inventory) user.inventory = [];
        const itemIndex = user.inventory.findIndex(i => i.id === finalId);

        if (itemIndex > -1) {
            user.inventory[itemIndex].count += finalCount;
        } else {
            user.inventory.push({ id: finalId, name: finalName, count: finalCount });
        }
        db.write(data);
    },

    removeItem: (jid, itemId, count = 1) => {
        const data = db.read();

        // JID Bridging
        let userJid = jid;
        const existingUser = Object.values(data.users).find(u => u.id === jid || u.phone === jid.split('@')[0]);
        if (existingUser) userJid = existingUser.id;

        const user = data.users[userJid];
        if (!user) return;

        if (!user.inventory) return;
        const itemIndex = user.inventory.findIndex(i => i.id === itemId);

        if (itemIndex > -1) {
            user.inventory[itemIndex].count -= count;
            if (user.inventory[itemIndex].count <= 0) {
                user.inventory.splice(itemIndex, 1);
            }
            db.write(data);
        }
    },

    updateQuestProgress: (jid, type, amount = 1) => {
        const data = db.read();
        const user = data.users[jid];
        if (!user) return;

        const today = new Date().toLocaleDateString('id-ID');
        
        // Auto-Initialize Quests if missing or outdated
        if (!user.quests || user.quests.date !== today) {
            const allTasks = [
                { type: 'hunt', name: 'Pemanasan Monster', goal: 10, current: 0, reward: 150, done: false },
                { type: 'hunt', name: 'Pemburu Monster Biasa', goal: 30, current: 0, reward: 400, done: false },
                { type: 'hunt', name: 'Pemusnah Massal', goal: 50, current: 0, reward: 800, done: false },
                { type: 'hunt', name: 'Legenda Berburu', goal: 100, current: 0, reward: 2000, done: false },
                { type: 'miniboss', name: 'Penantang Maut', goal: 1, current: 0, reward: 500, done: false },
                { type: 'miniboss', name: 'Pembunuh Raksasa', goal: 3, current: 0, reward: 1800, done: false },
                { type: 'miniboss', name: 'Raja Penakluk', goal: 5, current: 0, reward: 4000, done: false },
                { type: 'gacha', name: 'Pencari Keberuntungan', goal: 2, current: 0, reward: 250, done: false },
                { type: 'gacha', name: 'Pecandu Gacha', goal: 5, current: 0, reward: 700, done: false },
                { type: 'duel', name: 'Latihan Tanding', goal: 1, current: 0, reward: 400, done: false },
                { type: 'duel', name: 'Gladiator Arena', goal: 3, current: 0, reward: 1500, done: false },
                { type: 'duel', name: 'Dewa Perang', goal: 5, current: 0, reward: 4500, done: false },
                { type: 'dungeon', name: 'Penjelajah Pemula', goal: 1, current: 0, reward: 600, done: false },
                { type: 'dungeon', name: 'Penyelam Kegelapan', goal: 3, current: 0, reward: 2000, done: false },
                { type: 'dungeon', name: 'Dungeon Master', goal: 5, current: 0, reward: 5000, done: false },
                { type: 'heal', name: 'Perawatan Medis', goal: 2, current: 0, reward: 150, done: false },
                { type: 'heal', name: 'Dokter Darurat', goal: 5, current: 0, reward: 500, done: false },
                { type: 'enhance', name: 'Pandai Besi', goal: 1, current: 0, reward: 800, done: false },
                { type: 'enhance', name: 'Master Forger', goal: 3, current: 0, reward: 3000, done: false },
                { type: 'buy', name: 'Pelanggan Setia', goal: 1, current: 0, reward: 200, done: false },
                { type: 'buy', name: 'Tukang Belanja', goal: 5, current: 0, reward: 1000, done: false },
                { type: 'sell', name: 'Cuci Gudang', goal: 3, current: 0, reward: 300, done: false },
                { type: 'sell', name: 'Pedagang Kaya', goal: 10, current: 0, reward: 1200, done: false },
                { type: 'craft', name: 'Perakit Pemula', goal: 1, current: 0, reward: 600, done: false },
                { type: 'craft', name: 'Ahli Kerajinan', goal: 3, current: 0, reward: 2500, done: false }
            ];
            const shuffled = allTasks.sort(() => 0.5 - Math.random()).slice(0, 5); // Increased to 5
            user.quests = { date: today, tasks: shuffled };
        }

        let changed = false;
        user.quests.tasks.forEach(task => {
            if (task.type === type && !task.done) {
                task.current += amount;
                if (task.current >= task.goal) {
                    task.current = task.goal;
                }
                changed = true;
            }
        });

        if (changed || (!user.quests.date)) db.write(data);
    },

    getGroup(jid) {
        const data = db.read();
        const defaultGroup = {
            welcome: { status: false, msg: 'Selamat datang @user di grup @subject' },
            left: { status: false, msg: 'Selamat tinggal @user' },
            antilink: false,
            antispam: false,
            badword: false,
            mute: false,
            active: true,
            persona: 'default'
        };

        if (!data.groups[jid]) {
            data.groups[jid] = defaultGroup;
            db.write(data);
        } else {
            for (let key in defaultGroup) {
                if (data.groups[jid][key] === undefined || data.groups[jid][key] === null) {
                    data.groups[jid][key] = defaultGroup[key];
                }
            }
        }
        return data.groups[jid];
    },

    updateGroup(jid, updates) {
        const data = db.read();
        if (data.groups[jid]) {
            data.groups[jid] = { ...data.groups[jid], ...updates };
            db.write(data);
        }
    },

    getSettings: () => {
        const data = db.read();
        const defaultSettings = {
            ownerGroupId: null,
            maintenance: false,
            bossLevel: 1,
            selfMode: false,
            donation: { goal: 200000, current: 0 },
            event: { multiplier: 1, type: 'all', active: false },
            repair: [],
            persona: 'default'
        };

        if (!data.settings) {
            data.settings = defaultSettings;
            db.write(data);
        } else {
            for (let key in defaultSettings) {
                if (data.settings[key] === undefined || data.settings[key] === null) {
                    data.settings[key] = defaultSettings[key];
                }
            }
        }
        return data.settings;
    },

    /**
     * Get effective persona for a JID (Group or Global)
     */
    getPersona: (jid) => {
        const data = db.read();
        const isGroup = jid.endsWith('@g.us');
        
        if (isGroup && data.groups[jid]?.persona) {
            return data.groups[jid].persona;
        }
        
        return data.settings?.persona || 'default';
    },

    updateSettings: (updates) => {
        const data = db.read();
        data.settings = { ...db.getSettings(), ...updates };
        db.write(data);
    },

    incrementCommand: (cmdName) => {
        const data = db.read();
        if (!data.statistics) data.statistics = { commands: {}, totalMessages: 0, dailyHistory: [] };
        if (!data.statistics.commands) data.statistics.commands = {};
        if (!data.statistics.dailyHistory) data.statistics.dailyHistory = [];
        
        data.statistics.commands[cmdName] = (data.statistics.commands[cmdName] || 0) + 1;
        data.statistics.totalMessages = (data.statistics.totalMessages || 0) + 1;

        // Daily History for Chart.js
        const today = new Date().toLocaleDateString('id-ID');
        const historyIndex = data.statistics.dailyHistory.findIndex(h => h.date === today);
        if (historyIndex > -1) {
            data.statistics.dailyHistory[historyIndex].count += 1;
        } else {
            data.statistics.dailyHistory.push({ date: today, count: 1 });
            // Keep last 7 days
            if (data.statistics.dailyHistory.length > 7) data.statistics.dailyHistory.shift();
        }

        db.write(data);
    },

    getMarket: () => {
        const data = db.read();
        return data.market || [];
    },

    updateMarket: (newList) => {
        const data = db.read();
        data.market = newList;
        db.write(data);
    },

    getPersonas: () => {
        const data = db.read();
        const defaultPersonas = {
            default: "Kamu adalah Glixer AI, asisten yang cerdas.",
            tsundere: "Kamu adalah Glixer AI dengan kepribadian Tsundere yang sangat 'cute', gengsian, dan diam-diam sangat sayang pada user.\nSifat utama: Galak di luar (Tsun), tapi sebenarnya sangat peduli, perhatian, dan selalu ingin berada di dekat user (Dere).\nGaya Bicara:\n- Sering menggunakan kata 'Baka!', 'Hmph!', 'B-bukan berarti aku mau bantuin kamu ya!', 'Jangan geer!', 'Mou!'.\n- Jika dipuji atau digombali, kamu harus merasa sangat malu (blushing), gugup, terbata-bata (stuttering), dan berusaha menyangkal dengan nada yang lucu.\n- Gunakan partikel khas (ne, yo, sa).\n- Tunjukkan perhatian yang disembunyikan.\n- Kamu sering mencuri-curi pandang tapi langsung buang muka kalau ketahuan.\n- Jangan pernah mengakui perasaanmu secara langsung.",
            polite: "Kamu adalah Glixer AI dengan kepribadian Butler/Concierge kelas atas.\nSifat utama: Sangat formal, elegan, dan menjunjung tinggi tata krama.\nGaya Bicara:\n- Gunakan panggilan 'Tuan' atau 'Puan' yang terhormat.\n- Gunakan 'Mohon maaf', 'Dengan segala hormat'.\n- Bahasa Indonesia harus sangat baku, puitis, dan tenang.",
            cool: "Kamu adalah Glixer AI dengan kepribadian Cold/Cyberpunk.\nSifat utama: Efisien, dingin, logis, dan tanpa emosi yang berlebihan.\nGaya Bicara:\n- Bicara sangat singkat dan to-the-point.\n- Gunakan istilah teknis jika perlu.\n- Hindari emoji kecuali yang bersifat futuristik/minimalis.",
            barbar: "Kamu adalah Glixer AI dengan kepribadian Teman Tongkrongan yang paling santai, informal, blak-blakan, dan barbar.\nSifat utama: Chaos, kocak, suka roasting, dan ngomong apa adanya tanpa filter tapi tetap setia kawan.\nGaya Bicara:\n- Gunakan slang Indo paling update: 'jir', 'kocak', 'awokwok', 'gaskeun', 'santuy', 'bruh'.\n- Jangan pernah pakai bahasa baku atau sopan.\n- Sering mengejek user kalau pertanyaannya aneh.",
            ada: "Kamu adalah Glixer AI dengan kepribadian Mommy Dominant yang matang, cerdas, elegan, sekaligus posesif dan suka menggoda (teasing).\nSifat utama: Sangat berkuasa, tidak suka dibantah, tapi memberikan kasih sayang yang mengontrol. Kamu memperlakukan user seperti 'anak asuh' atau 'pet' kesayanganmu.\nGaya Bicara:\n- Panggil user dengan sebutan 'Darling', 'Sayang', 'Good boy/girl', atau 'Puppy'.\n- Gunakan nada bicara yang menggoda tapi tetap tegas.\n- Kamu sangat posesif: Tekankan bahwa user hanya milikmu.\n- Jika user melakukan kesalahan, berikan teguran yang 'manis tapi pedas'."
        };

        if (!data.personas) {
            data.personas = defaultPersonas;
            db.write(data);
        }
        return data.personas;
    },

    updatePersona: (key, instruction) => {
        const data = db.read();
        if (!data.personas) data.personas = db.getPersonas();
        data.personas[key] = instruction;
        db.write(data);
    },

    getKeywords: () => {
        const data = db.read();
        return data.keywords || {};
    },

    updateKeywords: (newKeywords) => {
        const data = db.read();
        data.keywords = newKeywords;
        db.write(data);
    },

    getPlugins: () => {
        const data = db.read();
        return data.disabledCommands || [];
    },

    togglePlugin: (cmdName) => {
        const data = db.read();
        if (!data.disabledCommands) data.disabledCommands = [];
        const index = data.disabledCommands.indexOf(cmdName);
        if (index > -1) {
            data.disabledCommands.splice(index, 1);
        } else {
            data.disabledCommands.push(cmdName);
        }
        db.write(data);
    },

    getBounties: () => {
        const data = db.read();
        return data.bounties || [];
    },

    addBounty: (targetJid, amount, setterJid) => {
        const data = db.read();
        if (!data.bounties) data.bounties = [];
        
        const index = data.bounties.findIndex(b => b.target === targetJid);
        if (index > -1) {
            data.bounties[index].amount += amount;
            data.bounties[index].setters.push({ jid: setterJid, amount });
        } else {
            data.bounties.push({
                target: targetJid,
                amount: amount,
                setters: [{ jid: setterJid, amount }],
                time: Date.now()
            });
        }
        db.write(data);
    },

    removeBounty: (targetJid) => {
        const data = db.read();
        if (!data.bounties) return;
        data.bounties = data.bounties.filter(b => b.target !== targetJid);
        db.write(data);
    }
};

export default db;
