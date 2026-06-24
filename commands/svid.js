import { downloadContentFromMessage } from '@whiskeysockets/baileys';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegPath from 'ffmpeg-static';
import fs from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

ffmpeg.setFfmpegPath(ffmpegPath);

export default {
    name: 'svid',
    description: 'Ubah video ke stiker (Cost: 5 Limit)',
    execute: async (sock, sender, args, { from, msg }) => {
        const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        const videoMsg = msg.message?.videoMessage || quoted?.videoMessage;

        if (!videoMsg) return sock.sendMessage(from, { text: '❌ *Reply/Kirim video* dengan caption *.svid*' });

        if (videoMsg.seconds > 10) return sock.sendMessage(from, { text: '❌ Durasi video maksimal 10 detik!' });

        const tempMp4 = join(tmpdir(), `temp_${Date.now()}.mp4`);
        const tempWebp = join(tmpdir(), `temp_${Date.now()}.webp`);

        try {
            const stream = await downloadContentFromMessage(videoMsg, 'video');
            let buffer = Buffer.from([]);
            for await (const chunk of stream) {
                buffer = Buffer.concat([buffer, chunk]);
            }
            fs.writeFileSync(tempMp4, buffer);

            await new Promise((resolve, reject) => {
                ffmpeg(tempMp4)
                    .on('error', reject)
                    .on('end', resolve)
                    .addOutputOptions([
                        "-vcodec", "libwebp",
                        "-vf", "scale=512:512:force_original_aspect_ratio=increase,crop=512:512,fps=15",
                        "-lossless", "0",
                        "-q:v", "40",
                        "-compression_level", "6",
                        "-loop", "0",
                        "-preset", "default",
                        "-an",
                        "-vsync", "0"
                    ])
                    .toFormat('webp')
                    .save(tempWebp);
            });

            const stickerBuffer = fs.readFileSync(tempWebp);
            await sock.sendMessage(from, { sticker: stickerBuffer });

        } catch (e) {
            console.error(e);
            await sock.sendMessage(from, { text: '❌ Gagal mengonversi video ke sticker.' });
        } finally {
            if (fs.existsSync(tempMp4)) fs.unlinkSync(tempMp4);
            if (fs.existsSync(tempWebp)) fs.unlinkSync(tempWebp);
        }
    }
};
