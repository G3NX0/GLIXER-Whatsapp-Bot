/**
 * .leaderboard / .lb
 * Menampilkan 10 besar user terkaya
 */
export default {
    name: 'leaderboard',
    execute: async (sock, sender, args, { from, db, pushName }) => {
        const type = args[0]?.toLowerCase() === 'level' ? 'level' : 'money';
        const data = db.read();
        const users = Object.values(data.users);
        
        // Filter out users without required stats
        const validUsers = users.filter(u => u[type] !== undefined);
        
        // Sort based on type
        const sorted = validUsers.sort((a, b) => (b[type] || 0) - (a[type] || 0)).slice(0, 10);
        
        const title = type === 'level' ? '👑 GLOBAL RANK: LEVEL' : '💰 GLOBAL RANK: WEALTH';
        let text = `╭─── ${title} ───\n│\n`;
        
        sorted.forEach((user, index) => {
            const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🔹';
            const name = (user.name || 'Unknown Hero').substring(0, 15);
            const value = type === 'level' ? `Lvl ${user.level}` : `${(user.money || 0).toLocaleString()} Coins`;
            
            text += `│ ${medal} *${index + 1}. ${name}*\n`;
            text += `│    📊 ${value} | 🛡️ Class: ${user.class || 'None'}\n`;
            if (index < sorted.length - 1) text += `│\n`;
        });
        
        text += `│\n╰─── 💡 _Gunakan .lb level / .lb money_ ───`;

        await sock.sendMessage(from, { text });
    }
};
