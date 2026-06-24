import { downloadContentFromMessage } from '@whiskeysockets/baileys';

export default {
    name: 'bc',
    aliases: ['broadcast'],
    ownerOnly: true,
    execute: async (sock, sender, args, { from, msg, db }) => {
        const type = args[0]?.toLowerCase(); // 'gc', 'user', 'all'
        const text = args.slice(1).join(' ');
        
        if (!['gc', 'user', 'all'].includes(type)) {
            return sock.sendMessage(from, { text: `⚠️ *Format Broadcast Salah!* \n\nCara pakai:\n.bc [gc/user/all] [teks]\n\n_Bisa reply media (gambar/video) juga._` });
        }

        const data = db.read();
        let targets = [];
        
        if (type === 'gc' || type === 'all') {
            const groups = await sock.groupFetchAllParticipating();
            targets.push(...Object.keys(groups));
        }
        if (type === 'user' || type === 'all') {
            targets.push(...Object.keys(data.users));
        }

        // Remove duplicates & filter out invalid
        targets = [...new Set(targets)].filter(t => t.endsWith('@g.us') || t.endsWith('@s.whatsapp.net'));

        await sock.sendMessage(from, { text: `📢 *BROADCAST IN PROGRESS...*\nTarget: ${targets.length} penerima.\nJeda: 1.5 detik/pesan.` });

        let success = 0;
        let fail = 0;

        // Media logic
        const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        const mediaMsg = msg.message?.imageMessage || msg.message?.videoMessage || quoted?.imageMessage || quoted?.videoMessage;
        
        let mediaBuffer = null;
        let mediaType = null;
        if (mediaMsg) {
            mediaType = msg.message?.imageMessage || quoted?.imageMessage ? 'image' : 'video';
            const stream = await downloadContentFromMessage(mediaMsg, mediaType);
            let buffer = Buffer.from([]);
            for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);
            mediaBuffer = buffer;
        }

        for (let jid of targets) {
            try {
                if (mediaBuffer) {
                    await sock.sendMessage(jid, { 
                        [mediaType]: mediaBuffer, 
                        caption: text || '' 
                    });
                } else {
                    await sock.sendMessage(jid, { 
                        text: `📢 *GLIXER BROADCAST* 📢\n\n${text}\n\n_Developer Message_` 
                    });
                }
                success++;
                await new Promise(res => setTimeout(res, 1500));
            } catch (e) {
                fail++;
            }
        }

        await sock.sendMessage(from, { 
            text: `✅ *BROADCAST FINISHED*\n\n🟢 Success: ${success}\n🔴 Fail: ${fail}` 
        });
    }
};
