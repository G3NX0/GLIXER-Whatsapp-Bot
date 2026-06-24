export default {
    name: 'maintenance',
    ownerOnly: true,
    execute: async (sock, sender, args, { from, db }) => {
        const settings = db.getSettings();
        const action = args[0]?.toLowerCase();

        if (action === 'on') {
            db.updateSettings({ maintenance: true });
            return sock.sendMessage(from, { text: `🛠️ *MAINTENANCE MODE: ON*\n\nBot sekarang terkunci untuk semua user kecuali Owner.` });
        } else if (action === 'off') {
            db.updateSettings({ maintenance: false });
            return sock.sendMessage(from, { text: `✅ *MAINTENANCE MODE: OFF*\n\nBot sekarang kembali normal untuk semua user.` });
        } else {
            return sock.sendMessage(from, { text: `Status Maintenance: *${settings.maintenance ? 'ON' : 'OFF'}*\n\nKetik: .maintenance on/off` });
        }
    }
};
