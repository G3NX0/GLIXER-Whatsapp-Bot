import fs from 'fs';

const dbPath = './database.json';
const data = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

Object.keys(data.users).forEach(jid => {
    data.users[jid].money = 100000;
});

fs.writeFileSync(dbPath, JSON.stringify(data, null, 4));
console.log('Successfully reset all user coins to 100,000!');
