/**
 * .balance / .bal
 * Mengecek saldo dan level user
 */
export default {
    name: 'balance',
    execute: async (sock, sender, args, { from, userData, pushName }) => {
        const text = `╭─── 💰 *MY BALANCE* ───
│ 
│ 👤 *User:* ${pushName}
│ 💵 *Money:* ${userData.money.toLocaleString()} Coins
│ 📈 *XP:* ${userData.xp}
│ 🆙 *Level:* ${userData.level}
│ 🛡️ *Role:* ${userData.role}
│ 
╰────────────────────`;

        await sock.sendMessage(from, { text });
    }
};
