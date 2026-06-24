export default {
    name: 'repair',
    ownerOnly: true,
    description: 'Mengelola daftar command yang sedang dalam perbaikan',
    execute: async (sock, sender, args, { from, db, commands }) => {
        const settings = db.getSettings();
        const repairList = settings.repair || [];
        const action = args[0]?.toLowerCase();
        const cmdName = args[1]?.toLowerCase();

        if (action === 'add') {
            if (!cmdName) return sock.sendMessage(from, { text: '⚠️ Masukkan nama command yang ingin diperbaiki!' });
            
            // Cari command untuk memastikan validitasnya
            const command = Array.from(commands.values()).find(c => 
                c.name === cmdName || (c.aliases && c.aliases.includes(cmdName))
            );
            
            if (!command) return sock.sendMessage(from, { text: `❌ Command *.${cmdName}* tidak ditemukan!` });

            if (repairList.includes(command.name)) {
                return sock.sendMessage(from, { text: `⚠️ Command *.${command.name}* sudah ada dalam daftar perbaikan.` });
            }

            repairList.push(command.name);
            db.updateSettings({ repair: repairList });
            return sock.sendMessage(from, { text: `🛠️ *REPAIR ADDED*\n\nCommand *.${command.name}* sekarang dalam status perbaikan dan hanya bisa digunakan oleh Owner.` });

        } else if (action === 'remove' || action === 'del') {
            if (!cmdName) return sock.sendMessage(from, { text: '⚠️ Masukkan nama command yang ingin dihapus dari perbaikan!' });

            const index = repairList.indexOf(cmdName);
            if (index === -1) {
                return sock.sendMessage(from, { text: `❌ Command *.${cmdName}* tidak ada dalam daftar perbaikan.` });
            }

            repairList.splice(index, 1);
            db.updateSettings({ repair: repairList });
            return sock.sendMessage(from, { text: `✅ *REPAIR REMOVED*\n\nCommand *.${cmdName}* sekarang kembali normal.` });

        } else if (action === 'list') {
            if (repairList.length === 0) {
                return sock.sendMessage(from, { text: '✅ Tidak ada command yang sedang dalam perbaikan.' });
            }
            let text = '🛠️ *DAFTAR COMMAND DALAM PERBAIKAN* 🛠️\n\n';
            repairList.forEach((cmd, i) => {
                text += `${i + 1}. .${cmd}\n`;
            });
            text += '\n_User tidak bisa menggunakan command di atas._';
            return sock.sendMessage(from, { text });
        } else {
            return sock.sendMessage(from, { 
                text: `🛠️ *REPAIR SYSTEM* 🛠️\n\n` +
                      `1. *.repair list* - Lihat daftar perbaikan\n` +
                      `2. *.repair add <cmd>* - Masukkan ke daftar perbaikan\n` +
                      `3. *.repair remove <cmd>* - Hapus dari daftar perbaikan`
            });
        }
    }
};
