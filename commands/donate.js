import fs from 'fs';
import { join } from 'path';

export default {
    name: 'donate',
    execute: async (sock, sender, args, { from, db }) => {
        const settings = db.getSettings();
        const donation = settings.donation || { goal: 200000, current: 0 };
        
        const percent = Math.min(100, Math.floor((donation.current / donation.goal) * 100));
        const barLength = 15;
        const filled = Math.round((percent / 100) * barLength);
        const bar = '█'.repeat(filled) + '░'.repeat(barLength - filled);

        const qrisPath = join(process.cwd(), 'assets', 'qris.jpeg');
        
        let caption = `👋 *Halo Kak!* \n\n` +
            `Terima kasih sudah menggunakan *Glixer Bot*. Kami sangat senang bisa menemanimu bertualang! ⚔️\n\n` +
            `Saat ini kami sedang mengumpulkan dukungan untuk meningkatkan layanan kami, seperti:\n` +
            `✅ *Membeli RDP (Server)* agar bot bisa online 24/7 tanpa henti.\n` +
            `✅ *Biaya Operasional* pemeliharaan database dan update fitur.\n\n` +
            `Dukungan sekecil apapun dari Kakak akan sangat berarti bagi kelangsungan bot ini. 🙏\n\n` +
            `📊 *Donation Goal:* \n` +
            `[${bar}] ${percent}%\n` +
            `💰 *Terkumpul:* Rp ${donation.current.toLocaleString('id-ID')} / Rp ${donation.goal.toLocaleString('id-ID')}\n\n` +
            `Jika Kakak ingin berkontribusi, silakan scan *QRIS* di atas. Tidak ada paksaan sama sekali, Kakak menggunakan bot ini saja kami sudah sangat senang! ❤️\n\n` +
            `_Semoga Kakak dilancarkan rezekinya, sehat selalu, dan selamat bermain!_ ✨`;

        if (fs.existsSync(qrisPath)) {
            await sock.sendMessage(from, { 
                image: { url: qrisPath }, 
                caption: caption 
            });
        } else {
            await sock.sendMessage(from, { 
                text: caption + `\n\n_(Note: QRIS image tidak ditemukan di server, silakan hubungi owner)_` 
            });
        }
    }
};
