import axios from 'axios';
import FormData from 'form-data';
import { downloadMediaMessage } from '@whiskeysockets/baileys';

/**
 * Command Remove Background
 * Premium Design with High-Precision Logic
 */
export default {
    name: 'removebg',
    description: 'Menghapus latar belakang gambar (Cost: 20 Limit)',
    execute: async (sock, sender, args, { from, msg }) => {
        
        // 1. Deteksi apakah ada pesan gambar yang dikirim atau dibalas (quoted)
        const isImage = msg.message?.imageMessage;
        const isQuotedImage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage;

        if (!isImage && !isQuotedImage) {
            return sock.sendMessage(from, { text: '❌ *Format Salah!* \nKirim atau balas sebuah gambar dengan caption *.removebg*' }, { quoted: msg });
        }

        try {
            await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

            // 2. Download gambar dari server WhatsApp menjadi bentuk Buffer
            const mediaMessage = isQuotedImage ? 
                { message: msg.message.extendedTextMessage.contextInfo.quotedMessage } : msg;
            
            const buffer = await downloadMediaMessage(
                mediaMessage,
                'buffer',
                {},
                { reuploadRequest: sock.updateMediaMessage }
            );

            const listApiKeys = [
                'Z6ZiMTZ223iPv2F1EkftcSFE', '6AMezJYGqXtcf9uSQrEJHmCg', 'Cir4AgMoLJdBn7MgJ4Crg7wo', 'Forndi6cP5JMn4QGeVQHPZdj', 'MDWokSu4cJXkCL3RsNLcYR3T',
                'dPAHcsv6vXcdrXPN6FngVEK9', 'SfNjHN4wHwp2bgxqKuEhiQiW', 'o6hRiTq8Uije7iQwdUkqsy8E', 'uPX2sLMBgy2pGkK79HmUnk5o', 'RUEiKsrikTuax1nLgdRLRveP'
            ];

            // 4. Proses Request ke API dengan Auto-Retry System
            let success = false;
            let lastError = null;
            const shuffledKeys = [...listApiKeys].sort(() => 0.5 - Math.random());

            for (const apiKey of shuffledKeys) {
                try {
                    const freshFormData = new FormData();
                    freshFormData.append('size', 'auto');
                    freshFormData.append('image_file', buffer, 'image.jpg');

                    const response = await axios.post('https://api.remove.bg/v1.0/removebg', freshFormData, {
                        headers: {
                            ...freshFormData.getHeaders(),
                            'X-Api-Key': apiKey,
                        },
                        responseType: 'arraybuffer',
                    });

                    const imageTanpaBg = Buffer.from(response.data);

                    await sock.sendMessage(from, { 
                        document: imageTanpaBg, 
                        mimetype: 'image/png',
                        fileName: `RemoveBG_${Date.now()}.png`,
                        caption: `✅ *BACKGROUND REMOVED* ✅\n\nLatar belakang berhasil dihapus dengan presisi tinggi.\n\n_Powered by Glixer Bot_`
                    }, { quoted: msg });

                    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
                    success = true;
                    break;
                } catch (err) {
                    console.error(`[RemoveBG] Key ${apiKey.substring(0, 5)}... failed:`, err.response?.status || err.message);
                    lastError = err;
                    if (err.response?.status !== 402 && err.response?.status !== 429) {
                        break;
                    }
                }
            }

            if (!success) {
                let errMsg = 'Gagal menghapus latar belakang.';
                if (lastError?.response?.status === 402) errMsg = 'Seluruh kuota API Key (500+) telah habis bulan ini.';
                if (lastError?.response?.status === 403) errMsg = 'API Key tidak valid atau akses ditolak.';
                
                await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
                await sock.sendMessage(from, { text: `❌ *Error:* ${errMsg}` }, { quoted: msg });
            }

        } catch (error) {
            console.error('RemoveBG Main Error:', error.message);
            await sock.sendMessage(from, { text: '❌ Terjadi kesalahan fatal saat memproses gambar.' });
        }
    }
};
