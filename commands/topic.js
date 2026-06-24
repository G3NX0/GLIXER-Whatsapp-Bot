import { downloadContentFromMessage } from '@whiskeysockets/baileys';
import sharp from 'sharp';

export default {
    name: 'topic',
    execute: async (sock, sender, args, { from, msg }) => {
        const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        const stickerMsg = msg.message?.stickerMessage || quoted?.stickerMessage;

        if (!stickerMsg) return sock.sendMessage(from, { text: '❌ *Reply sticker* yang ingin dijadikan gambar dengan caption *.topic*' });

        try {
            const stream = await downloadContentFromMessage(stickerMsg, 'sticker');
            let buffer = Buffer.from([]);
            for await (const chunk of stream) {
                buffer = Buffer.concat([buffer, chunk]);
            }

            const imgBuffer = await sharp(buffer)
                .png()
                .toBuffer();

            await sock.sendMessage(from, { image: imgBuffer, caption: '✅ *Sticker to Image Success*' }, { quoted: msg });
        } catch (e) {
            console.error(e);
            await sock.sendMessage(from, { text: '❌ Gagal mengonversi sticker ke gambar.' });
        }
    }
};
