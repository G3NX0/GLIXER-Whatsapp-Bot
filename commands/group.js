/**
 * .open / .close
 * Membuka atau menutup grup
 */
export default {
    name: 'group',
    aliases: ['open', 'close'],
    adminOnly: true,
    groupOnly: true,
    botAdminRequired: true,
    execute: async (sock, sender, args, { from, command }) => {
        try {
            const isOpening = command.toLowerCase() === 'open';
            const action = isOpening ? 'not_announcement' : 'announcement';
            
            await sock.groupSettingUpdate(from, action);
            
            const status = isOpening ? 'DIBUKA' : 'DITUTUP';
            await sock.sendMessage(from, { text: `✅ Grup berhasil *${status}*!` });
        } catch (err) {
            console.error(err);
            await sock.sendMessage(from, { text: `❌ Gagal mengubah pengaturan grup.\n\n*Error:* ${err.message}` });
        }
    }
};
