import { downloadMediaMessage } from '@whiskeysockets/baileys';

/**
 * .rvo / .readviewonce command
 * Membuka dan mengirim ulang pesan sekali lihat (View Once)
 * Cost: 5 Limit
 */
export default {
    name: 'rvo',
    description: 'Membuka dan mengirim ulang pesan sekali lihat (Image/Video/Audio)',
    execute: async (sock, sender, args, { from, msg }) => {
        
        // 1. Cek apakah pengguna me-reply pesan
        const quotedMsg = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        if (!quotedMsg) {
            return sock.sendMessage(from, { text: '❌ Balas/reply pesan sekali lihat dengan command *.rvo*' }, { quoted: msg });
        }

        // 2. Deteksi apakah pesan yang di-reply adalah pesan View Once
        let viewOnceRealMessage = null;

        if (quotedMsg.viewOnceMessageV2 || quotedMsg.viewOnceMessageV2Extension || quotedMsg.viewOnceMessage) {
            viewOnceRealMessage = (quotedMsg.viewOnceMessageV2 || quotedMsg.viewOnceMessageV2Extension || quotedMsg.viewOnceMessage).message;
        } else if (quotedMsg.imageMessage?.viewOnce || quotedMsg.videoMessage?.viewOnce || quotedMsg.audioMessage?.viewOnce) {
            viewOnceRealMessage = quotedMsg;
        }
        
        if (!viewOnceRealMessage) {
            console.log('[RVO DEBUG] Quoted Msg Keys:', Object.keys(quotedMsg));
            return sock.sendMessage(from, { text: '❌ Pesan yang dibalas bukan pesan sekali lihat.' }, { quoted: msg });
        }

        try {
            await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

            // 3. Cari tahu tipenya (imageMessage, videoMessage, atau audioMessage)
            const mediaType = Object.keys(viewOnceRealMessage)[0];

            // 4. Unduh media mentahnya menjadi Buffer
            const mediaBuffer = await downloadMediaMessage(
                { message: viewOnceRealMessage },
                'buffer',
                {},
                { reuploadRequest: sock.updateMediaMessage }
            );

            // 5. Kirim ulang sebagai media biasa (tanpa bendera View Once)
            if (mediaType === 'imageMessage') {
                await sock.sendMessage(from, { 
                    image: mediaBuffer, 
                    caption: '📸 *Anti View Once Result*' 
                }, { quoted: msg });
            } 
            else if (mediaType === 'videoMessage') {
                await sock.sendMessage(from, { 
                    video: mediaBuffer, 
                    caption: '🎥 *Anti View Once Result*' 
                }, { quoted: msg });
            }
            else if (mediaType === 'audioMessage') {
                await sock.sendMessage(from, { 
                    audio: mediaBuffer, 
                    mimetype: 'audio/mp4', 
                    ptt: true // Kirim sebagai Voice Note
                }, { quoted: msg });
            } else {
                await sock.sendMessage(from, { text: '❌ Tipe media tidak didukung untuk RVO.' }, { quoted: msg });
            }

            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });

        } catch (error) {
            console.error('Error RVO:', error.message);
            await sock.sendMessage(from, { text: '❌ Gagal mengekstrak media. Media mungkin sudah kadaluarsa atau tidak terbaca.' }, { quoted: msg });
        }
    }
};
