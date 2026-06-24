export default {
    name: 'mute',
    adminOnly: true,
    groupOnly: true,
    botAdminRequired: true,
    execute: async (sock, sender, args, { from, db }) => {
        if (!args[0]) return sock.sendMessage(from, { text: 'Gunakan: .mute on atau .mute off' });
        
        const isMute = args[0].toLowerCase() === 'on';
        db.updateGroup(from, { mute: isMute });
        
        await sock.sendMessage(from, { text: `✅ Bot berhasil *${isMute ? 'DIBUNGKAM' : 'DIAKTIFKAN'}* di grup ini!` });
    }
};
