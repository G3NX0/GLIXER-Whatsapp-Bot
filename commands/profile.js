import { createRPGProfileCard } from '../lib/canvas.js';

export default {
    name: 'profile',
    execute: async (sock, sender, args, { from, userData, pushName, isOwner }) => {
        try {
            // 1. Ambil Foto Profil
            let ppUrl;
            try {
                ppUrl = await sock.profilePictureUrl(sender, 'image');
            } catch (e) {
                ppUrl = 'https://i.pinimg.com/736x/8e/0a/6e/8e0a6e0c036988863673f84398188686.jpg'; // Fallback
            }

            // 2. Generate Gambar Profil RPG
            const role = isOwner ? 'OWNER 👑' : (userData.role || 'Player 🛡️');
            const dataToDraw = { ...userData, role };
            const buffer = await createRPGProfileCard(dataToDraw, pushName, ppUrl);

            // --- Apply Persona (Phase 13) ---
            const persona = db.getPersona(from);
            const { personaResponse } = await import('../lib/utils.js');
            const botComment = personaResponse("Melihat profilmu...", persona);

            // 3. Kirim Gambar
            await sock.sendMessage(from, { 
                image: buffer, 
                caption: `✨ *PROFIL RPG: ${pushName.toUpperCase()}* ✨\n\n🛡️ *Role:* ${role}\n🏅 *Rank:* Berdasarkan Power Level-mu!\n\n💬 *Bot Comment:* _${botComment}_` 
            });

        } catch (err) {
            console.error("[PROFILE ERROR]", err);
            await sock.sendMessage(from, { text: '❌ Gagal membuat kartu profil.' });
        }
    }
};
