export default {
    name: 'reporterror',
    description: 'Laporkan error atau bug ke Owner',
    async execute(sock, sender, args, { from, sessions, command }) {
        const reportType = command.includes('error') ? 'Error' : 'Bug';
        
        const template = `⚠️ *GLIXER BOT ${reportType.toUpperCase()} REPORT* ⚠️

Halo! Silakan isi form di bawah ini untuk melaporkan masalah.

*WAJIB:*
1. Isi form di bawah ini (setelah tanda titik dua).
2. *REPLY* pesan ini dengan melampirkan *GAMBAR/SCREENSHOT* ${reportType} tersebut.

*FORM:*
- Masalah: 
- Langkah Kejadian: 

_Bot akan otomatis meneruskan laporanmu ke Owner Group untuk ditinjau._`;

        const sentMsg = await sock.sendMessage(from, { text: template });
        
        // Simpan session untuk user ini
        sessions[sender] = {
            type: 'report',
            category: reportType,
            msgId: sentMsg.key.id,
            from: from
        };
    }
};
