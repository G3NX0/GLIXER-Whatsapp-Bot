let absenData = {};

export default {
    name: 'absen',
    adminOnly: true,
    groupOnly: true,
    execute: async (sock, sender, args, { from, command, pushName }) => {
        if (!absenData[from]) absenData[from] = [];

        if (command === 'absen') {
            if (absenData[from].includes(sender)) return sock.sendMessage(from, { text: 'Kamu sudah absen sebelumnya!' });
            
            absenData[from].push(sender);
            const count = absenData[from].length;
            await sock.sendMessage(from, { text: `✅ *ABSEN BERHASIL*\n\nUser: ${pushName}\nTotal Absen: ${count}\n\nKetik *.listabsen* untuk melihat daftar.` });
        }

        if (command === 'listabsen') {
            if (absenData[from].length === 0) return sock.sendMessage(from, { text: 'Belum ada yang absen hari ini.' });
            
            let list = absenData[from].map((jid, i) => `${i + 1}. @${jid.split('@')[0]}`).join('\n');
            await sock.sendMessage(from, { 
                text: `📝 *DAFTAR ABSEN GRUP*\n\n${list}\n\nTotal: ${absenData[from].length}`,
                mentions: absenData[from]
            });
        }

        if (command === 'delabsen') {
            // Hanya admin yang bisa hapus absen
            // (Kita asumsikan context.isAdmins tersedia jika kita panggil via index.js)
            absenData[from] = [];
            await sock.sendMessage(from, { text: '✅ Daftar absen telah dikosongkan.' });
        }
    }
};
