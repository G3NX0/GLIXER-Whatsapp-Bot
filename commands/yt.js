import yts from 'yt-search';
import { execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import os from 'os';

const execFileAsync = promisify(execFile);

// Lokasi FFMPEG dari imageio_ffmpeg Python
const FFMPEG_EXE = 'C:\\Users\\glixer\\AppData\\Local\\Python\\pythoncore-3.14-64\\Lib\\site-packages\\imageio_ffmpeg\\binaries\\ffmpeg-win-x86_64-v7.1.exe';

/**
 * .yt Local Downloader (Final Version)
 * Menggunakan cookies.txt untuk bypass 429
 */
export default {
    name: 'yt',
    aliases: ["play"],
    description: 'Download lagu dari YouTube (Cost: 5 Limit)',
    execute: async (sock, sender, args, { from, msg }) => {
        const query = args.join(' ');
        if (!query) return sock.sendMessage(from, { text: '🔍 *Mau cari lagu apa?*' });

        try {
            const result = await yts(query);
            const video = result.videos[0];
            if (!video) return sock.sendMessage(from, { text: '❌ Lagu tidak ditemukan.' });

            await sock.sendMessage(from, { 
                image: { url: video.thumbnail }, 
                caption: `╭─── 🎵 *YOUTUBE PLAY* ───\n│ \n│ 📌 *Judul:* ${video.title}\n│ 🕒 *Durasi:* ${video.timestamp}\n│ \n│ _Sedang mendownload (Cookie Mode)..._\n╰────────────────────` 
            });

            // ⏳ Reaction: Processing
            await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

            const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'botwa-yt-'));
            const outputTemplate = path.join(tmpDir, '%(title).40s.%(ext)s');

            // --- COOKIE DETECTION ---
            const cookiesPath = path.join(process.cwd(), 'cookies.txt');
            const hasCookies = fs.existsSync(cookiesPath);
            
            if (hasCookies) {
                console.log(`[YT] ✅ MENGGUNAKAN COOKIES: ${cookiesPath}`);
            } else {
                console.log(`[YT] ⚠️ PERINGATAN: cookies.txt tidak ditemukan di folder root!`);
            }

            const ytdlpArgs = [
                '-m', 'yt_dlp',
                video.url,
                '-f', 'ba', // Gunakan audio terbaik apa saja yang tersedia
                '--extract-audio',
                '--audio-format', 'mp3',
                '--audio-quality', '5',
                '-o', outputTemplate,
                '--no-playlist',
                '--ffmpeg-location', FFMPEG_EXE,
                '--no-check-certificate',
                '--js-runtimes', 'node', // Paksa gunakan Node.js untuk bypass signature challenge
                '--remote-components', 'ejs:github', // Download solver script otomatis dari GitHub
                ...(hasCookies ? ['--cookies', cookiesPath] : [])
            ];

            console.log(`[YT] Executing: py ${ytdlpArgs.join(' ')}`);
            await execFileAsync('py', ytdlpArgs);
            
            // ✅ Reaction: Success
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });

            // 5. Kirim File
            let files = fs.readdirSync(tmpDir).filter(f => f.toLowerCase().endsWith('.mp3'));
            if (files.length > 0) {
                const filepath = path.join(tmpDir, files[0]);
                await sock.sendMessage(from, {
                    audio: { url: filepath },
                    mimetype: 'audio/mp4'
                }, { quoted: msg });
            } else {
                throw new Error("File hasil download tidak ditemukan.");
            }

            // Clean up
            fs.rmSync(tmpDir, { recursive: true, force: true });

        } catch (e) {
            console.error("[YT ERROR]", e.message);
            // ❌ Reaction: Fail
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: `❌ Gagal mendownload. ${e.message.includes('429') ? 'IP diblokir YouTube.' : 'Terjadi kesalahan sistem.'}` });
        }
    }
};
