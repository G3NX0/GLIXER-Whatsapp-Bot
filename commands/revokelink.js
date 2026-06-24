export default {
    name: 'revokelink',
    adminOnly: true,
    groupOnly: true,
    botAdminRequired: true,
    execute: async (sock, sender, args, { from }) => {
        try {
            const code = await sock.groupRevokeInvite(from);
            const newLink = `https://chat.whatsapp.com/${code}`;
            await sock.sendMessage(from, { text: `✅ Link grup berhasil di-reset!\n\n*Link Baru:*\n${newLink}` });
        } catch (err) {
            await sock.sendMessage(from, { text: '❌ Gagal mereset link grup.' });
        }
    }
};
