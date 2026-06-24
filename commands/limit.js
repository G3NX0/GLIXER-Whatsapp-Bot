import { createProfileCard } from '../lib/canvas.js';

export default {
    name: 'limit',
    execute: async (sock, sender, args, { from, userData, pushName, isOwner }) => {
        try {
            // 1. Ambil Foto Profil
            let ppUrl;
            try {
                ppUrl = await sock.profilePictureUrl(sender, 'image');
            } catch (e) {
                ppUrl = 'https://i.pinimg.com/736x/8e/0a/6e/8e0a6e0c036988863673f84398188686.jpg';
            }

            // 2. Generate Gambar
            const buffer = await createProfileCard(userData, pushName, ppUrl, isOwner);

            // 3. Kirim
            await sock.sendMessage(from, { 
                image: buffer, 
                caption: `📊 *STATUS LIMIT & ASSET*\n\n_Gunakan .claim untuk isi ulang limit._` 
            });

        } catch (err) {
            console.error("[LIMIT ERROR]", err);
            await sock.sendMessage(from, { text: '❌ Gagal membuat status limit.' });
        }
    }
};
