import { downloadContentFromMessage } from '@whiskeysockets/baileys';
import sharp from 'sharp';

export default {
    name: 'sticker',
    aliases: ['s', 'stiker'],
    execute: async (sock, sender, args, { from, msg }) => {
        const isImage = msg.message?.imageMessage || msg.message?.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage;
        
        if (!isImage) return sock.sendMessage(from, { text: '❌ *Reply/Kirim gambar* dengan caption *.s*' });

        try {
            const media = msg.message?.imageMessage || msg.message?.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage;
            const stream = await downloadContentFromMessage(media, 'image');
            let buffer = Buffer.from([]);
            for await (const chunk of stream) {
                buffer = Buffer.concat([buffer, chunk]);
            }

            const stickerBuffer = await sharp(buffer)
                .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
                .webp()
                .toBuffer();

            await sock.sendMessage(from, { sticker: stickerBuffer });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ Gagal membuat sticker.' });
        }
    }
};
