/**
 * .tagall
 * Menandai semua member grup dengan daftar yang terlihat
 */
export default {
    name: 'tagall',
    adminOnly: true,
    groupOnly: true,
    execute: async (sock, sender, args, { from, groupMetadata }) => {
        if (!groupMetadata) return sock.sendMessage(from, { text: `❌ Gagal mengambil data grup. Coba lagi nanti.` });
        
        const participants = groupMetadata.participants;
        const text = args.length > 0 ? args.join(' ') : 'Pesan Tanpa Judul';
        
        let message = `📢 *TAG ALL* 📢\n\n`;
        message += `*Pesan:* ${text}\n\n`;
        
        participants.forEach((p, i) => {
            message += `${i + 1}. @${p.id.split('@')[0]}\n`;
        });

        await sock.sendMessage(from, { 
            text: message, 
            mentions: participants.map(p => p.id) 
        });
    }
};
