export default {
    name: 'afk',
    description: 'Mengaktifkan mode AFK (Away From Keyboard)',
    execute: async (sock, sender, args, { from, msg, db }) => {
        const reason = args.join(' ') || 'Tanpa alasan';
        const time = Date.now();

        db.updateUser(sender, {
            afk: {
                status: true,
                reason: reason,
                time: time
            }
        });

        await sock.sendMessage(from, { 
            text: `💤 *AFK MODE ON*\n\n@${sender.split('@')[0]} sekarang sedang AFK.\n📝 *Alasan:* ${reason}`,
            mentions: [sender]
        }, { quoted: msg });
    }
};
