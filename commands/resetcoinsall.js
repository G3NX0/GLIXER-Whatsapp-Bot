export default {
    name: 'resetcoinsall',
    ownerOnly: true,
    execute: async (sock, sender, args, { from, db }) => {
        // Karena db di bot biasanya adalah objek yang terhubung ke database.json
        // Kita bisa langsung memodifikasi data di memori
        const allUsers = db.db.users; // Mengakses objek users langsung
        
        Object.keys(allUsers).forEach(jid => {
            allUsers[jid].money = 100000;
        });

        // Trigger save manual jika ada fungsinya, atau biarkan autosave bekerja
        // Di sistem ini biasanya db.updateUser memicu penyimpanan
        // Kita coba panggil updateUser sekali untuk memicu save
        db.updateUser(sender, { money: 100000 });

        await sock.sendMessage(from, { text: '✅ Seluruh koin user telah direset paksa menjadi 100,000 via In-Memory Sync.' });
    }
};
