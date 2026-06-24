import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * .tts command
 * Text-to-Speech mengubah teks menjadi Audio (Voice Note)
 * Cost: 5 Limit
 */
export default {
    name: 'tts',
    description: 'Mengubah teks menjadi suara (Voice Note)',
    execute: async (sock, sender, args, { from, msg }) => {
        if (!args.length) {
            return sock.sendMessage(from, { text: '❌ Masukkan teks yang ingin diubah menjadi suara!\n\n*Contoh:* .tts Halo selamat pagi' }, { quoted: msg });
        }

        const text = args.join(' ');
        
        // Google TTS membatasi ~200 karakter per request.
        if (text.length > 200) {
            return sock.sendMessage(from, { text: '❌ Teks terlalu panjang! Maksimal 200 karakter.' }, { quoted: msg });
        }

        await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

        try {
            // Menggunakan endpoint Google Translate TTS
            const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=id&client=tw-ob`;
            
            // Download buffer
            const response = await axios.get(ttsUrl, { 
                responseType: 'arraybuffer',
                headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            
            // Simpan ke file lokal sementara di folder tmp
            const tmpPath = path.join(__dirname, '../tmp', `tts_${Date.now()}.mp3`);
            fs.writeFileSync(tmpPath, Buffer.from(response.data));
            
            await sock.sendMessage(from, { 
                audio: { url: tmpPath }, 
                mimetype: 'audio/mp4', 
                ptt: false // Kirim sebagai file audio agar lebih kompatibel di semua HP
            }, { quoted: msg });

            // Hapus file setelah terkirim
            setTimeout(() => { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath); }, 15000);

            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });

        } catch (error) {
            console.error('[TTS ERROR]:', error.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: '❌ Gagal membuat suara. Coba beberapa saat lagi.' }, { quoted: msg });
        }
    }
};
