export default {
    name: 'demote',
    adminOnly: true,
    groupOnly: true,
    botAdminRequired: true,
    execute: async (sock, sender, args, { from, msg }) => {
        let users = [];
        
        // Cek jika ada reply
        if (msg.message.extendedTextMessage?.contextInfo?.participant) {
            users.push(msg.message.extendedTextMessage.contextInfo.participant);
        } 
        // Cek jika ada mention
        else if (msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0) {
            users = msg.message.extendedTextMessage.contextInfo.mentionedJid;
        }
        
        if (users.length === 0) return sock.sendMessage(from, { text: 'Tag atau reply orang yang ingin di-demote!' });

        await sock.groupParticipantsUpdate(from, users, "demote");
        await sock.sendMessage(from, { 
            text: `✅ Berhasil menurunkan jabatan *@${users[0].split('@')[0]}* menjadi Member biasa.`,
            mentions: users
        });
    }
};
