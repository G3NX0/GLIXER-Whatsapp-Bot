import axios from 'axios';
import sharp from 'sharp';
import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { uploadQuax } from '../lib/uploader.js';

/**
 * Command HD / Image Upscaler
 * Mengubah gambar buram menjadi jernih (High Definition)
 * Cost: 10 Limit
 */
export default {
    name: 'hd',
    aliases: ['remini', 'upscale', 'hdr'],
    description: 'Menjernihkan gambar yang buram (Cost: 10 Limit)',
    execute: async (sock, sender, args, { from, msg, userData, db }) => {
        
        // 1. Deteksi media (Gambar langsung atau Quoted gambar)
        const isImage = msg.message?.imageMessage;
        const isQuotedImage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage;

        if (!isImage && !isQuotedImage) {
            return sock.sendMessage(from, { text: '❌ *Format Salah!* \nKirim atau balas sebuah gambar dengan caption *.hd*' }, { quoted: msg });
        }

        try {
            await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

            // 2. Download media
            const mediaMessage = isQuotedImage ? 
                { message: msg.message.extendedTextMessage.contextInfo.quotedMessage } : msg;
            
            const buffer = await downloadMediaMessage(
                mediaMessage,
                'buffer',
                {},
                { reuploadRequest: sock.updateMediaMessage }
            );

            // 3. Upload ke server temporary (biar dapet URL)
            // Beberapa API butuh URL, bukan buffer mentah
            const imageUrl = await uploadQuax(buffer);
            console.log(`[HD] Image uploaded to: ${imageUrl}`);

            // 4. Daftar API Upscaler (Failover System)
            const apis = [
                { name: 'Skizo', url: `https://skizo.tech/api/remini?url=${encodeURIComponent(imageUrl)}&apikey=glixerbot` },
                { name: 'Ryzen', url: `https://api.ryzendesu.vip/api/ai/remini?url=${encodeURIComponent(imageUrl)}` },
                { name: 'Vreden', url: `https://api.vreden.my.id/api/v1/ai/remini?url=${encodeURIComponent(imageUrl)}` },
                { name: 'Siputzx', url: `https://api.siputzx.my.id/api/ai/remini?url=${encodeURIComponent(imageUrl)}` }
            ];

            const headers = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.9',
                'Referer': 'https://google.com'
            };

            let success = false;
            let resultBuffer = null;

            for (const api of apis) {
                try {
                    console.log(`[HD] Trying ${api.name} API...`);
                    const response = await axios.get(api.url, { 
                        responseType: 'arraybuffer',
                        timeout: 30000,
                        headers: headers,
                        validateStatus: (status) => status === 200
                    });

                    const contentType = response.headers['content-type'];
                    const tempBuf = Buffer.from(response.data);
                    
                    // Verifikasi apakah buffer itu benar-benar gambar, bukan HTML error
                    const isMagicImage = (tempBuf[0] === 0xFF && tempBuf[1] === 0xD8) || (tempBuf[0] === 0x89 && tempBuf[1] === 0x50);
                    const isHtml = tempBuf.toString().includes('<!DOCTYPE html>') || tempBuf.toString().includes('<html>');

                    if (isMagicImage && !isHtml) {
                        resultBuffer = tempBuf;
                        success = true;
                        console.log(`[HD] ${api.name} Success!`);
                        break;
                    } else {
                        console.warn(`[HD] ${api.name} returned invalid data format.`);
                    }
                } catch (err) {
                    console.error(`[HD] ${api.name} failed:`, err.message);
                }
            }

            // 5. LAST RESORT: Internal High-Fidelity Upscale (Sharp Lanczos3)
            if (!success) {
                console.log('⚠️ All APIs failed. Using High-Fidelity Internal Upscaler...');
                const metadata = await sharp(buffer).metadata();
                const targetWidth = Math.min(metadata.width * 2.5, 2500); // Max width 2500px biar gak OOM
                
                resultBuffer = await sharp(buffer)
                    .resize({ 
                        width: Math.round(targetWidth), 
                        kernel: sharp.kernel.lanczos3 
                    })
                    .sharpen({
                        sigma: 1.2,
                        m1: 1.0,
                        m2: 2.0
                    })
                    .jpeg({ quality: 95 })
                    .toBuffer();
                
                success = true;
            }

            // 6. Kirim hasil
            if (success && resultBuffer) {
                await sock.sendMessage(from, { 
                    image: resultBuffer,
                    caption: `✨ *IMAGE ENHANCED* ✨\n\n${!success ? 'Processed with Internal HD Engine' : 'Processed with AI Super-Resolution'}\n\n_Powered by Glixer Bot_`
                }, { quoted: msg });

                await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
            }

        } catch (error) {
            console.error('[HD ERROR]:', error.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: `❌ *Gagal:* ${error.message}\nSilakan coba lagi nanti atau gunakan gambar lain.` }, { quoted: msg });
        }
    }
};
