import { downloadContentFromMessage } from '@whiskeysockets/baileys';

export default {
    name: 'setppbot',
    ownerOnly: true,
    execute: async (sock, sender, args, { from, msg }) => {
        try {
            // Cek apakah ada gambar yang di-reply atau dikirim bersama perintah
            const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage || msg.message;
            const mime = quoted?.imageMessage?.mimetype || quoted?.viewOnceMessageV2?.message?.imageMessage?.mimetype;

            if (!/image/.test(mime)) {
                return sock.sendMessage(from, { text: '❌ Reply gambar yang ingin dijadikan foto profil bot!' });
            }

            // Ambil pesan gambar yang benar (baik dari reply maupun langsung)
            const imageMsg = quoted?.imageMessage || quoted?.viewOnceMessageV2?.message?.imageMessage;
            
            await sock.sendMessage(from, { text: '⏳ Sedang memproses foto profil baru...' });

            // Download media dari WhatsApp
            const stream = await downloadContentFromMessage(imageMsg, 'image');
            let buffer = Buffer.from([]);
            for await (const chunk of stream) {
                buffer = Buffer.concat([buffer, chunk]);
            }

            // Update foto profil bot
            await sock.updateProfilePicture(sock.user.id, buffer);

            await sock.sendMessage(from, { text: '✅ Foto profil bot berhasil diperbarui!' });

        } catch (err) {
            console.error("[SETPPBOT ERROR]", err);
            await sock.sendMessage(from, { text: '❌ Terjadi kesalahan saat mengubah foto profil.' });
        }
    }
};
