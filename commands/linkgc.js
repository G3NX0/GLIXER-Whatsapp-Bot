export default {
    name: 'linkgc',
    aliases: ['link'],
    groupOnly: true,
    botAdminRequired: true,
    execute: async (sock, sender, args, { from }) => {
        try {
            const code = await sock.groupInviteCode(from);
            const link = `https://chat.whatsapp.com/${code}`;
            
            await sock.sendMessage(from, { 
                text: `🔗 *LINK UNDANGAN GRUP*\n\n${link}\n\n_Klik link di atas untuk bergabung atau membagikan grup ini._` 
            }, { detectLinks: false });
        } catch (err) {
            await sock.sendMessage(from, { text: `❌ Gagal mengambil link grup. Pastikan bot adalah Admin.` });
        }
    }
};
