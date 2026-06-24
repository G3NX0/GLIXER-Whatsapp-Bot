export default {
    name: 'antilink',
    adminOnly: true,
    groupOnly: true,
    execute: async (sock, sender, args, { from, db }) => {
        if (!args[0]) return sock.sendMessage(from, { text: 'Gunakan: .antilink on atau .antilink off' });
        
        const status = args[0].toLowerCase() === 'on';
        db.updateGroup(from, { antilink: status });
        
        await sock.sendMessage(from, { text: `✅ Fitur Antilink berhasil diatur ke: *${status ? 'ON' : 'OFF'}*` });
    }
};
