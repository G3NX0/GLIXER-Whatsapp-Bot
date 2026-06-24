/**
 * .aiimg command
 * Text-to-Image Generation menggunakan Pollinations API (Gratis & Cepat)
 * Cost: 20 Limit
 */
export default {
    name: 'aiimg',
    description: 'Membuat gambar AI dari teks/prompt',
    execute: async (sock, sender, args, { from, msg }) => {
        if (!args.length) {
            return sock.sendMessage(from, { text: '❌ Masukkan prompt!\n\n*Contoh:* .aiimg kucing naik naga di atas gunung api' }, { quoted: msg });
        }

        const prompt = args.join(' ');
        
        await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

        try {
            // Menggunakan Pollinations AI, no API key needed, nologo untuk hilangin watermark
            const imgUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&nologo=true`;
            
            await sock.sendMessage(from, { 
                image: { url: imgUrl },
                caption: `✨ *AI Image Generator*\n\n📝 *Prompt:* ${prompt}\n\n_Powered by Glixer Bot_`
            }, { quoted: msg });

            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });

        } catch (error) {
            console.error('[AIIMG ERROR]:', error.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: '❌ Gagal membuat gambar. Coba lagi dengan prompt yang berbeda atau API sedang sibuk.' }, { quoted: msg });
        }
    }
};
