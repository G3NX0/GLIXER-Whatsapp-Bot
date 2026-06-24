import { createRPGProfileCard } from '../lib/canvas.js';

export default {
    name: 'profilerpg',
    execute: async (sock, sender, args, { from, userData, pushName, isOwner, msg, db }) => {
        try {
            // 1. Cari Target (Mention > Reply > Self)
            const targetJid = msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0] || 
                               msg.message.extendedTextMessage?.contextInfo?.participant ||
                               (args[0] && args[0].includes('@') ? args[0].replace('@', '') + '@s.whatsapp.net' : sender);
            
            // Safety check agar tidak cek profil grup
            const finalTarget = (targetJid.endsWith('@g.us') && targetJid !== sender) ? sender : targetJid;
            
            const targetData = db.getUser(finalTarget);
            const targetName = finalTarget === sender ? pushName : (targetData.name || 'Player');

            if (!targetData.registered) {
                return sock.sendMessage(from, { text: '❌ Pemain tersebut belum terdaftar di sistem RPG.' });
            }

            // Ambil Foto Profil
            let ppUrl;
            try {
                ppUrl = await sock.profilePictureUrl(targetJid, 'image');
            } catch (e) {
                ppUrl = 'https://i.pinimg.com/736x/8e/0a/6e/8e0a6e0c036988863673f84398188686.jpg'; // Fallback
            }

            // Role String
            const isTargetOwner = targetData.role === 'Owner';
            const role = isTargetOwner ? 'OWNER ACCESS' : (targetData.role || 'MEMBER');

            // Jalankan Generator Kartu RPG
            const buffer = await createRPGProfileCard({ ...targetData, role }, targetName, ppUrl);

            // Kirim Gambar
            await sock.sendMessage(from, { 
                image: buffer, 
                caption: `⚔️ *RPG CHARACTER IDENTIFICATION* ⚔️\n\n` +
                         `🛡️ *Name:* ${targetName}\n` +
                         `🎖️ *Role:* ${role}\n` +
                         `📜 *Class:* ${targetData.class}\n\n` +
                         `💡 *Info:* Stat di profil adalah *TOTAL STAT* (Base + Level + Gear). Cek inventory untuk stat asli item.\n\n` +
                         `_Gunakan .profilerpg @tag untuk melihat stats orang lain._`
            }, { quoted: msg });

        } catch (err) {
            console.error("[RPG PROFILE ERROR]", err);
            await sock.sendMessage(from, { text: '❌ Terjadi kesalahan saat merender kartu karakter.' });
        }
    }
};
