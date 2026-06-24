import os from 'os';

export default {
    name: 'botstats',
    ownerOnly: true,
    execute: async (sock, sender, args, { from, db }) => {
        const data = db.read();
        const stats = data.statistics || { commands: {}, totalMessages: 0 };
        const users = Object.keys(data.users).length;
        const groups = Object.keys(data.groups).length;
        
        // RAM Usage
        const used = process.memoryUsage().heapUsed / 1024 / 1024;
        const totalRam = os.totalmem() / 1024 / 1024 / 1024;
        const freeRam = os.freemem() / 1024 / 1024 / 1024;

        // Top Commands
        const topCmds = Object.entries(stats.commands || {})
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([name, count], i) => `${i + 1}. .${name}: ${count}x`)
            .join('\n');

        const text = `📊 *GLIXER BOT ANALYTICS* 📊\n\n` +
            `👤 *Total Users:* ${users.toLocaleString()}\n` +
            `🏘️ *Total Groups:* ${groups.toLocaleString()}\n` +
            `💬 *Total Messages:* ${stats.totalMessages?.toLocaleString() || 0}\n\n` +
            `🖥️ *SYSTEM INFO:*\n` +
            `• RAM Usage: ${used.toFixed(2)} MB\n` +
            `• Server RAM: ${freeRam.toFixed(1)}GB / ${totalRam.toFixed(1)}GB\n` +
            `• Uptime: ${Math.floor(process.uptime() / 3600)}h ${Math.floor((process.uptime() % 3600) / 60)}m\n\n` +
            `🏆 *TOP COMMANDS:*\n${topCmds || 'Belum ada data.'}\n\n` +
            `_Data dihitung sejak update sistem analitik._`;

        await sock.sendMessage(from, { text });
    }
};
