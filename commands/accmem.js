export default {
    name: 'accmem',
    adminOnly: true,
    groupOnly: true,
    botAdminRequired: true,
    execute: async (sock, sender, args, { from }) => {
        try {
            const response = await sock.groupRequestParticipantsList(from);
            if (response.length === 0) return sock.sendMessage(from, { text: 'Tidak ada permintaan bergabung yang tertunda.' });

            for (let user of response) {
                await sock.groupRequestParticipantsUpdate(from, [user.jid], 'approve');
            }

            await sock.sendMessage(from, { text: `✅ Berhasil menyetujui *${response.length}* permintaan bergabung.` });
        } catch (err) {
            await sock.sendMessage(from, { text: '❌ Fitur ini hanya bekerja jika "Persetujuan Admin" diaktifkan di setelan grup.' });
        }
    }
};
