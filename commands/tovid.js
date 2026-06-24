import { downloadContentFromMessage } from '@whiskeysockets/baileys';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegPath from 'ffmpeg-static';
import fs from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

ffmpeg.setFfmpegPath(ffmpegPath);

export default {
    name: 'tovid',
    description: 'Ubah stiker bergerak ke video (Cost: 5 Limit)',
    execute: async (sock, sender, args, { from, msg }) => {
        const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        const stickerMsg = msg.message?.stickerMessage || quoted?.stickerMessage;

        if (!stickerMsg || !stickerMsg.isAnimated) {
            return sock.sendMessage(from, { text: '❌ *Reply sticker video/bergerak* dengan caption *.tovid*' });
        }

        const tempWebp = join(tmpdir(), `temp_${Date.now()}.webp`);
        const tempMp4 = join(tmpdir(), `temp_${Date.now()}.mp4`);

        try {
            const stream = await downloadContentFromMessage(stickerMsg, 'sticker');
            let buffer = Buffer.from([]);
            for await (const chunk of stream) {
                buffer = Buffer.concat([buffer, chunk]);
            }
            fs.writeFileSync(tempWebp, buffer);

            await new Promise((resolve, reject) => {
                ffmpeg(tempWebp)
                    .outputOptions([
                        "-pix_fmt yuv420p",
                        "-vf scale=512:512:force_original_aspect_ratio=increase,crop=512:512"
                    ])
                    .toFormat('mp4')
                    .on('end', resolve)
                    .on('error', reject)
                    .save(tempMp4);
            });

            const videoBuffer = fs.readFileSync(tempMp4);
            await sock.sendMessage(from, { video: videoBuffer, caption: '✅ *Sticker to Video Success*' }, { quoted: msg });

        } catch (e) {
            console.error(e);
            await sock.sendMessage(from, { text: '❌ Gagal mengonversi sticker ke video.' });
        } finally {
            if (fs.existsSync(tempWebp)) fs.unlinkSync(tempWebp);
            if (fs.existsSync(tempMp4)) fs.unlinkSync(tempMp4);
        }
    }
};
