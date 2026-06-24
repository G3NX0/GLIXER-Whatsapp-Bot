export default {
    name: 'onglix',
    aliases: ['on', 'aktif'],
    groupOnly: true,
    adminOnly: true,
    execute: async (sock, sender, args, { from, db }) => {
        const groupData = db.getGroup(from);
        
        if (groupData.active) {
            return sock.sendMessage(from, { text: '✅ Bot sudah dalam status aktif di grup ini.' });
        }

        db.updateGroup(from, { active: true });
        await sock.sendMessage(from, { text: '✅ *BOT AKTIF* ✅\n\nBot sekarang akan merespon semua perintah di grup ini.' });
    }
};
