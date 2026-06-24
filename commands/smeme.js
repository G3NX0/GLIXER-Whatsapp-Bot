import { downloadContentFromMessage } from '@whiskeysockets/baileys';
import sharp from 'sharp';
import axios from 'axios';
import { createCanvas, loadImage } from 'canvas';

/**
 * .smeme command
 * Mengubah gambar menjadi sticker meme dengan teks impact (atas|bawah)
 * Menggunakan Catbox.moe + Memegen.link
 * Cost: 10 Limit
 */
export default {
    name: 'smeme',
    aliases: ['stickermeme', 'stikermeme', 'sm'],
    description: 'Membuat stiker meme dari gambar. Format: .smeme teks atas | teks bawah',
    execute: async (sock, sender, args, { from, msg }) => {
        const getMedia = (m) => {
            const message = m?.message || m;
            return message?.imageMessage || 
                   message?.viewOnceMessage?.message?.imageMessage || 
                   message?.viewOnceMessageV2?.message?.imageMessage ||
                   message?.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage ||
                   message?.extendedTextMessage?.contextInfo?.quotedMessage?.viewOnceMessage?.message?.imageMessage ||
                   message?.extendedTextMessage?.contextInfo?.quotedMessage?.viewOnceMessageV2?.message?.imageMessage;
        };

        const media = getMedia(msg);
        
        if (!media) {
            return sock.sendMessage(from, { text: '❌ *Reply/Kirim gambar* dengan caption *.smeme teks atas | teks bawah*' }, { quoted: msg });
        }

        if (!args.length) {
            return sock.sendMessage(from, { text: '❌ Masukkan teks meme!\n*Contoh:* .smeme teks atas | teks bawah' }, { quoted: msg });
        }

        await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

        try {
            // 1. Ambil Buffer Gambar dari Pesan
            const stream = await downloadContentFromMessage(media, 'image');
            let bufferGambar = Buffer.from([]);
            for await (const chunk of stream) {
                bufferGambar = Buffer.concat([bufferGambar, chunk]);
            }

            // 2. Proses Input Teks (Pemisahan Atas | Bawah)
            let inputUser = args.join(' ');
            let [atas, bawah] = inputUser.split('|').map(t => t?.trim() || '');

            // 3. Create Canvas and Draw Meme
            const img = await loadImage(bufferGambar);
            const canvas = createCanvas(img.width, img.height);
            const ctx = canvas.getContext('2d');

            // Draw Base Image
            ctx.drawImage(img, 0, 0);

            // Text Style
            const fontSize = Math.floor(img.width / 10);
            ctx.font = `bold ${fontSize}px Impact, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillStyle = 'white';
            ctx.strokeStyle = 'black';
            ctx.lineWidth = Math.max(1, Math.floor(fontSize / 15));

            const drawText = (text, x, y, isBottom = false) => {
                if (!text) return;
                const words = text.toUpperCase();
                ctx.textBaseline = isBottom ? 'bottom' : 'top';
                ctx.fillText(words, x, y);
                ctx.strokeText(words, x, y);
            };

            // Draw Top Text
            drawText(atas, img.width / 2, 20);

            // Draw Bottom Text
            drawText(bawah, img.width / 2, img.height - 20, true);

            // 4. Konversi ke Sticker WebP
            const memeBuffer = canvas.toBuffer();
            const stickerBuffer = await sharp(memeBuffer)
                .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
                .webp()
                .toBuffer();

            // 5. Kirim Sticker
            await sock.sendMessage(from, { sticker: stickerBuffer });
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });

        } catch (e) {
            console.error('[SMEME ERROR]:', e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: `❌ Gagal membuat sticker meme: ${e.message}` }, { quoted: msg });
        }
    }
};
