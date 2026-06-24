import fs from 'fs';

const dbPath = './database.json';
const data = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

Object.keys(data.users).forEach(jid => {
    data.users[jid] = {
        ...data.users[jid],
        money: 15000,
        xp: 0,
        level: 1,
        hp: 100,
        maxHp: 100,
        mp: 50,
        maxMp: 50,
        atk: 15,
        def: 25,
        class: 'None',
        inventory: [
            { id: 'wood_sword', name: 'Wooden Sword', count: 1 },
            { id: 'leather_armor', name: 'Leather Armor', count: 1 }
        ],
        equipped: {
            weapon: 'wood_sword',
            armor: 'leather_armor',
            acc: null
        },
        lastHunt: 0,
        lastDungeon: 0,
        lastDaily: 0,
        lastClaim: 0
    };
});

fs.writeFileSync(dbPath, JSON.stringify(data, null, 4));
console.log('SUCCESS: Full RPG Reset Complete! All users are now level 1 with 15k coins and newbie pack.');
