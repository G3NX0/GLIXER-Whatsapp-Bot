import axios from 'axios';

/**
 * .ssweb [url] - Mengambil screenshot tampilan website secara real-time
 * API: thum.io & microlink.io (fallback)
 */
export default {
    name: 'ssweb',
    aliases: ['ss', 'screenshot', 'sspage'],
    description: 'Mengambil tangkapan layar (screenshot) halaman website secara real-time',
    execute: async (sock, sender, args, { from, msg, db }) => {
        let url = args[0]?.trim();
        if (!url) {
            return sock.sendMessage(from, { 
                text: '⚠️ Masukkan URL website!\nContoh: *.ssweb google.com* atau *.ssweb https://github.com*' 
            });
        }

        // Tambahkan protokol jika belum ada
        if (!/^https?:\/\//i.test(url)) {
            url = 'https://' + url;
        }

        await sock.sendMessage(from, { react: { text: '📸', key: msg.key } });

        const persona = db.getPersona(from);
        const { personaResponse } = await import('../lib/utils.js');
        const footerText = personaResponse("Semoga screenshot-nya bermanfaat!", persona);

        let caption = `╭━━━〔 📸 *WEBSITE SCREENSHOT* 〕━━━⬣\n┃\n`;
        caption += `┃ 🌐 *Target:* ${url}\n`;
        caption += `┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━⬣\n\n`;
        caption += `_${footerText}_`;

        // Metode 1: Menggunakan thum.io (sangat cepat & direct)
        try {
            const thumUrl = `https://image.thum.io/get/width/1280/crop/800/${url}`;
            
            // Cek sebentar dengan head request apakah thum.io merespon dengan OK
            await axios.head(thumUrl, { timeout: 8000 });

            await sock.sendMessage(from, {
                image: { url: thumUrl },
                caption: caption
            }, { quoted: msg });

            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
        } catch (e) {
            console.warn('[SSWEB Thum.io failed, attempting Microlink.io fallback]:', e.message);

            // Metode 2: Fallback ke microlink.io jika thum.io bermasalah/timeout
            try {
                const microRes = await axios.get(`https://api.microlink.io?url=${encodeURIComponent(url)}&screenshot=true`, {
                    timeout: 10000
                });

                if (microRes.data?.status === 'success' && microRes.data?.data?.screenshot?.url) {
                    const screenshotUrl = microRes.data.data.screenshot.url;

                    await sock.sendMessage(from, {
                        image: { url: screenshotUrl },
                        caption: caption
                    }, { quoted: msg });

                    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
                } else {
                    throw new Error('Microlink API tidak mengembalikan url screenshot.');
                }
            } catch (fallbackError) {
                console.error('[SSWEB ALL METHODS FAILED]', fallbackError.message);
                await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
                await sock.sendMessage(from, { 
                    text: '❌ Gagal mengambil screenshot website tersebut. Pastikan URL valid dan coba lagi nanti.' 
                });
            }
        }
    }
};
