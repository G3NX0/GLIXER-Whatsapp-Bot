export default {
    name: 'antispam',
    adminOnly: true,
    groupOnly: true,
    execute: async (sock, sender, args, { from, db }) => {
        if (!args[0]) return sock.sendMessage(from, { text: 'Gunakan: .antispam on atau .antispam off' });
        
        const status = args[0].toLowerCase() === 'on';
        db.updateGroup(from, { antispam: status });
        
        await sock.sendMessage(from, { text: `✅ Fitur Antispam berhasil diatur ke: *${status ? 'ON' : 'OFF'}*` });
    }
};
