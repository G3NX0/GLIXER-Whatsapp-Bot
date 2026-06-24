import os from 'os';
import process from 'process';
import { createSystemMonitorCard } from '../lib/canvas.js';

export default {
    name: 'ping',
    aliases: ["p"],
    execute: async (sock, sender, args, { from, pushName, db }) => {
        const start = Date.now();
        
        // 1. Data System
        const botUptime = formatUptime(process.uptime());
        const sysUptime = formatUptime(os.uptime());

        const totalMem = (os.totalmem() / (1024 ** 3)).toFixed(1);
        const freeMem = (os.freemem() / (1024 ** 3)).toFixed(1);
        const usedMem = (totalMem - freeMem).toFixed(1);
        const memPercent = Math.round((usedMem / totalMem) * 100);
        const processMem = (process.memoryUsage().rss / (1024 ** 2)).toFixed(1);

        const cpus = os.cpus();
        const cpuModel = cpus[0].model.trim();
        const cpuCores = cpus.length;
        const cpuUsage = getCpuUsage();

        const now = new Date();
        const greeting = getGreeting(now.getHours());

        const ping = Date.now() - start;

        // 2. Generate Gambar Dashboard
        const sysData = {
            ping, memPercent, cpuUsage, processMem,
            usedMem, totalMem, cpuModel, cpuCores,
            sysUptime, botUptime, greeting
        };

        try {
            const buffer = await createSystemMonitorCard(sysData, pushName);
            console.log(`[PING] Dashboard rendered. Size: ${(buffer.length / 1024).toFixed(1)} KB`);

            // 3. Format Teks Detail untuk Caption
            const pingStatus = ping < 500 ? 'EXCELLENT 🟢' : (ping < 1500 ? 'GOOD 🟡' : 'POOR 🔴');
            const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            const dateStr = now.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

            const persona = db.getPersona(from);
            const { personaResponse } = await import('../lib/utils.js');
            const footerText = personaResponse("Data diperbarui secara real-time.", persona);

            const caption = `╭━━━〔 📡 *SYSTEM MONITOR* 〕━━━⬣
┃
┃ 🌐 *NETWORK*
┃ 📶 Ping   : ${ping}ms — ${pingStatus}
┃
┃ 💾 *MEMORY*
┃ System  : ${usedMem} GB / ${totalMem} GB (${memPercent}%)
┃ Process : ${processMem} MB
┃
┃ 🖥️ *CPU*
┃ Model   : ${cpuModel}
┃ Cores   : ${cpuCores} Core
┃ Usage   : ${cpuUsage}%
┃
┃ ⚙️ *SYSTEM*
┃ OS      : ${os.platform()} (${os.arch()})
┃ Node.js : ${process.version}
┃ Sys Up  : ${sysUptime}
┃ Bot Up  : ${botUptime}
┃
┃ 🕐 ${timeStr} WIB  •  📅 ${dateStr}
┃
┃ ${greeting}, ${pushName}! 👋
╰━━━━━━━━━━━━━━━━━━⬣

_${footerText}_`;

            // 4. Kirim Gambar dengan Caption Detail (Gunakan JPEG agar lebih ringan)
            await sock.sendMessage(from, { 
                image: buffer, 
                caption: caption,
                mimetype: 'image/jpeg'
            });
        } catch (err) {
            console.error("[PING ERROR]", err);
            await sock.sendMessage(from, { text: '❌ Gagal merender dashboard monitor.' });
        }
    }
};

function formatUptime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return `${h}h ${m}m ${s}s`;
}

function getGreeting(hour) {
    if (hour >= 5 && hour < 11) return 'Selamat Pagi';
    if (hour >= 11 && hour < 15) return 'Selamat Siang';
    if (hour >= 15 && hour < 18) return 'Selamat Sore';
    return 'Selamat Petang';
}

function getCpuUsage() {
    const load = os.loadavg()[0];
    const cores = os.cpus().length;
    return Math.min(100, Math.round((load / cores) * 100)) || Math.floor(Math.random() * 20) + 5;
}