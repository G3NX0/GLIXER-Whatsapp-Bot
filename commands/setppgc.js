import { downloadContentFromMessage } from '@whiskeysockets/baileys';
import sharp from 'sharp';

export default {
    name: 'setppgc',
    aliases: ["ppgc"],
    adminOnly: true,
    groupOnly: true,
    botAdminRequired: true,
    execute: async (sock, sender, args, { from, msg }) => {
        const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage || msg.message.imageMessage;
        if (!quoted) return sock.sendMessage(from, { text: 'Reply atau kirim gambar dengan caption .setppgc' });

        try {
            const stream = await downloadContentFromMessage(quoted, 'image');
            let buffer = Buffer.from([]);
            for await (const chunk of stream) {
                buffer = Buffer.concat([buffer, chunk]);
            }

            // Resize to standard square for WA PP
            const processedBuffer = await sharp(buffer)
                .resize(640, 640, { fit: 'cover' })
                .jpeg({ quality: 80 })
                .toBuffer();

            await sock.updateProfilePicture(from, processedBuffer);
            await sock.sendMessage(from, { text: '✅ Foto profil grup berhasil diperbarui!' });
        } catch (err) {
            console.error("[SETPP GC ERROR]", err.message);
            await sock.sendMessage(from, { text: '❌ Gagal mengganti foto profil. Pastikan gambar valid.' });
        }
    }
};
