export default {
    name: 'offglix',
    aliases: ['off', 'mati'],
    groupOnly: true,
    adminOnly: true,
    execute: async (sock, sender, args, { from, db }) => {
        const groupData = db.getGroup(from);
        
        if (!groupData.active) {
            return sock.sendMessage(from, { text: '⚠️ Bot sudah dalam status non-aktif di grup ini.' });
        }

        db.updateGroup(from, { active: false });
        await sock.sendMessage(from, { text: '📴 *BOT NON-AKTIF* 📴\n\nBot telah dimatikan di grup ini. Hanya perintah *.on* yang akan direspon.' });
    }
};
