/**
 * .groupinfo
 * Menampilkan informasi detail tentang grup ini
 */
export default {
    name: 'groupinfo',
    aliases: ['gcinfo'],
    adminOnly: true,
    groupOnly: true,
    execute: async (sock, sender, args, { from, groupMetadata, db }) => {
        if (!groupMetadata) return sock.sendMessage(from, { text: `❌ Gagal mengambil informasi grup.` });
        
        const groupData = db.getGroup(from);
        const admins = groupMetadata.participants.filter(p => p.admin).length;
        
        const text = `🏢 *GROUP INFORMATION* 🏢\n\n` +
            `• *Nama:* ${groupMetadata.subject}\n` +
            `• *ID:* ${groupMetadata.id}\n` +
            `• *Dibuat:* ${new Date(groupMetadata.creation * 1000).toLocaleString()}\n` +
            `• *Owner:* @${groupMetadata.owner?.split('@')[0] || 'Tidak diketahui'}\n\n` +
            `👥 *Members:* ${groupMetadata.participants.length}\n` +
            `👮 *Admins:* ${admins}\n\n` +
            `⚙️ *Settings:* \n` +
            `• Antilink: ${groupData.antilink ? '✅ ON' : '❌ OFF'}\n` +
            `• Welcome: ${groupData.welcome.status ? '✅ ON' : '❌ OFF'}\n` +
            `• Mute: ${groupData.mute ? '✅ ON' : '❌ OFF'}\n\n` +
            `📜 *Deskripsi:* \n${groupMetadata.desc || 'Tidak ada deskripsi.'}`;

        await sock.sendMessage(from, { 
            text, 
            mentions: groupMetadata.owner ? [groupMetadata.owner] : [] 
        });
    }
};
