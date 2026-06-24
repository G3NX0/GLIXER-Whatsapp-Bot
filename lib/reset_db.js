import fs from 'fs';
import path from 'path';

/**
 * Script Reset Database - Jalankan untuk mereset ekonomi
 */
const DB_PATH = path.join(process.cwd(), 'database.json');

const resetDB = () => {
    if (fs.existsSync(DB_PATH)) {
        const data = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
        
        // Reset semua user ke stats awal
        for (const jid in data.users) {
            data.users[jid] = {
                ...data.users[jid],
                money: 500, // Saldo awal baru (lebih kecil)
                xp: 0,
                level: 1,
                hp: 100,
                maxHp: 100,
                atk: 10,
                def: 5,
                inventory: [],
                class: null, // Paksa mendaftar ulang class untuk balance
                lastHunt: 0,
                lastDungeon: 0,
                lastDaily: 0
            };
        }
        
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
        console.log("Database reset successfully for new economy!");
    }
};

resetDB();
