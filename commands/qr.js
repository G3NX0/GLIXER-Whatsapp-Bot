/**
 * .qr [teks/url] - Generate QR Code dari teks
 * API: QuickChart (Free, no key)
 */
export default {
    name: 'qr',
    aliases: ['qrcode'],
    description: 'Membuat QR Code dari teks atau URL secara instan',
    execute: async (sock, sender, args, { from, msg }) => {
        const text = args.join(' ').trim();
        if (!text) return sock.sendMessage(from, { text: '⚠️ Masukkan teks atau URL!\nContoh: *.qr https://google.com*' });

        await sock.sendMessage(from, { react: { text: '📱', key: msg.key } });

        try {
            const qrUrl = `https://quickchart.io/qr?text=${encodeURIComponent(text)}&size=400&margin=2`;

            let caption = `╭━━━〔 📱 *QR CODE GENERATOR* 〕━━━⬣\n┃\n`;
            caption += `┃ 📝 *Konten:* ${text.length > 100 ? text.slice(0, 100) + '...' : text}\n`;
            caption += `┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━⬣\n\n`;
            caption += `_Powered by Glixer Bot | QuickChart_`;

            await sock.sendMessage(from, {
                image: { url: qrUrl },
                caption: caption
            }, { quoted: msg });

            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
        } catch (e) {
            console.error('[QR ERROR]', e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: '❌ Gagal membuat QR Code. Coba lagi nanti.' });
        }
    }
};
