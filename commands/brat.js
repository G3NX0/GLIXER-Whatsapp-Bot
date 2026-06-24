import axios from 'axios';
import sharp from 'sharp';
import { createCanvas } from 'canvas';

export default {
    name: 'brat',
    description: 'Membuat stiker gaya Brat (Premium API first)',
    execute: async (sock, sender, args, { from, msg }) => {
        const text = args.join(' ');
        if (!text) return sock.sendMessage(from, { text: '❌ *Masukkan teksnya!*\nContoh: .brat kompensasi bae' });

        try {
            await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

            let buffer;
            let success = false;

            // Fungsi Helper untuk cek apakah buffer itu gambar valid
            const isImage = (buf) => {
                if (!buf || buf.length < 500) return false; 
                // Cek Magic Numbers (WebP, JPEG, PNG)
                const isMagic = (buf[0] === 0x52 && buf[1] === 0x49) || // WebP (RIFF)
                                (buf[0] === 0xFF && buf[1] === 0xD8) || // JPEG
                                (buf[0] === 0x89 && buf[1] === 0x50);    // PNG
                
                // Cek apakah bukan HTML (Banyak API return Cloudflare HTML pas gagal)
                const isHtml = buf.toString().includes('<!DOCTYPE html>') || buf.toString().includes('<html>');
                return isMagic && !isHtml;
            };

            // Verified APIs list (v2026 - Some may require browser-like headers)
            const bratApis = [
                // 1. Skizo Tech (Updated domain)
                { name: 'Skizo', url: `https://skizo.tech/api/brat?text=${encodeURIComponent(text)}&apikey=glixerbot` },
                // 2. RyzenDesu (Sering kena Cloudflare Fingerprint)
                { name: 'Ryzen', url: `https://api.ryzendesu.vip/api/sticker/brat?text=${encodeURIComponent(text)}` },
                // 3. Siputzx
                { name: 'Siputzx', url: `https://api.siputzx.my.id/api/m/brat?text=${encodeURIComponent(text)}` },
                // 4. Betabotz 
                { name: 'Betabotz', url: `https://api.betabotz.eu.org/api/maker/brat?text=${encodeURIComponent(text)}&apikey=6e6f6465` },
                // 5. Botcahx
                { name: 'Botcahx', url: `https://api.botcahx.eu.org/api/maker/brat?text=${encodeURIComponent(text)}&apikey=glixerbot` },
                // 6. Vreden (Updated endpoint path)
                { name: 'Vreden', url: `https://api.vreden.my.id/api/v1/sticker/brat?text=${encodeURIComponent(text)}` }
            ];

            // Headers lebih "manusia" buat nembus Cloudflare
            const headers = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.9',
                'Referer': 'https://google.com'
            };

            for (const api of bratApis) {
                try {
                    console.log(`[BRAT] Trying ${api.name} API...`);
                    const res = await axios.get(api.url, { 
                        responseType: 'arraybuffer', 
                        timeout: 10000,
                        headers: headers,
                        validateStatus: (status) => status === 200
                    });
                    
                    const tempBuf = Buffer.from(res.data);
                    if (isImage(tempBuf)) {
                        buffer = tempBuf;
                        success = true;
                        console.log(`✅ Brat success using ${api.name}`);
                        break; 
                    } else {
                        // Jika return HTML, berarti kena proteksi browser
                        if (tempBuf.toString().includes('fingerprint') || tempBuf.toString().includes('Cloudflare')) {
                            console.log(`❌ Brat API ${api.name} blocked by Fingerprinting/Cloudflare.`);
                        } else {
                            console.log(`❌ Brat API ${api.name} returned invalid image data.`);
                        }
                    }
                } catch (e) {
                    console.log(`❌ Brat API ${api.name} Error: ${e.message}`);
                }
            }

            // LAST RESORT: Ultra High-Fidelity Internal Generator
            // Aesthetic: Charli XCX - Brat (Neon Green, Low-fi Blur, Bold Arial)
            if (!success) {
                console.log('⚠️ All APIs failed/blocked. Using Premium Internal Generator...');
                const canvas = createCanvas(512, 512);
                const ctx = canvas.getContext('2d');
                
                // signature "brat" green background (#8ACE00 is the exact hex)
                ctx.fillStyle = '#8ACE00'; 
                ctx.fillRect(0, 0, 512, 512);
                
                // Text Style
                ctx.fillStyle = 'black';
                ctx.textAlign = 'left'; // Brat text is often left-aligned
                ctx.textBaseline = 'top';
                
                const displayLib = text.toLowerCase();
                let fontSize = 90; 
                ctx.font = `bold ${fontSize}px Arial`;

                // Multi-line handling
                const words = displayLib.split(' ');
                let lines = [];
                let currentLine = '';
                const maxWidth = 460;
                
                for (let word of words) {
                    let testLine = currentLine ? currentLine + ' ' + word : word;
                    if (ctx.measureText(testLine).width < maxWidth) {
                        currentLine = testLine;
                    } else {
                        lines.push(currentLine);
                        currentLine = word;
                    }
                }
                lines.push(currentLine);

                // Auto font-size adjustment if still too wide
                while (lines.some(l => ctx.measureText(l).width > maxWidth) && fontSize > 20) {
                    fontSize -= 2;
                    ctx.font = `bold ${fontSize}px Arial`;
                }

                const lineHeight = fontSize * 1.05;
                const totalHeight = lines.length * lineHeight;
                
                // Padding for "brat" look
                let x = 30;
                let y = (512 - totalHeight) / 2;
                
                for (let line of lines) {
                    ctx.fillText(line, x, y);
                    y += lineHeight;
                }

                const rawBuffer = canvas.toBuffer();
                buffer = await sharp(rawBuffer)
                    .resize(512, 512)
                    .blur(0.4) // Crucial for that authentic "fuzz" aesthetic
                    .toBuffer();
            }

            const sticker = await sharp(buffer)
                .webp({ lossless: false, quality: 90 })
                .toBuffer();

            await sock.sendMessage(from, { sticker: sticker }, { quoted: msg });
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });

        } catch (e) {
            console.error('Brat Error:', e);
            await sock.sendMessage(from, { text: '❌ Terjadi kesalahan teknis. Silakan coba lagi.' });
        }
    }
};
